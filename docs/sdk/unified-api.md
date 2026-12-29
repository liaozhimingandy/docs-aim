---
title: "SDK 统一协议方法表"
description: "跨平台统一协议 aim.v1 的 MethodNames 清单（用于 Android/iOS/Web 桥接 invoke）"
status: IMPLEMENTED
source:
  repository: aim-core-sdk
  path: "aim_sdk/testdata/p7b_public_api.golden.txt, aim_sdk/*.go, bindings/unified/protocol.go, platforms/{android,ios}, packages/web"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-sdk-reference.mjs
---

# SDK 统一协议方法表

> 来源：`aim-core-sdk/bindings/unified/protocol.go` 的 `MethodNames()`，共 **98** 个统一方法（协议版本 `aim.v1`）；Commit `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`。
> 平台层通过统一方法名调用 Core；Go SDK Core 传统公开 API 见 [SDK Core 公开 API 参考](./api-reference.md)。两者不是同一套命名，不能把 REST 路径当作方法名。

## client

| 统一方法 | 说明 |
| --- | --- |
| `client.status` | 查询客户端/SDK 状态 |
| `client.close` | 关闭客户端释放资源 |

## auth

| 统一方法 | 说明 |
| --- | --- |
| `auth.login` | 登录 |
| `auth.logout` | 登出 |
| `auth.setToken` | 设置 AIM Token |
| `auth.devices` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.deviceEvents` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.revokeDevice` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.revokeOtherDevices` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.logoutAll` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.getSettings` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.saveSettings` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.qrScan` | 统一协议方法（详见 protocol.go 与平台实现） |
| `auth.qrConfirm` | 统一协议方法（详见 protocol.go 与平台实现） |

## user

| 统一方法 | 说明 |
| --- | --- |
| `user.self` | 统一协议方法（详见 protocol.go 与平台实现） |
| `user.getUsersInfo` | 统一协议方法（详见 protocol.go 与平台实现） |
| `user.updateSelfInfo` | 统一协议方法（详见 protocol.go 与平台实现） |
| `user.getUserName` | 统一协议方法（详见 protocol.go 与平台实现） |
| `user.setUserName` | 统一协议方法（详见 protocol.go 与平台实现） |
| `user.checkUserName` | 统一协议方法（详见 protocol.go 与平台实现） |
| `user.searchByUserName` | 统一协议方法（详见 protocol.go 与平台实现） |

## util

| 统一方法 | 说明 |
| --- | --- |
| `util.parseToken` | 统一协议方法（详见 protocol.go 与平台实现） |
| `util.healEndpoint` | 统一协议方法（详见 protocol.go 与平台实现） |

## im

| 统一方法 | 说明 |
| --- | --- |
| `im.sendText` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.sendMessage` | 发送消息 |
| `im.history` | 拉取历史消息 |
| `im.searchMessages` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.searchConversations` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.unreadSummary` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.notificationPolicy` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.addReaction` | 添加消息 Reaction |
| `im.removeReaction` | 删除消息 Reaction |
| `im.reactionList` | 查询消息 Reaction |
| `im.conversations` | 获取会话列表 |
| `im.friends` | 获取好友列表 |
| `im.groups` | 获取群组列表 |
| `im.invoke` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.friendApplications` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.addFriend` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.respondFriendApplication` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.deleteFriend` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.updateFriend` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.blacklist` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.addBlack` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.removeBlack` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.groupsInfo` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.groupMembers` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.createGroup` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.updateGroup` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.inviteGroupMembers` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.kickGroupMember` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.quitGroup` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.dismissGroup` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.setGroupMemberRole` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.transferGroupOwner` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.markConversationRead` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.setConversation` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.setConversationDraft` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.clearConversation` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.revokeMessage` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.uploadFile` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.createFriendInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.refreshFriendInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.createGroupInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.resolveInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.acceptFriendInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.acceptGroupInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.revokeInvite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `im.getInviteList` | 统一协议方法（详见 protocol.go 与平台实现） |

## rtc

| 统一方法 | 说明 |
| --- | --- |
| `rtc.startCall` | 发起单聊通话 |
| `rtc.acceptCall` | 接听单聊通话 |
| `rtc.rejectCall` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.cancelCall` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.endCall` | 结束通话 |
| `rtc.getState` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.activeCall` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.participants` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.incomingCalls` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.microphone` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.camera` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.speaker` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.switchCamera` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.videoQuality` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.devices` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.media.state` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.start` | 发起群通话 |
| `rtc.group.invite` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.accept` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.reject` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.join` | 加入群通话 |
| `rtc.group.leave` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.end` | 结束群通话 |
| `rtc.group.remove` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.state` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.participants` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.active` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.incoming` | 统一协议方法（详见 protocol.go 与平台实现） |
| `rtc.group.mediaState` | 统一协议方法（详见 protocol.go 与平台实现） |

