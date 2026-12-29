---
title: "Demo：好友聊天"
description: "AIM 搜索用户、发送与处理好友申请、获取好友列表、会话、发送文本消息、接收消息、历史消息与撤回的完整流程"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/bindings/unified/protocol.go"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：好友聊天（CODE_REFERENCE）

流程：搜索用户 → 好友申请 → 对方收到事件并同意 → 获取好友列表 → 获取/创建会话 → 发文本消息 → 对端收事件 → 历史/已读/撤回。

## 1. 搜索用户

- REST：`GET /user/search_by_user_name?user_name=<name>`（按全局唯一用户名搜索）；分页/条件查询用 `POST /user/get_users`；完整参数见 [用户 API](/api/rest/user)。
- SDK Go：`FindUser` 相关公开方法见 [SDK API 参考](/sdk/api-reference)；Android `client.user` / iOS `client.user.findByUserName(_:)` / Web `UserAPI`。

## 2. 发送好友申请

```bash
curl -X POST 'https://api.aim.alsoapp.com/friend/add_friend' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"fromUserID":"u_a","toUserID":"u_b","reqMsg":"你好，我是 A","ex":""}'
```

- SDK Go：`AddFriend(callback Base, operationID, userIDReqMsg string)`（参数是包含 `userID`、`reqMsg` 的 JSON 字符串，详见 golden）。
- 对端事件：`im.friend.application_added`（收到申请）；客户端刷新未处理申请数：`POST /friend/get_self_unhandled_apply_count`。

## 3. 同意好友申请

```bash
curl -X POST 'https://api.aim.alsoapp.com/friend/add_friend_response' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"fromUserID":"u_b","toUserID":"u_a","handleResult":1,"handleMsg":"已同意"}'
```

- SDK Go：`AcceptFriendApplication(callback Base, operationID, userIDHandleMsg string)`。
- 事件：`im.friend.added`（双方通讯录更新）、`im.friend.application_accepted / im.friend.application_rejected`；通讯录 UI 必须由 SDK 事件驱动刷新。

## 4. 获取好友列表

```bash
curl -X POST 'https://api.aim.alsoapp.com/friend/get_friend_list' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"userID":"u_a","pagination":{"pageNumber":1,"showNumber":100}}'
```

- SDK Go：`GetFriendList(callback Base, operationID string, filterBlack bool)`。
- Android `client.im.friends()`；iOS `client.im.friends()`；Web `client.im.friends()`（以各平台实际导出的 `friends` 返回结构为准）。

## 5. 获取会话并发送文本消息

会话列表：`POST /conversation/get_sorted_conversation_list`（SDK：`GetConversationList` / 平台 `conversations()`）。单聊会话 ID 为 `si_<a>$<b>`，客户端也可本地推导。

```bash
curl -X POST 'https://api.aim.alsoapp.com/msg/send_msg' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "recvID": "u_b",
    "sendID": "u_a",
    "groupID": "",
    "content": {"content":"你好，B"},
    "contentType": 101,
    "clientMsgID": "c_0193a5b2-0001-7000-8000-000000000001",
    "sessionType": 1,
    "isOnlineOnly": false
  }'
```

- SDK Go：`CreateTextMessage(operationID, text string) string` → `SendMessage(callback SendMsgCallBack, operationID, message, recvID, groupID, offlinePushInfo string, isOnlineOnly bool)`。
- Android：`client.im.sendText(recvID, text)`；iOS：`client.im.sendText(recvID:text:)`；Web：`client.im.sendText(recvID, text)`。
- 对端事件：`im.message.new`（带 `clientMsgID`/`serverMsgID`/`seq`）；发送方状态事件 `im.message.send_success` / `im.message.send_failed`。

## 6. 接收、已读、历史与撤回

- 已读：`POST /msg/mark_conversation_as_read`，Body `{ "conversationID":"si_<a>$<b>", "userID":"u_b", "hasReadSeq": 12 }`；SDK：`MarkConversationMessageAsRead` / Android `markConversationRead`。
- 历史：REST `POST /msg/pull_msg_by_seq`；SDK `GetAdvancedHistoryMessageList(callback Base, operationID, getMessageOptions string)`。
- 撤回：`POST /msg/revoke_msg`，Body `{ "conversationID":"si_<a>$<b>", "seq": 12, "userID":"u_a" }`；SDK `RevokeMessage(callback Base, operationID, conversationID, clientMsgID string)`；统一事件表未单列撤回事件，撤回状态由消息更新/会话变更同步，具体监听回调以 SDK 实际导出为准。

## 7. 关联接口

- [好友 API](/api/rest/friend) · [消息 API](/api/rest/message) · [会话 API](/api/rest/conversation) · [事件大全](/api/websocket/events)
- 下一步：[消息增强 Demo](./message-enhancements.md)

## 注意事项

- 单聊 `contentType: 101` 为文本消息（以 SDK 常量/生成文档为准）；`content` 必须为合法 JSON，不能传裸字符串。
- 消息以 `clientMsgID` 幂等去重；重试发送必须复用同一 `clientMsgID`。
- `send_msg` 响应前客户端应展示发送中状态；失败重发成功后撤回只针对服务端确认的消息，避免旧失败记录残留。