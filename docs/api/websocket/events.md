---
title: "WebSocket 与 SDK 事件大全"
description: "AIM 统一协议 EventNames 全部 100 个事件：触发条件、Payload、监听器、处理建议与测试证据"
status: IMPLEMENTED
source:
  repository: aim-core-sdk
  path: "bindings/unified/protocol.go, aim_sdk_callback/*.go, rtc/group_manager.go, bindings/unified/event_audit_test.go"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-websocket-events.mjs
---

# WebSocket 与 SDK 事件大全

> 本页由 `scripts/generate-websocket-events.mjs` 从 `aim-core-sdk/bindings/unified/protocol.go` 的 `EventNames()` 生成，共 **100** 个统一事件（`aim.v1` 稳定子集），`generated: true`。
> 源码 Commit：`9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`。方向：除客户端 OpenIM 心跳/请求帧外，下列统一事件均为 **Server → Client** 经 SDK 适配层输出（`EventEnvelope.Type`）；触发条件/Payload 未能从源码逐字段证实的，按真实 DTO 名称描述，不虚构 JSON 示例。
> 协议连接、握手、心跳、ACK、重连细节见 [WebSocket 协议详解](./protocol.md)；业务事件族摘要见 [事件目录](../events.md)。

## 1. 统一事件信封 `EventEnvelope`

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `protocol` | string | 协议版本，固定 `aim.v1` |
| `handle` | string | 平台/连接句柄 |
| `seq` | number | 事件序号 |
| `eventId` | string | 事件唯一 ID（可选） |
| `category` | string | `im` / `rtc` / `system` |
| `type` | string | 事件名（本页清单） |
| `key` | string | 关联键；有通话时为 CallID |
| `at` | number | 事件时间戳 |
| `accountId` | string | 账号 ID（可选） |
| `conversationId` | string | 会话 ID（可选） |
| `clientMsgID` | string | 客户端消息 ID（可选） |
| `serverMsgID` | string | 服务端消息 ID（可选） |
| `correlationId` | string | 关联 ID（可选） |
| `error` | object | ErrorInfo（可选） |
| `payload` | any | 业务载荷（可选，JSON） |

## 2. 事件总览（按类别）

### SDK 生命周期事件（7）

