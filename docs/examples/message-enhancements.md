---
title: "Demo：消息增强"
description: "AIM 消息引用、Reaction 添加/删除/查询、撤回、已读、阅后即焚的完整业务流程与真实接口"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/aim_sdk/testdata/p7b_public_api.golden.txt"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：消息增强（CODE_REFERENCE）

前置：已按 [好友聊天](./friend-chat.md) 拿到 `conversationID`、目标消息 `seq`/`clientMsgID`。`seq` 在 REST 响应中是字符串，请求体中按数值传递。

## 1. 消息引用

- SDK Go：`CreateAdvancedQuoteMessage(operationID string, text string, message, messageEntityList string) string` 生成引用消息，再调用 `SendMessage(callback, operationID, message, recvID, groupID, offlinePushInfo, isOnlineOnly)`。
- 引用消息的 `content` 由 SDK 生成，客户端不要手拼；发送后与普通消息共用 `im.message.new` / `im.message.send_success` 事件。

## 2. Reaction 添加 / 删除 / 查询

```bash
# 添加
curl -X POST 'https://api.aim.alsoapp.com/msg/reaction/add' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"messageID":"srv_msg_xxx","conversationID":"si_<a>$<b>","emoji":"👍"}'

# 删除
curl -X POST 'https://api.aim.alsoapp.com/msg/reaction/remove' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"messageID":"srv_msg_xxx","conversationID":"si_<a>$<b>","emoji":"👍"}'

# 查询
curl -X POST 'https://api.aim.alsoapp.com/msg/reaction/list' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"conversationID":"si_<a>$<b>","messageIDs":["srv_msg_xxx"]}'
```

- SDK Core：Reaction 未列入 165 个 golden 公开方法，而是统一协议方法 `im.addReaction` / `im.removeReaction` / `im.reactionList`（经统一 `Invoke` 调用，见 [统一方法表](/sdk/unified-api)）。
- Android `client.im.addReaction(conversationID, messageID, emoji)` / `removeReaction(...)` / `listReactions(conversationID, messageIDs)`；iOS `client.im.addReaction(conversationID:messageID:emoji:)` 等同名方法；Web `IMAPI` 以实际导出为准。
- 事件：Reaction 变更经消息/Reaction 相关事件同步到其他端与群成员；客户端应以服务端返回的聚合结果为准，不本地累加。

## 3. 撤回与已读

```bash
# 撤回（按会话 + seq）
curl -X POST 'https://api.aim.alsoapp.com/msg/revoke_msg' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"conversationID":"si_<a>$<b>","seq":12,"userID":"u_a"}'

# 标记会话已读
curl -X POST 'https://api.aim.alsoapp.com/msg/mark_conversation_as_read' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"conversationID":"si_<a>$<b>","userID":"u_b","hasReadSeq":12}'
```

- SDK Go：`RevokeMessage(callback, operationID, conversationID, clientMsgID)`；`MarkConversationMessageAsRead(callback, operationID, conversationID)`。
- 统一事件表（100 个）未单列 `im.message.revoked` / `im.message.read_receipt`；撤回与已读通过 SDK 消息监听回调及 `im.conversation.changed` / `im.conversation.unread_changed` 等事件同步，撤回后 UI 替换为“消息已撤回”。

## 4. 阅后即焚

1. 设置会话策略：`POST /msg/ephemeral/set_policy`

```bash
curl -X POST 'https://api.aim.alsoapp.com/msg/ephemeral/set_policy' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"conversation_id":"si_<a>$<b>","mode":"after_read","duration_seconds":30}'
```

SDK Go：`SetEphemeralPolicy(callback Base, operationID, conversationID, mode string, durationSeconds int32)`；读取策略 `GetEphemeralPolicy(callback Base, operationID, conversationID string)`。

2. 发送阅后即焚消息：SDK `SendEphemeralMessage(callback SendMsgCallBack, operationID, message, recvID, groupID, offlinePushInfo string, isOnlineOnly bool, mode string, durationSeconds int32)`；对应 REST 发送仍走 `/msg/send_msg`，消息体按阅后即焚协议封装（以 SDK 生成的 message JSON 为准）。
3. 接收端打开：`POST /msg/ephemeral/open_view_once`，Body `{"conversation_id":"si_<a>$<b>","message_id":"<消息ID>"}`；SDK `OpenViewOnce(callback Base, operationID, conversationID, messageID string)`。
4. 上报已读/销毁：SDK `ReportEphemeralRead(callback Base, operationID, conversationID, messageIDsJSON string)`（对应 `/msg/ephemeral/read`）；状态查询 `POST /msg/ephemeral/get_status`、`POST /msg/ephemeral/view_once_status`。
5. 事件：SDK 通过 `SetEphemeralListener(listener OnEphemeralListener)` 回调投递阅后即焚生命周期（统一 100 事件表未列出 `im.ephemeral.*`）；客户端本地删除缓存/消息并不可再展示。

## 5. 注意事项

- 撤回/Reaction/已读均要校验权限与消息归属；服务端返回错误码时不要做乐观本地成功。
- 阅后即焚需同步清理本地 SQLite、媒体磁盘缓存与内存状态，断线重连后以服务端状态为准。
- 接口字段与错误码以 [消息 Reaction API](/api/rest/message-reaction)、[阅后即焚 API](/api/rest/ephemeral-message)、[消息 API](/api/rest/message) 为准。