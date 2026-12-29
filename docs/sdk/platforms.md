---
title: "SDK 平台 API 与跨平台对照"
description: "Android Kotlin / iOS Swift / Web TypeScript 实际公开 API 与跨平台能力映射"
status: IMPLEMENTED
source:
  repository: aim-core-sdk
  path: "aim_sdk/testdata/p7b_public_api.golden.txt, aim_sdk/*.go, bindings/unified/protocol.go, platforms/{android,ios}, packages/web"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-sdk-reference.mjs
---

# SDK 平台 API 与跨平台对照

> 依据 `platforms/android/aim-sdk/.../AIMClient.kt`、`platforms/ios/Sources/AIMSDK/AIMClient.swift`、`packages/web/src/client.ts` 当前源码整理（Commit `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`，SDK 版本 `v27.1.0-beta`）。未在源码中确认的映射标 `NOT_VERIFIED`，不虚构平台方法。

## 核心能力跨平台对照

| 业务能力 | SDK Core（Go） | Android（Kotlin） | iOS（Swift） | Web（TypeScript） |
| --- | --- | --- | --- | --- |
| 初始化 | `InitSDK` | `AIMClient.create(config)` | `AIMClient(config:)` | `new AIMClient(options)` + `initialize()` |
| 登录 | `Login` | `AIMClient.login(userID, token)` | `AIMClient.login(userID:token:)` | `AIMClient.login(options)` |
| 登出 | `Logout` | `AIMClient.logout()` | `AIMClient.logout()` | `AIMClient.logout()` |
| 发送消息 | `CreateTextMessage` + `SendMessage` | `ImApi.sendText` / `ImApi.sendMessage` | `im.sendText` / `im.sendMessage` | `IMAPI.sendText` / `IMAPI.sendMessage` |
| 获取会话 | `GetAllConversationList` / `GetConversationListSplit` | `ImApi.conversations()` | `im.conversations()` | `IMAPI.conversations()` |
| 历史消息 | `GetAdvancedHistoryMessageList` | `ImApi.history(...)` | `im.history(conversationID:startClientMsgID:count:)` | `IMAPI.history(...)` |
| 添加好友 | `AddFriend` | `ImApi.addFriend(toUserID, reqMsg)` | `im.addFriend(toUserID:reqMsg:)` | `IMAPI.addFriend(toUserID, reqMsg)` |
| 获取好友 | `GetFriendList` | `ImApi.friends()` | `im.friends()` | `IMAPI.friends()` |
| 创建群组 | `CreateGroup` | `ImApi.createGroup(...)` | `im.createGroup(...)` | `IMAPI.createGroup(...)` |
| Reaction | 统一协议 `im.addReaction` / `im.removeReaction` / `im.reactionList`（Go golden 无同名导出） | `ImApi.addReaction` / `ImApi.removeReaction` / `ImApi.listReactions` | `im.addReaction` / `im.removeReaction` / `im.listReactions` | 统一协议 `invoke("im.addReaction", ...)`（Web 顶层未看到同名封装，NOT_VERIFIED） |
| RTC 单聊呼叫 | 统一协议 `rtc.startCall` 等（Go golden 未导出） | `RtcApi.startCall` / `acceptCall` / `rejectCall` / `cancelCall` / `endCall` | `rtc.startCall` / `acceptCall` / `rejectCall` / `cancelCall` / `endCall` | `RTCAPI.startCall` / `acceptCall` / `rejectCall` / `cancelCall` / `endCall` |
| RTC 群通话 | 统一协议 `rtc.group.*` | `GroupApi.start` / `join` / `leave` / `end` / `state` 等 | `group.start` / `join` / `leave` / `end` / `state` 等 | `GroupCallAPI.start` / `join` / `leave` / `end` / `state` 等 |
| 音视频设备控制 | 统一协议 `rtc.media.*` | `MediaApi.microphone` / `camera` / `speaker` / `switchCamera` / `videoQuality` / `state` | `media.microphone` / `camera` / `speaker` / `switchCamera` / `videoQuality` / `state` | `MediaAPI.microphone` / `camera` / `speaker` / `switchCamera` / `videoQuality` / `state` |
| 官方账号 | `GetOfficialAccount`、`ListOfficialAccounts`、`FollowOfficialAccount`、`SendOfficialMessage` 等真实导出 | 未在 Android 平台层看到对应公共封装（NOT_VERIFIED） | 未在 iOS 平台层看到对应公共封装（NOT_VERIFIED） | 未在 Web 平台层看到对应公共封装（NOT_VERIFIED） |
| 阅后即焚 | `SendEphemeralMessage`、`SetEphemeralPolicy`、`GetEphemeralPolicy`、`OpenViewOnce`、`ReportEphemeralRead` 等 | 未在 Android 平台层看到对应公共封装（NOT_VERIFIED） | 未在 iOS 平台层看到对应公共封装（NOT_VERIFIED） | 未在 Web 平台层看到对应公共封装（NOT_VERIFIED） |
| 表情与贴纸 | Go golden 无贴纸导出方法；贴纸走 REST/SDK 平台文件能力（见 [表情与贴纸](/api/rest/sticker)） | 未在 Android 平台层看到贴纸专用方法（NOT_VERIFIED） | 未在 iOS 平台层看到贴纸专用方法（NOT_VERIFIED） | 未在 Web 平台层看到贴纸专用方法（NOT_VERIFIED） |
| 事件监听 | `SetAdvancedMsgListener` / `SetFriendListener` / `SetGroupListener` / `SetConversationListener` / `SetUserListener` 等 | `AIMClient.events(): Flow<AIMEvent>` / `installLifecycle` | `events() -> AsyncStream<AIMEvent>` / `on(_:_:)` | `AIMClient.bindPageLifecycle()` / 事件总线（见 `packages/web/src/events.ts`） |