[`sdk.initialized`](#sdk-initialized) · [`sdk.init_failed`](#sdk-init-failed) · [`sdk.login`](#sdk-login) · [`sdk.login_failed`](#sdk-login-failed) · [`sdk.logout`](#sdk-logout) · [`sdk.closed`](#sdk-closed) · [`sdk.rtc_ready`](#sdk-rtc-ready)

### 连接与认证事件（10）

[`im.conn.connecting`](#im-conn-connecting) · [`im.conn.connected`](#im-conn-connected) · [`im.conn.failed`](#im-conn-failed) · [`im.conn.disconnected`](#im-conn-disconnected) · [`im.conn.reconnecting`](#im-conn-reconnecting) · [`im.conn.reconnect_success`](#im-conn-reconnect-success) · [`im.conn.reconnect_failed`](#im-conn-reconnect-failed) · [`im.conn.kicked_offline`](#im-conn-kicked-offline) · [`im.conn.token_expired`](#im-conn-token-expired) · [`im.conn.token_invalid`](#im-conn-token-invalid)

### 消息事件（13）

[`im.message.new`](#im-message-new) · [`im.message.offline`](#im-message-offline) · [`im.message_received`](#im-message-received) · [`im.offline_message`](#im-offline-message) · [`im.online_only_message`](#im-online-only-message) · [`im.read_receipt`](#im-read-receipt) · [`im.message_revoked`](#im-message-revoked) · [`im.message_deleted`](#im-message-deleted) · [`im.message.send_start`](#im-message-send-start) · [`im.message.send_progress`](#im-message-send-progress) · [`im.message.send_success`](#im-message-send-success) · [`im.message.send_failed`](#im-message-send-failed) · [`im.business.message_received`](#im-business-message-received)

### 会话事件（8）

[`im.conversation.sync_start`](#im-conversation-sync-start) · [`im.conversation.sync_finish`](#im-conversation-sync-finish) · [`im.conversation.sync_progress`](#im-conversation-sync-progress) · [`im.conversation.sync_failed`](#im-conversation-sync-failed) · [`im.conversation.new`](#im-conversation-new) · [`im.conversation.changed`](#im-conversation-changed) · [`im.conversation.unread_changed`](#im-conversation-unread-changed) · [`im.conversation.typing_changed`](#im-conversation-typing-changed)

### 好友与黑名单事件（9）

[`im.friend.application_added`](#im-friend-application-added) · [`im.friend.application_deleted`](#im-friend-application-deleted) · [`im.friend.application_accepted`](#im-friend-application-accepted) · [`im.friend.application_rejected`](#im-friend-application-rejected) · [`im.friend.added`](#im-friend-added) · [`im.friend.deleted`](#im-friend-deleted) · [`im.friend.info_changed`](#im-friend-info-changed) · [`im.friend.black_added`](#im-friend-black-added) · [`im.friend.black_deleted`](#im-friend-black-deleted)

### 群组事件（11）

[`im.group.joined_added`](#im-group-joined-added) · [`im.group.joined_deleted`](#im-group-joined-deleted) · [`im.group.member_added`](#im-group-member-added) · [`im.group.member_deleted`](#im-group-member-deleted) · [`im.group.application_added`](#im-group-application-added) · [`im.group.application_deleted`](#im-group-application-deleted) · [`im.group.info_changed`](#im-group-info-changed) · [`im.group.dismissed`](#im-group-dismissed) · [`im.group.member_info_changed`](#im-group-member-info-changed) · [`im.group.application_accepted`](#im-group-application-accepted) · [`im.group.application_rejected`](#im-group-application-rejected)

### 用户事件（5）

[`im.user.self_updated`](#im-user-self-updated) · [`im.user.status_changed`](#im-user-status-changed) · [`im.user.command_add`](#im-user-command-add) · [`im.user.command_delete`](#im-user-command-delete) · [`im.user.command_update`](#im-user-command-update)

### 单聊通话业务事件（11）

[`rtc.call.started`](#rtc-call-started) · [`rtc.call.incoming`](#rtc-call-incoming) · [`rtc.call.accepted`](#rtc-call-accepted) · [`rtc.call.connected`](#rtc-call-connected) · [`rtc.call.reconnecting`](#rtc-call-reconnecting) · [`rtc.call.reconnected`](#rtc-call-reconnected) · [`rtc.call.ended`](#rtc-call-ended) · [`rtc.call.failed`](#rtc-call-failed) · [`rtc.call.participant_joined`](#rtc-call-participant-joined) · [`rtc.call.participant_left`](#rtc-call-participant-left) · [`rtc.call.track_subscribed`](#rtc-call-track-subscribed)

### 单聊媒体事件（3）

[`rtc.media.connected`](#rtc-media-connected) · [`rtc.media.disconnected`](#rtc-media-disconnected) · [`rtc.media.failed`](#rtc-media-failed)

### RTC Token 事件（2）

[`rtc.token.expiring`](#rtc-token-expiring) · [`rtc.group.token.expiring`](#rtc-group-token-expiring)

### 群通话业务事件（16）

[`rtc.group.call.started`](#rtc-group-call-started) · [`rtc.group.call.incoming`](#rtc-group-call-incoming) · [`rtc.group.call.invited`](#rtc-group-call-invited) · [`rtc.group.call.accepted`](#rtc-group-call-accepted) · [`rtc.group.call.rejected`](#rtc-group-call-rejected) · [`rtc.group.call.joined`](#rtc-group-call-joined) · [`rtc.group.call.left`](#rtc-group-call-left) · [`rtc.group.call.ended`](#rtc-group-call-ended) · [`rtc.group.call.participant_joined`](#rtc-group-call-participant-joined) · [`rtc.group.call.participant_left`](#rtc-group-call-participant-left) · [`rtc.group.call.participant_removed`](#rtc-group-call-participant-removed) · [`rtc.group.call.full`](#rtc-group-call-full) · [`rtc.group.call.state_changed`](#rtc-group-call-state-changed) · [`rtc.group.call.participant_track_subscribed`](#rtc-group-call-participant-track-subscribed) · [`rtc.group.call.peer_joined`](#rtc-group-call-peer-joined) · [`rtc.group.call.peer_left`](#rtc-group-call-peer-left)

### 群通话媒体事件（5）

[`rtc.group.media.connected`](#rtc-group-media-connected) · [`rtc.group.media.disconnected`](#rtc-group-media-disconnected) · [`rtc.group.media.reconnecting`](#rtc-group-media-reconnecting) · [`rtc.group.media.reconnected`](#rtc-group-media-reconnected) · [`rtc.group.media.failed`](#rtc-group-media-failed)

## 3. 逐事件说明

## SDK 生命周期事件

<a id="sdk-initialized"></a>

### `sdk.initialized`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.initialized` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`initialized` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="sdk-init-failed"></a>

### `sdk.init_failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.init_failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`init_failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="sdk-login"></a>

### `sdk.login`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.login` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`login` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="sdk-login-failed"></a>

### `sdk.login_failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.login_failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`login_failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="sdk-logout"></a>

### `sdk.logout`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.logout` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`logout` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="sdk-closed"></a>

### `sdk.closed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.closed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`closed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="sdk-rtc-ready"></a>

### `sdk.rtc_ready`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `sdk.rtc_ready` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`rtc_ready` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 生命周期状态（EventEnvelope.Payload 可选；无业务 DTO） |
| SDK 事件监听器 | 平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流） |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 连接与认证事件

<a id="im-conn-connecting"></a>

### `im.conn.connecting`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.connecting` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`connecting` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnConnecting |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-connected"></a>

### `im.conn.connected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.connected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`connected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnConnectSuccess |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-failed"></a>

### `im.conn.failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnConnectFailed |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-disconnected"></a>

### `im.conn.disconnected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.disconnected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`disconnected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnExtendedListener.OnDisconnected |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-reconnecting"></a>

### `im.conn.reconnecting`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.reconnecting` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnecting` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnConnecting（重连中） |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-reconnect-success"></a>

### `im.conn.reconnect_success`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.reconnect_success` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnect_success` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnConnectSuccess |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-reconnect-failed"></a>

### `im.conn.reconnect_failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.reconnect_failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnect_failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnConnectFailed |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-kicked-offline"></a>

### `im.conn.kicked_offline`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.kicked_offline` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`kicked_offline` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnKickedOffline |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-token-expired"></a>

### `im.conn.token_expired`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.token_expired` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`token_expired` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnUserTokenExpired |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conn-token-invalid"></a>

### `im.conn.token_invalid`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conn.token_invalid` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`token_invalid` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg） |
| SDK 事件监听器 | OnConnListener.OnUserTokenInvalid |
| 处理建议 | 更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 消息事件

<a id="im-message-new"></a>

### `im.message.new`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message.new` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 在线收到新消息（单条或批量适配） |
| Payload | `sdkws.MsgData`（消息体；`sendID`/`recvID`/`groupID`/`conversationID`/`seq`/`clientMsgID`/`contentType`/`content`）或批量数组 |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-offline"></a>

### `im.message.offline`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message.offline` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 登录/重连后收到离线消息 |
| Payload | `sdkws.MsgData`（消息体；`sendID`/`recvID`/`groupID`/`conversationID`/`seq`/`clientMsgID`/`contentType`/`content`）或批量数组 |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-received"></a>

### `im.message_received`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message_received` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 兼容旧监听器的新消息通知 |
| Payload | `sdkws.MsgData`（消息体；`sendID`/`recvID`/`groupID`/`conversationID`/`seq`/`clientMsgID`/`contentType`/`content`）或批量数组 |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-offline-message"></a>

### `im.offline_message`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.offline_message` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 收到离线新消息 |
| Payload | 对应消息/回执/撤回/删除数组 DTO（SDK 适配层 JSON） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvOfflineNewMessage / OnBatchMsgListener.OnRecvOfflineNewMessages |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-online-only-message"></a>

### `im.online_only_message`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.online_only_message` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`online_only_message` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 对应消息/回执/撤回/删除数组 DTO（SDK 适配层 JSON） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvOnlineOnlyMessage |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-read-receipt"></a>

### `im.read_receipt`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.read_receipt` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`read_receipt` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 对应消息/回执/撤回/删除数组 DTO（SDK 适配层 JSON） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvC2CReadReceipt |
| 处理建议 | 按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-revoked"></a>

### `im.message_revoked`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message_revoked` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`message_revoked` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 对应消息/回执/撤回/删除数组 DTO（SDK 适配层 JSON） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnNewRecvMessageRevoked |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-deleted"></a>

### `im.message_deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message_deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`message_deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 对应消息/回执/撤回/删除数组 DTO（SDK 适配层 JSON） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnMsgDeleted |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-send-start"></a>

### `im.message.send_start`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message.send_start` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 发送消息流程开始 |
| Payload | 发送结果（clientMsgID、sendTime、seq 等；见 SDK 发送回调/事件适配） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 仅更新本地发送中/成功/失败状态；不要当作收到新消息。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-send-progress"></a>

### `im.message.send_progress`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message.send_progress` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`send_progress` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 发送结果（clientMsgID、sendTime、seq 等；见 SDK 发送回调/事件适配） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 仅更新本地发送中/成功/失败状态；不要当作收到新消息。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-send-success"></a>

### `im.message.send_success`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message.send_success` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 发送消息成功 |
| Payload | 发送结果（clientMsgID、sendTime、seq 等；见 SDK 发送回调/事件适配） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 仅更新本地发送中/成功/失败状态；不要当作收到新消息。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-message-send-failed"></a>

### `im.message.send_failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.message.send_failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 发送消息失败 |
| Payload | 发送结果（clientMsgID、sendTime、seq 等；见 SDK 发送回调/事件适配） |
| SDK 事件监听器 | OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages |
| 处理建议 | 仅更新本地发送中/成功/失败状态；不要当作收到新消息。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-business-message-received"></a>

### `im.business.message_received`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.business.message_received` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`message_received` 语义；具体触发点见 SDK 源码与测试） |
| Payload | `sdkws.MsgData`（消息体；`sendID`/`recvID`/`groupID`/`conversationID`/`seq`/`clientMsgID`/`contentType`/`content`）或批量数组 |
| SDK 事件监听器 | OnCustomBusinessListener.OnRecvCustomBusinessMessage |
| 处理建议 | 按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 会话事件

<a id="im-conversation-sync-start"></a>

### `im.conversation.sync_start`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.sync_start` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`sync_start` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-sync-finish"></a>

### `im.conversation.sync_finish`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.sync_finish` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`sync_finish` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-sync-progress"></a>

### `im.conversation.sync_progress`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.sync_progress` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`sync_progress` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-sync-failed"></a>

### `im.conversation.sync_failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.sync_failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`sync_failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-new"></a>

### `im.conversation.new`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.new` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`new` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-changed"></a>

### `im.conversation.changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-unread-changed"></a>

### `im.conversation.unread_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.unread_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`unread_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-conversation-typing-changed"></a>

### `im.conversation.typing_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.conversation.typing_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`typing_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等） |
| SDK 事件监听器 | OnConversationListener（同步/会话变化/未读/输入状态） |
| 处理建议 | 刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 好友与黑名单事件

<a id="im-friend-application-added"></a>

### `im.friend.application_added`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.application_added` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_added` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-application-deleted"></a>

### `im.friend.application_deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.application_deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-application-accepted"></a>

### `im.friend.application_accepted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.application_accepted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_accepted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-application-rejected"></a>

### `im.friend.application_rejected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.application_rejected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_rejected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-added"></a>

### `im.friend.added`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.added` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`added` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-deleted"></a>

### `im.friend.deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-info-changed"></a>

### `im.friend.info_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.info_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`info_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-black-added"></a>

### `im.friend.black_added`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.black_added` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`black_added` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-friend-black-deleted"></a>

### `im.friend.black_deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.friend.black_deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`black_deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名） |
| SDK 事件监听器 | OnFriendshipListener（申请/好友/黑名单） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 群组事件

<a id="im-group-joined-added"></a>

### `im.group.joined_added`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.joined_added` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`joined_added` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-joined-deleted"></a>

### `im.group.joined_deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.joined_deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`joined_deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-member-added"></a>

### `im.group.member_added`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.member_added` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`member_added` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-member-deleted"></a>

### `im.group.member_deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.member_deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`member_deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-application-added"></a>

### `im.group.application_added`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.application_added` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_added` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-application-deleted"></a>

### `im.group.application_deleted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.application_deleted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_deleted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-info-changed"></a>

### `im.group.info_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.info_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`info_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-dismissed"></a>

### `im.group.dismissed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.dismissed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`dismissed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-member-info-changed"></a>

### `im.group.member_info_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.member_info_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`member_info_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-application-accepted"></a>

### `im.group.application_accepted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.application_accepted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_accepted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-group-application-rejected"></a>

### `im.group.application_rejected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.group.application_rejected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`application_rejected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | GroupInfo / GroupMember / GroupApplication DTO |
| SDK 事件监听器 | OnGroupListener（入群/成员/群资料/申请） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 用户事件

<a id="im-user-self-updated"></a>

### `im.user.self_updated`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.user.self_updated` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`self_updated` 语义；具体触发点见 SDK 源码与测试） |
| Payload | UserInfo / UserStatus / UserCommand DTO |
| SDK 事件监听器 | OnUserListener（资料/在线状态/用户命令） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-user-status-changed"></a>

### `im.user.status_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.user.status_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`status_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | UserInfo / UserStatus / UserCommand DTO |
| SDK 事件监听器 | OnUserListener（资料/在线状态/用户命令） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-user-command-add"></a>

### `im.user.command_add`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.user.command_add` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`command_add` 语义；具体触发点见 SDK 源码与测试） |
| Payload | UserInfo / UserStatus / UserCommand DTO |
| SDK 事件监听器 | OnUserListener（资料/在线状态/用户命令） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-user-command-delete"></a>

### `im.user.command_delete`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.user.command_delete` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`command_delete` 语义；具体触发点见 SDK 源码与测试） |
| Payload | UserInfo / UserStatus / UserCommand DTO |
| SDK 事件监听器 | OnUserListener（资料/在线状态/用户命令） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

<a id="im-user-command-update"></a>

### `im.user.command_update`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `im.user.command_update` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`command_update` 语义；具体触发点见 SDK 源码与测试） |
| Payload | UserInfo / UserStatus / UserCommand DTO |
| SDK 事件监听器 | OnUserListener（资料/在线状态/用户命令） |
| 处理建议 | 刷新本地资料/列表缓存与对应页面；事件幂等落库。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED |

## 单聊通话业务事件

<a id="rtc-call-started"></a>

### `rtc.call.started`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.started` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`started` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-incoming"></a>

### `rtc.call.incoming`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.incoming` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`incoming` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-accepted"></a>

### `rtc.call.accepted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.accepted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`accepted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-connected"></a>

### `rtc.call.connected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.connected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`connected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-reconnecting"></a>

### `rtc.call.reconnecting`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.reconnecting` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnecting` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-reconnected"></a>

### `rtc.call.reconnected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.reconnected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-ended"></a>

### `rtc.call.ended`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.ended` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`ended` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-failed"></a>

### `rtc.call.failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-participant-joined"></a>

### `rtc.call.participant_joined`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.participant_joined` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`participant_joined` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-participant-left"></a>

### `rtc.call.participant_left`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.participant_left` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`participant_left` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-call-track-subscribed"></a>

### `rtc.call.track_subscribed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.call.track_subscribed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`track_subscribed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

## 单聊媒体事件

<a id="rtc-media-connected"></a>

### `rtc.media.connected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.media.connected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`connected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-media-disconnected"></a>

### `rtc.media.disconnected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.media.disconnected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`disconnected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-media-failed"></a>

### `rtc.media.failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.media.failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

## RTC Token 事件

<a id="rtc-token-expiring"></a>

### `rtc.token.expiring`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.token.expiring` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 单聊通话 LiveKit 媒体 Token 接近过期时触发 |
| Payload | 单聊通话 Token 事件载荷（CallID/UserID/DeviceID/TokenExpiresAt 等，见 rtc 包事件结构） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 刷新单聊 LiveKit Token 并重连媒体，保持通话业务状态不变。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-token-expiring"></a>

### `rtc.group.token.expiring`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.token.expiring` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 当前群通话 LiveKit 媒体 Token 接近过期时由 `rtc/group_manager.go` 的 `watchTokenExpiry` 触发 |
| Payload | `rtc.GroupEvent`：Type、EventID、CallID、GroupID、UserID、DeviceID、BusinessState、SelfState、ParticipantState、MediaState、LocalAudio、LocalVideo、Participants、MaxParticipants、Reason=`token_expiring`、TokenExpiresAt（Unix 秒）、At |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 立即调用 `/rtc/get_token` 获取新 LiveKit Token 并重连媒体；不要整通重呼，不要只本地延长时间。 |
| 测试证据 | `rtc/phase5_events_test.go` 断言事件类型与 TokenExpiresAt；`bindings/unified/event_audit_test.go` 白名单覆盖；端到端 NOT_VERIFIED |

## 群通话业务事件

<a id="rtc-group-call-started"></a>

### `rtc.group.call.started`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.started` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`started` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-incoming"></a>

### `rtc.group.call.incoming`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.incoming` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`incoming` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-invited"></a>

### `rtc.group.call.invited`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.invited` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`invited` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-accepted"></a>

### `rtc.group.call.accepted`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.accepted` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`accepted` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-rejected"></a>

### `rtc.group.call.rejected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.rejected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`rejected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-joined"></a>

### `rtc.group.call.joined`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.joined` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`joined` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-left"></a>

### `rtc.group.call.left`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.left` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`left` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-ended"></a>

### `rtc.group.call.ended`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.ended` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`ended` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-participant-joined"></a>

### `rtc.group.call.participant_joined`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.participant_joined` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`participant_joined` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-participant-left"></a>

### `rtc.group.call.participant_left`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.participant_left` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`participant_left` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-participant-removed"></a>

### `rtc.group.call.participant_removed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.participant_removed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`participant_removed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-full"></a>

### `rtc.group.call.full`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.full` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`full` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-state-changed"></a>

### `rtc.group.call.state_changed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.state_changed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`state_changed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-participant-track-subscribed"></a>

### `rtc.group.call.participant_track_subscribed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.participant_track_subscribed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`participant_track_subscribed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-peer-joined"></a>

### `rtc.group.call.peer_joined`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.peer_joined` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`peer_joined` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-call-peer-left"></a>

### `rtc.group.call.peer_left`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.call.peer_left` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`peer_left` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

## 群通话媒体事件

<a id="rtc-group-media-connected"></a>

### `rtc.group.media.connected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.media.connected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`connected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-media-disconnected"></a>

### `rtc.group.media.disconnected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.media.disconnected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`disconnected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-media-reconnecting"></a>

### `rtc.group.media.reconnecting`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.media.reconnecting` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnecting` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-media-reconnected"></a>

### `rtc.group.media.reconnected`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.media.reconnected` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`reconnected` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

<a id="rtc-group-media-failed"></a>

### `rtc.group.media.failed`

| 字段 | 说明 |
| --- | --- |
| 事件名称 | `rtc.group.media.failed` |
| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |
| 触发条件 | 对应模块状态变化/操作完成时由 Core 发出（`failed` 语义；具体触发点见 SDK 源码与测试） |
| Payload | 媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机） |
| SDK 事件监听器 | 平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出） |
| 处理建议 | 更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。 |
| 测试证据 | `bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED） |

## 4. 重点事件：`rtc.group.token.expiring`

- 名称一致性：统一协议事件名 `rtc.group.token.expiring`；SDK 本地常量 `rtc/group.go` 为 `group.token.expiring`，桥接层必须补齐 `rtc.` 前缀；服务端事件族按 `rtc.group.*` 对齐。
- Payload 为 `rtc.GroupEvent`，关键字段含 `CallID`、`GroupID`、`UserID`、`DeviceID`、`TokenExpiresAt`、`Reason=token_expiring` 等（详见 [事件目录 §2.1](../events.md)）。
- 处理：收到后调用 `POST /rtc/get_token`（见 [RTC API](../rest/rtc.md)）换取新 LiveKit Token，再用新 Token 重连媒体，不重呼。
- 验证：单元测试 `rtc/phase5_events_test.go` 与统一事件审计 `bindings/unified/event_audit_test.go`；端到端抓包 **NOT_VERIFIED**。

## 5. 相关文档

[WebSocket 协议详解](./protocol.md) · [事件目录](../events.md) · [SDK 事件监听](/sdk/event-listeners) · [WebSocket Demo](/examples/)
