---
title: "事件目录（Event Catalog）"
description: "AIM WebSocket/SDK 事件族、触发条件、关键字段与核验程度，重点说明 RTC Token 过期事件"
status: PARTIAL
source:
  repository: aim-core-sdk
  path: "bindings/unified/protocol.go、rtc/、api 事件常量"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# 事件目录（Event Catalog）

> 完整 **100** 个 SDK 统一事件（含触发条件、Payload、监听器、处理建议与测试证据）已生成到 **[WebSocket 与 SDK 事件大全](./websocket/events.md)**；本页保留业务事件族摘要、服务端线缆事件说明与重点 `rtc.group.token.expiring` 核对。

> 事件名与 SDK 本地事件类型以 `aim-core-sdk` 当前代码为准；`rtc.group.token.expiring` 为统一协议/桥接后的线缆事件名，SDK 本地常量为 `group.token.expiring`。本轮为静态核对，未做端到端抓包，字段序列化与真机集成验证标为 **NOT_VERIFIED**。

## 0. 阅读说明

- 「方向」：`S→C` 服务端下发、`C→S` 客户端上行（上行主要是 REST，WS 上行主要是心跳）。
- 「持久化」：事件对应业务是否落库；断线后以 REST 增量补拉为准。
- 字段列只列代码中可核对的关键字段；完整 DTO 以 `third_party/aim-protocol` 与 `rtc.GroupEvent` 为准。

## 1. 会话与消息

| Event | 方向 | 触发 | 持久化 | 幂等 | 字段（核对） |
| --- | --- | --- | --- | --- | --- |
| `conversationUpdate` | S→C | 新消息、已读、置顶/免打扰变更、会话创建/解散 | 是（会话表 + 消息表） | 按 seq 去重 | `conversationID`、`hasReadSeq`、`maxSeq`、`latestMsg`、`isPinned`、`recvOpt` |

消息正文随会话更新或独立下发，客户端以 `seq`（字符串）+ `clientMsgID` 去重，断线后调用 `/msg/pull_msg_by_seq` 补齐。

## 2. 群通话事件（统一协议名 `rtc.group.*`）

统一协议枚举（`bindings/unified/protocol.go`）中的群通话相关事件：

- 业务事件（16）：`rtc.group.call.started`、`rtc.group.call.incoming`、`rtc.group.call.invited`、`rtc.group.call.accepted`、`rtc.group.call.rejected`、`rtc.group.call.joined`、`rtc.group.call.left`、`rtc.group.call.ended`、`rtc.group.call.participant_joined`、`rtc.group.call.participant_left`、`rtc.group.call.participant_removed`、`rtc.group.call.full`、`rtc.group.call.state_changed`、`rtc.group.call.participant_track_subscribed`、`rtc.group.call.peer_joined`、`rtc.group.call.peer_left`。
- 媒体事件（5）：`rtc.group.media.connected`、`rtc.group.media.disconnected`、`rtc.group.media.reconnecting`、`rtc.group.media.reconnected`、`rtc.group.media.failed`。
- Token 事件（1）：`rtc.group.token.expiring`。

> 代码中还存在 `rtc.group.incoming`、`rtc.group.invite`、`rtc.group.accept`、`rtc.group.reject`、`rtc.group.join`、`rtc.group.leave`、`rtc.group.start`、`rtc.group.end`、`rtc.group.remove`、`rtc.group.state`、`rtc.group.participants`、`rtc.group.active` 等协议枚举项；当前事件审计与文档以 `rtc.group.call.*` / `rtc.group.media.*` / `rtc.group.token.expiring` 为稳定桥接事件族。不得把单聊 `rtc.call.*` 事件名套用到群通话。

### 2.1 `rtc.group.token.expiring`（重点核对）