> 命名不同但功能一致时按“核心能力”行对齐；表中没有出现的平台方法不表示已完成，统一标记 NOT_VERIFIED。

## Android Kotlin 实际公开 API 摘要

来源：`platforms/android/aim-sdk/src/main/java/im/aim/sdk/AIMClient.kt`。

- `AIMClient`: `setMediaEngine`、`installLifecycle`、`login`、`setToken`、`logout`、`status`、`events`、`close`、`create`
- `AuthApi`: `setToken`、`devices`、`deviceEvents`、`revokeDevice`、`revokeOtherDevices`、`logoutAll`、`settings`、`saveSettings`、`qrScan`、`qrConfirm`、`list`
- `UserApi`: `self`、`usersInfo`、`updateSelfInfo`、`userName`、`setUserName`、`checkUserName`、`findByUserName`
- `ImApi`: `sendText`、`sendMessage`、`revokeMessage`、`historyRaw`、`history`、`addReaction`、`removeReaction`、`listReactions`、`conversations`、`friends`、`groups`、`friendApplications`、`addFriend`、`respondFriendApplication`、`deleteFriend`、`updateFriend`、`blacklist`、`addBlack`、`removeBlack`、`groupsInfo`、`groupMembers`、`createGroup`、`updateGroup`、`inviteGroupMembers`、`kickGroupMember`、`quitGroup`、`dismissGroup`、`setGroupMemberRole`、`transferGroupOwner`、`markConversationRead`、`setConversation`、`setConversationDraft`、`clearConversation`、`uploadFile`、`createFriendInvite`、`refreshFriendInvite`、`createGroupInvite`、`resolveInvite`、`acceptFriendInvite`、`acceptGroupInvite`、`revokeInvite`、`getInviteList`、`searchMessages`、`searchConversations`、`unreadSummary`、`notificationPolicy`、`invoke`
- `RtcApi`: `startCall`、`acceptCall`、`rejectCall`、`cancelCall`、`endCall`、`getState`、`activeCall`、`participants`、`incomingCalls`
- `GroupApi`: `start`、`invite`、`accept`、`reject`、`join`、`leave`、`end`、`remove`、`state`、`participants`、`active`、`incoming`、`mediaState`
- `MediaApi`: `microphone`、`camera`、`speaker`、`switchCamera`、`videoQuality`、`devices`、`state`
- `UtilApi`: `parseToken`、`healEndpoint`、`from`、`list`

## iOS Swift 实际公开 API 摘要

来源：`platforms/ios/Sources/AIMSDK/AIMClient.swift`。

- `AIMClient`: `init(config:)`, `login(userID:token:)`, `setToken(_:expiresAt:)`, `logout()`, `status()`, `close()`, `events()`, `on(_:_:)`, `self()` 等；
- 命名空间：`auth`、`im`、`rtc`、`group`、`user`、`media`、`util`、`qr`、`device`；
- `im`: `sendText`、`history(conversationID:startClientMsgID:count:)`、`addReaction`、`removeReaction`、`listReactions`、`conversations`、`friends`、`groups`、`searchMessages`、`searchConversations`、`unreadSummary`、`invoke(_:argsJSON:)` 等；
- `rtc`: `startCall`、`acceptCall`、`rejectCall`、`cancelCall`、`endCall`、`state`、`activeCall`、`participants`、`incomingCalls`，媒体控制见 `media`；

## Web TypeScript 实际公开 API 摘要

来源：`packages/web/src/client.ts`。

- `AuthAPI`: `login`、`logout`、`setToken`
- `UserAPI`: 
- `DeviceAPI`: `info`
- `IMAPI`: `sendText`、`sendMessage`、`revokeMessage`、`markConversationRead`、`setConversation`、`setConversationDraft`、`clearConversation`、`updateSelfInfo`、`friendApplications`、`addFriend`、`respondFriendApplication`、`deleteFriend`、`updateFriend`、`blacklist`、`addBlack`、`removeBlack`、`groupsInfo`、`groupMembers`、`createGroup`、`updateGroup`、`inviteGroupMembers`、`kickGroupMember`、`quitGroup`、`dismissGroup`、`setGroupMemberRole`、`transferGroupOwner`、`conversations`、`friends`、`groups`、`invoke`
- `MediaAPI`: `microphone`、`camera`、`speaker`、`switchCamera`、`videoQuality`、`devices`、`state`
- `GroupCallAPI`: `start`、`invite`、`accept`、`reject`、`join`、`leave`、`end`、`remove`、`state`、`participants`、`active`、`incoming`、`mediaState`
- `RTCAPI`: `startCall`、`acceptCall`、`rejectCall`、`cancelCall`、`endCall`、`getState`、`activeCall`、`participants`、`incomingCalls`
- `AIMClient`: `initialize`、`login`、`logout`、`status`、`waitFor`、`bindPageLifecycle`、`mediaDiagnostics`、`close`

## 平台示例位置

- Android Kotlin 示例：[`examples/android/LoginExample.kt`](https://github.com/liaozhimingandy/docs-aim/blob/main/examples/android/LoginExample.kt)（以仓库实际路径为准）
- iOS Swift 示例：`examples/ios/LoginExample.swift`
- Web TypeScript 示例：`examples/web/login-example.ts`
- 完整流程说明：[完整业务 Demo](/examples/)
