---
title: "RTC 音视频架构"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/RTC_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（配置全部来自 `config/aim-rtc.yml`；端点来自 `router.go`）
> 适用范围：通话功能开发、部署 LiveKit、排查连不上/听不到
> 最后更新时间：2026-12-28

## 1. 架构要点

- **服务端是唯一签发 LiveKit Token 的一方**；`livekitAPISecret` 只允许出现在服务端配置，客户端永不接触。
- 每个通话独立 Room：`<roomPrefix>-<call_id>`，默认前缀 `aim`。
- AIM 业务状态（振铃/接通/结束）与 LiveKit 媒体状态**双轨**：业务态在 AIM（`rtc_calls`、`rtc_group_calls`），媒体态由 LiveKit 权威。
- 多实例部署时通过 PostgreSQL 租约表 `rtc_reconcile_lease` 选主执行对账。

## 2. 配置（真实值，禁止写死）

| 配置项 | 默认 | 注入方式 | 说明 |
| --- | --- | --- | --- |
| `rtc.enable` | true | 配置文件 | 关闭则不注册 RTC 能力 |
| `rtc.livekitURL` | 空 | `RTC_LIVEKITURL` | 下发客户端的信令地址（`wss://rtc.aim.alsoapp.com` 或测试期 `ws://<内网IP>:7880`） |
| `rtc.livekitAPIURL` | 空 | `RTC_LIVEKITAPIURL` | 服务端调 RoomService 的内部地址；留空从 livekitURL 推导，容器内可能不可达 |
| `rtc.livekitAPIKey` | 空 | `RTC_LIVEKITAPIKEY` | 非密钥但仍按环境配置 |
| `rtc.livekitAPISecret` | 空 | `RTC_LIVEKITAPISECRET` | **缺失且 enable=true 时启动失败** |
| `rtc.roomPrefix` | aim | 配置文件 | Room 命名前缀 |
| `rtc.callTimeoutSeconds` | 45 | 配置文件 | 振铃超时，超时置 Failed |
| `rtc.tokenTTLSeconds` | 600 | 配置文件 | LiveKit Token 有效期 |
| `rtc.limits.audio.maxParticipants` | 9 | 配置文件 | 群语音上限，硬上限 9，超限拒绝启动 |
| `rtc.limits.video.maxParticipants` | 9 | 配置文件 | 群视频上限 |
| `rtc.limits.disconnectGraceSeconds` | 30 | 配置文件 | 媒体异常断开保留名额宽限 |
| `rtc.webhook.*` | 见下 | 配置文件 | LiveKit 回调 |

Webhook：`enabled=true`，端点 `POST /rtc/webhook/livekit`，JWT（HS256 + iss + exp + sha256(body)）校验；`maxBodyBytes=1048576`（硬上限 8MiB）、`timeoutSeconds=5`、`maxConcurrency=16`、`maxAttempts=5`、`retryBackoffSeconds=5`（指数退避封顶 300s）。

对账（reconcile）：`intervalSeconds=15`（最小 5s）、`queryTimeoutSeconds=5`、`missingRounds=2`（连续两轮异常才修）、`cleanupMaxAttempts=8`、`cleanupRetrySeconds=5`。

## 3. 端点清单（`/rtc` 组 21 个）

单聊：`/rtc/start_call`、`/accept_call`、`/reject_call`、`/cancel_call`、`/end_call`、`/get_call_state`、`/get_incoming_calls`、`/get_token`
群聊：`/rtc/group/start_call`、`/group/invite`、`/group/accept_call`、`/group/reject_call`、`/group/join_call`、`/group/leave_call`、`/group/end_call`、`/group/remove_member`、`/group/get_call_state`、`/group/get_participants`、`/group/get_incoming_calls`、`/group/report_connection`
回调：`/rtc/webhook/livekit`

## 4. 网络与部署边界（最容易出错的部分）

```mermaid
graph LR
  C["客户端"] -->|"WSS 443 → Nginx → livekit:7880"| LK["LiveKit 信令"]
  C -->|"WebRTC 媒体 UDP/TCP 7881"| LKM["LiveKit 媒体端口"]
  C -->|"TURN（如需）"| TURN["TURN 服务"]
  API["aim-api"] -->|"RoomService HTTP"| LKAPI["LiveKit API"]
  LK -->|"Webhook POST"| API
```

必须遵守：

1. **信令**可经 Nginx 反代；**媒体**不能靠普通 HTTP 反代，需要 LiveKit 自己的 UDP/TCP 端口与安全组放行。
2. RTC 不向客户端暴露应保密的宿主机真实 IP；`livekitURL` 使用域名或受控地址。
3. 10001 已被 AIM WS 占用，LiveKit 不得使用。
4. 集群/多节点部署需正确设置 `node_ip` 与 ICE 候选；TURN 与 SSL preread 分流需按现有 Nginx stream 配置演进。
5. 测试阶段域名为局域网地址属预期，不要为此改 DNS。

## 5. 状态机（业务侧）

```mermaid
stateDiagram-v2
  [*] --> Ringing: start_call / group/start_call
  Ringing --> Accepted: accept_call
  Ringing --> Missed: callTimeoutSeconds(45s) 到期
  Ringing --> Canceled: cancel_call
  Accepted --> Ended: end_call
  Accepted --> Failed: 媒体异常且超宽限
  Missed --> [*]
  Canceled --> [*]
  Ended --> [*]
  Failed --> [*]
```

对账任务：若 LiveKit 侧 Room 已消失而 AIM 仍为 Accepted，连续 2 轮确认后置 Ended 并写 `rtc_reconcile_anomalies`；Room 清理失败重试 8 次后转人工处理。

## 6. 客户端接入要点（Native）

- Android / iOS 均使用 LiveKit **原生 SDK**（Native 集成），与 SDK Core 通过事件桥接：`rtc.group.*` 事件族与 `group.call.*` / `group.media.*` 事件族。
- 事件语义：`incoming`（来电）、`invited`（被邀入群）、`participant_joined/left/removed`、`full`（满员）、`state_changed`、`token.expiring`（Token 即将过期需换新）。
- 媒体连接质量事件：`group.media.connected/disconnected/reconnecting/reconnected/failed`。
- 结束通话后群内留记录、人数达标才开始计时的修复属 Android 侧行为，见 `business/BUSINESS_FLOWS.md`。

## 7. 故障排查速查

| 现象 | 优先检查 |
| --- | --- |
| 401/403 拿不到 Token | `RTC_LIVEKITAPIKEY/SECRET` 是否与 LiveKit 一致 |
| 能进房但无声音/画面 | UDP 7881 与 TURN 未放行；`node_ip` 错误 |
| 信令连不上 | `livekitURL` 是否下发为 `wss://rtc.aim.alsoapp.com`；Nginx 是否代理 7880 |
| 通话状态卡在 Accepted | 对账任务是否在跑（租约表是否被占用）；webhook 是否 4xx |
| Webhook 大量失败 | 签名校验（sha256(body)）、body 超过 1MiB、处理超 5s |

## 8. 相关文档

[../deployment/COMPOSE_AND_INFRA.md](../deployment/docker) · [../integration/THIRD_PARTY_INTEGRATIONS.md](../integration/index) · [DATA_FLOW.md](./business-flows)