| 项 | 内容 |
| --- | --- |
| 线缆/统一事件名 | `rtc.group.token.expiring`（`bindings/unified/protocol.go` 事件白名单；`bindings/unified/event_audit_test.go` 覆盖） |
| SDK 本地常量 | `rtc/group.go`：`EventGroupTokenExpiring EventType = "group.token.expiring"`；桥接时需映射为 `rtc.group.token.expiring` |
| 触发条件 | `rtc/group_manager.go` 的 `watchTokenExpiry` 在当前媒体 Token 接近过期时发出；不改变业务/媒体状态 |
| 载荷字段（代码结构体 `rtc.GroupEvent`） | `Type`、`EventID`、`CallID`、`GroupID`、`UserID`、`DeviceID`、`BusinessState`、`SelfState`、`ParticipantState`、`MediaState`、`LocalAudio`、`LocalVideo`、`Participants`、`MaxParticipants`、`Reason`（该事件为 `token_expiring`）、`TokenExpiresAt`（Unix 秒）、`At` |
| 接收端处理 | 立即调用 `/rtc/get_token` 换新 LiveKit Token，并用新 Token 重连媒体；不要整通重呼、不要仅本地延长时间 |
| 兼容性 | 事件名属于 `aim.v1` 事件族；新增字段只增不减；旧客户端忽略未知字段。缺少 `rtc.` 前缀的 `group.token.expiring` 只能作为 SDK 本地事件名，不能当作线缆事件名 |
| 验证程度 | 单元测试：`rtc/phase5_events_test.go` 断言事件类型与 `TokenExpiresAt`；统一协议审计测试包含该事件名。端到端：**NOT_VERIFIED**（本轮未做真机/抓包验证） |

> Payload 的 JSON 字段大小写/包装方式由 unified `EventEnvelope.Payload` 透传，当前未做序列化抓包核对，因此不在此处虚构完整 JSON 示例。

## 3. 单聊 RTC 事件

统一协议枚举包含 `rtc.call.started|incoming|accepted|connected|ended|failed|reconnected|reconnecting|participant_joined|participant_left|track_subscribed`、`rtc.media.connected|disconnected|failed|camera|microphone|speaker|devices|state`、`rtc.token.expiring`。其业务状态与媒体状态同样分轨。

## 4. 官方账号

| Event | 触发 | 持久化 | 幂等 |
| --- | --- | --- | --- |
| `official.follow` | 关注/取关成功 | 是（`im_official_account_follower`） | 账号+用户唯一 |
| `official.post.publish` | 新内容发布（审核通过/定时到点） | 是（`im_official_account_post`） | post_id 唯一 |

## 5. 账户安全 `account.*`（16）

`account.registered`、`account.first_login`、`account.login_succeeded`、`account.new_device_login`、`account.device_revoked`、`account.disabled`、`account.restored`、`account.suspicious_login`、`account.password_changed`、`account.password_reset`、`account.mfa_enabled`、`account.mfa_disabled`、`account.security_changed`、`account.status`、`account.security`、`account.devices`。

这些事件由服务端以 `u_aim_team` 身份投递为正式会话消息，不依赖官方账号关注关系。

## 6. 未在本目录收录的部分

| 项 | 状态 | 原因 |
| --- | --- | --- |
| 好友申请/群申请事件的字符串名 | NOT_VERIFIED | 以业务通知 + 增量接口承载，未形成稳定字符串事件名 |
| Sticker/Reaction 的独立 WS 事件 | NOT_VERIFIED | 走消息/会话更新链路 |
| 已读回执独立事件名 | NOT_VERIFIED | 通过 `conversationUpdate` 的 `hasReadSeq` 表达 |

## 7. 事件演进规则

1. 新增事件必须同时更新本目录与 SDK 事件常量。
2. 事件名不得复用改义；废弃先标 `DEPRECATED`。
3. 事件必须幂等；字段只增不减，删除字段走子协议大版本。

## 8. 相关文档

[WebSocket 协议详解](./websocket/protocol) · [SDK API 参考](../sdk/api-reference) · [RTC 架构](../architecture/rtc-architecture)
