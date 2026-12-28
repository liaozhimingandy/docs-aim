---
title: "WebSocket 协议"
description: "握手失败返回 HTTP 错误（http_error.go），不会建立连接。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "api/WEBSOCKET_PROTOCOL.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（握手、端口、超时、踢线逻辑来自 `internal/msggateway/`；事件名来自 SDK/Server 常量）
> 适用范围：客户端接入、排障、协议演进评审
> 最后更新时间：2026-12-28

## 1. 连接

| 项 | 值 |
| --- | --- |
| 地址 | `wss://ws.aim.alsoapp.com`（生产）／`ws://<内网IP>:10001`（测试期局域网） |
| 端口 | **10001（AIM 固定保留，不得被其他服务占用）** |
| 鉴权 | `Sec-WebSocket-Protocol: aim.v1, aim.token.<JWT>`；token 子协议**不回显** |
| 握手超时 | 10s（`websocketTimeout`） |
| 最大连接 | 100000/实例（`websocketMaxConnNum`） |
| 压缩 | 支持（按协商启用） |
| 平台标识 | `platformID`（Android/iOS/Web…），与 `deviceID` 一起决定在线态槽位 |

握手失败返回 HTTP 错误（`http_error.go`），不会建立连接。

## 2. 连接生命周期

```mermaid
stateDiagram-v2
  [*] --> Connecting: 建 TCP/TLS
  Connecting --> Handshaking: 发送 token 子协议
  Handshaking --> Online: 鉴权通过 + 写在线态
  Handshaking --> Closed: 鉴权失败/超时 10s
  Online --> Online: 心跳 / 事件下行
  Online --> Closed: 网络断/被踢/登出
  Closed --> Connecting: 指数退避重连
```

- **心跳**：客户端周期发心跳，服务端回心跳；连续无响应视为断线（客户端侧判定）。
- **重连**：重连成功后必须调 `/msg/pull_msg_by_seq` 补齐，不能假设断线期间事件已缓存。
- **Token 刷新**：accessToken 120 分钟；刷新后需用新 token 重连（旧连接不自动续期）。

## 3. 多端在线与踢线

- `share.multiLogin.policy = 1`：同类端仅 1 个实例在线。
- 同 `userID + platformID` 新连接 → 服务端踢旧连接（`KickTokens`）。
- **同 token 重连不踢**（避免重连误杀）。
- 被踢原因通过关闭事件传递（`client_closed_err_test.go` 覆盖该行为）。
- 被踢后客户端应提示"账号在其他设备登录"，并触发 `account.new_device_login` 安全通知展示。

## 4. 消息帧语义

| 项 | 规则 |
| --- | --- |
| 编码 | JSON（压缩可选） |
| 消息定位 | `conversationID` + `seq`（字符串传输，底层 BIGINT） |
| 顺序 | 按 seq 升序；乱序需客户端缓存重排 |
| 重复 | 允许重复下发；客户端按 `clientMsgID`/`serverMsgID` 去重 |
| ACK | 上行消息以 REST `/msg/send_msg` 结果为准；下行不要求逐条 ACK，靠 seq 补拉兜底 |
| 会话变更 | 以 `conversationUpdate` 事件下发（服务端与 SDK 均存在该事件名） |
| 事件顺序 | 同一会话内 seq 单调；跨会话无全局序 |

## 5. 事件族

| 族 | 前缀 | 说明 |
| --- | --- | --- |
| 会话 | `conversationUpdate` | 会话属性、未读、最后消息变化 |
| 群通话信令 | `rtc.group.*` | `incoming`/`invited`/`accepted`/`rejected`/`participant_joined`/`participant_left`/`participant_removed`/`full`/`ended`/`state_changed`（10 个） |
| 通话业务事件 | `group.call.*` | `started`/`incoming`/`invited`/`accepted`/`rejected`/`joined`/`left`/`ended`/`participant_*`/`full`/`state_changed`/`peer_joined`/`peer_left`/`participant_track_subscribed` |
| 媒体连接 | `group.media.*` | `connected`/`disconnected`/`reconnecting`/`reconnected`/`failed` |
| Token | `group.token.expiring` | 需换新 LiveKit token |
| 官方账号 | `official.follow`、`official.post.publish` | 关注变化、新内容发布 |
| 账户安全 | `account.*` | `registered`/`first_login`/`new_device_login`/`device_revoked`/`disabled`/`restored`/`suspicious_login`/`password_changed`/`password_reset`/`mfa_enabled`/`mfa_disabled`/`security_changed`/`login_succeeded`/`status`/`security`/`devices`（16 个） |

字段与触发条件见 [EVENT_CATALOG.md](../events)。

## 6. 错误处理

| 场景 | 表现 | 客户端处理 |
| --- | --- | --- |
| token 失效 | 握手失败/连接被关 | 刷新 token 后重连；失败则重新登录 |
| 握手超时 | 10s 内无完成 | 重试并检查网络/TLS |
| 被踢 | 连接关闭 + 原因 | 停止重连，提示异地登录 |
| 服务端重启 | 连接断开 | 退避重连 + 补拉 |
| 事件解析失败 | 单条丢弃 | 记录日志，不回滚状态；靠补拉恢复 |

## 7. 版本兼容

- 子协议 `aim.v1` 是版本锚点；不兼容变更必须升级为 `aim.v2` 并并行支持一个周期。
- 新增字段必须可选、向后兼容；客户端忽略未知字段。
- 事件名不得复用改义；废弃事件先在目录标记 `DEPRECATED`，至少一个大版本后再移除。

## 8. 排障清单

| 现象 | 检查 |
| --- | --- |
| 一直 401/握手失败 | token 是否过期；子协议格式是否为 `aim.v1, aim.token.<JWT>` |
| 连上就断 | 是否同端重复登录被踢；`platformID` 是否重复 |
| 收不到新消息 | 在线态是否写入 Redis；`/msg/newest_seq` 是否落后；补拉是否成功 |
| 消息乱序/重复 | 客户端是否按 seq 排序与去重 |
| 通话事件缺失 | `rtc.group.*` 是否被上层 SDK 桥接（见 [../sdk/SDK_API_REFERENCE.md](../../sdk/api-reference)） |

## 9. 相关文档

[EVENT_CATALOG.md](../events) · [../architecture/MESSAGE_AND_REALTIME_ARCHITECTURE.md](../../architecture/message-architecture) · [../sdk/SDK_API_REFERENCE.md](../../sdk/api-reference)