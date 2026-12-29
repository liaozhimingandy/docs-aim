---
title: "RTC 音视频架构"
description: "LiveKit 信令与媒体边界、当前运行配置、已验证项、未验证项与生产风险"
status: PARTIAL
source:
  repository: aim-server
  path: "internal/rtc/、config/aim-rtc.yml；运行容器只读核对"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# RTC 音视频架构

> 状态：**PARTIAL**。Server 代码/路由与当前容器配置为静态或只读检查；未做真实跨网络通话、ICE Candidate 抓取、TURN 回退与断线恢复验证。

## 1. A. 设计目标

1. AIM Server 是唯一签发 LiveKit Token 的一方，`livekitAPISecret` 只在服务端配置。
2. 每个通话独立 Room：`<roomPrefix>-<call_id>`，默认前缀 `aim`。
3. 业务状态（`rtc_call` / `rtc_group_call`）在 AIM，媒体状态由 LiveKit 权威；Webhook 与 PostgreSQL 租约对账收敛。
4. 外部信令经 Nginx WSS 443；媒体使用 LiveKit UDP/TCP；10001 固定保留给 AIM WebSocket。
5. 不向客户端泄露应隐藏的宿主机真实 IP；公网部署需正确设置 `node_ip` / `use_external_ip` 与必要的 TURN 回退。

## 2. B. 当前代码与运行配置（2026-12-29 只读核对）

| 项 | 当前证据 |
| --- | --- |
| `/rtc` 路由 | 21 条（单聊 8、群聊 12、Webhook 1，见路由全表） |
| `RTC_LIVEKITURL` | `wss://rtc.aim.alsoapp.com`（客户端信令） |
| `RTC_LIVEKITAPIURL` | 服务端内网调用地址（容器内 `host.docker.internal:7880`） |
| LiveKit 监听 | `port: 7880`、`rtc.tcp_port: 7881`、`rtc.udp_port: 7882` |
| `node_ip` | 配置为**私网/内网地址**（本文不复述具体值） |
| `use_external_ip` | `false` |
| TURN | 运行配置中**未发现** TURN 配置 |
| Nginx Stream | 包含 TCP 7881 → LiveKit 7881；UDP 7882 由宿主机直接发布到 LiveKit，不经 Nginx HTTP 反代 |
| 信令代理 | `rtc.aim.alsoapp.com` → livekit:7880；TLS 在 Nginx 终止 |
| Webhook | `POST /rtc/webhook/livekit`，JWT HS256 校验，超时 5s、body 上限 1MiB |

### 2.1 信令路径与媒体路径必须分开

```mermaid
flowchart LR
  C[客户端] -->|"WSS 443 信令"| NG[Nginx]
  NG -->|"rtc.aim.alsoapp.com"| LK[LiveKit:7880]
  C -.->|"TCP 7881 回落（经 Nginx Stream）"| LK
  C -.->|"UDP 7882 媒体（宿主机直发）"| LK
  API[aim-api] -->|"RoomService HTTP"| LK
  LK -->|"Webhook POST"| API
```

- 信令可达 ≠ 媒体可达；信令只证明 WSS/Token/Room 可用。
- 当前 `node_ip` 为私网地址且 `use_external_ip: false`，公网客户端收到的 ICE Candidate 很可能不可达；在完成 ICE/跨网络验证前，**不得宣称真实 IP 隐藏或公网媒体链路已验证**。
- 当前未配置 TURN，**不得宣称 TURN 回退正常**。

## 3. C. 已完成验证

| 验证项 | 状态 | 证据 |
| --- | --- | --- |
| 代码编译/路由存在 | 部分已验证 | 仓库代码与路由表核对；本轮未重新执行 Go 测试 |
| 服务端可签发 Token | NOT_VERIFIED（本轮） | 仅静态核对代码与配置，未发起真实调用 |
| 同局域网内媒体连通 | NOT_VERIFIED（本轮） | 本轮未进行真机通话 |
| Webhook/对账代码 | 代码存在 | `rtc_reconcile_*`、`rtc_room_cleanup` 等迁移与代码入口；本轮未复跑测试 |
| Token 过期事件单测 | 部分验证 | `rtc/phase5_events_test.go` 覆盖本地事件；未做端到端 |

## 4. D. 未完成验证（必须保留）

- ICE Candidate 抓取（确认是否只含私网地址/是否泄露其他地址）。
- 不同运营商网络互通。
- Wi-Fi ↔ 移动网络切换。
- NAT 环境（对称型 NAT）、UDP 被阻断时 TCP 回退、TURN 中继。
- 通话断线恢复、群组通话多人并发与媒体轨道订阅。
- 真实 IP 隐藏（当前没有任何证据可标 IMPLEMENTED）。

## 5. E. 生产风险与验证清单

| 风险 | 说明 | 处置建议（本轮仅记录，不改生产配置） |
| --- | --- | --- |
| 私网 `node_ip` | 公网客户端无法直连媒体 | 制定切换方案：公网可达地址/受控 IP、`use_external_ip`、安全组与证书切换 |
| 无 TURN | UDP 受限网络可能完全无法建立媒体 | 评估部署 TURN 并验证 TCP/TLS/TURN 回退 |
| UDP 直发宿主机 | 依赖安全组与端口映射，易产生“能接通黑屏/无声” | 形成网络验证清单并做跨网络实测 |
| 仅信令经 Nginx | 误把 Stream 配置当作完整媒体代理 | 文档与验收必须区分信令/媒体 |

### RTC 网络验证清单

- [ ] 不同运营商网络（至少两家）互拨。
- [ ] Wi-Fi 与移动网络切换（媒体重连）。
- [ ] NAT 环境（家庭路由/对称 NAT）。
- [ ] ICE Candidate 地址检查（不向客户端暴露不可达/不应暴露地址）。
- [ ] UDP 7882 媒体连接。
- [ ] TCP 7881 回退。
- [ ] TURN 中继（若部署后）。
- [ ] 通话断线恢复。
- [ ] 群组通话（≥3 人）加入/退出/满员。
- [ ] 媒体连接失败排查路径（日志、Webhook、对账表）。

## 6. 端点清单（`/rtc` 21 个）

单聊：`start_call`、`accept_call`、`reject_call`、`cancel_call`、`end_call`、`get_call_state`、`get_incoming_calls`、`get_token`。
群聊：`group/start_call`、`group/invite`、`group/accept_call`、`group/reject_call`、`group/join_call`、`group/leave_call`、`group/end_call`、`group/remove_member`、`group/get_call_state`、`group/get_participants`、`group/get_incoming_calls`、`group/report_connection`。
回调：`webhook/livekit`。

## 7. 状态机与对账

振铃超时默认 45s；群通话上限默认 9 人；LiveKit Room 消失而 AIM 仍为 Accepted 时，对账任务连续 2 轮确认后收敛并写 `rtc_reconcile_anomalies`。这些参数以 `config/aim-rtc.yml` 与代码为准。

## 8. 事件与客户端

统一协议事件为 `rtc.group.call.*`、`rtc.group.media.*`、`rtc.group.token.expiring`（SDK 本地常量 `group.token.expiring`）。Token 即将过期时换新 Token 并重连媒体，不整通重呼。详见 [事件目录](/api/events) §2.1。

## 9. 相关文档

[域名、端口与 TLS](../deployment/domains) · [网络与 RTC](../deployment/network) · [LiveKit 集成](../integration/livekit) · [SDK RTC](/sdk/rtc-official-account)
