---
title: "Demo：群聊"
description: "AIM 创建群组、邀请成员、群资料与成员、发送与接收群消息、@ 成员、成员变化与退出群的完整流程"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; third_party/aim-protocol/constant/constant.go; aim-core-sdk/bindings/unified/protocol.go"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：群聊（CODE_REFERENCE）

## 1. 创建群组

```bash
curl -X POST 'https://api.aim.alsoapp.com/group/create_group' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "ownerUserID": "u_a",
    "memberUserIDs": ["u_a", "u_b"],
    "adminUserIDs": ["u_a"],
    "groupInfo": {"groupName": "AIM 项目群", "notification": "项目协作"},
    "sendMessage": true
  }'
```

- SDK Go：`CreateGroup(callback Base, operationID, groupReqInfo string)`；Android `client.group`（或 `client.im.createGroup`，按平台真实导出）；iOS `client.group` 命名空间。
- 群 ID 形如 `g_<uuid>`，创建后从响应 `groupInfo.groupID` 获取。

## 2. 邀请成员与获取群资料/成员

```bash
curl -X POST 'https://api.aim.alsoapp.com/group/invite_user_to_group' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"groupID":"g_xxx","reason":"一起协作","invitedUserIDs":["u_c"],"sendMessage":true}'

curl -X POST 'https://api.aim.alsoapp.com/group/get_groups_info' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"groupIDs":["g_xxx"]}'

curl -X POST 'https://api.aim.alsoapp.com/group/get_group_member_list' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"groupID":"g_xxx","pagination":{"pageNumber":1,"showNumber":100}}'
```

- SDK Go：`InviteUserToGroup(callback Base, operationID, groupID, reason, userIDList string)`；`GetSpecifiedGroupsInfo` / `GetGroupMemberList`（签名见 [SDK API 参考](/sdk/api-reference)）。
- 成员变化事件：`im.group.member_added`、`im.group.member_deleted`、`im.group.member_info_changed`、`im.group.joined_added`、`im.group.joined_deleted`、`im.group.dismissed`；客户端收到后刷新群资料/成员缓存。

## 3. 发送与接收群消息

群聊复用 `POST /msg/send_msg`，填 `groupID`、`recvID` 为空，`sessionType: 2`：

```bash
curl -X POST 'https://api.aim.alsoapp.com/msg/send_msg' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "recvID": "",
    "sendID": "u_a",
    "groupID": "g_xxx",
    "content": {"content": "大家好，今晚 8 点评审"},
    "contentType": 101,
    "clientMsgID": "c_0193a5b2-0002-7000-8000-000000000002",
    "sessionType": 2,
    "isOnlineOnly": false
  }'
```

接收方通过 `im.message.new` 收到群消息；群会话 ID 以服务端返回的 `conversationID` 为准（不要自行拼接；仅单聊会话 ID 为 `si_<a>$<b>` 确定性复合键）。SDK 发送：`CreateTextMessage` → `SendMessage(cb, opID, msg, "", groupID, offlinePushInfo, false)`。

## 4. @ 群成员（服务端真实内容协议）

服务端 `third_party/aim-protocol/constant/constant.go` 定义 `AtText = 106`；`at_push_test.go` 给出真实消息内容结构：

```json
{
  "text": "@Bob 看一下",
  "atUserList": ["u_b"],
  "mentions": [
    {"type": "user", "userID": "u_b", "displayName": "Bob", "start": 0, "length": 4, "order": 0}
  ]
}
```

`@所有人` 使用 `atUserList: ["AtAllTag"]` 且 `mentions[].type = "all"`；旧格式 `{"text":"hi @bob","atUserList":["bob"]}` 兼容。发送时 `POST /msg/send_msg` 的 `contentType` 设为 `106`，`content` 传上述结构；接收端按 `mentions` 渲染高亮与提醒。

> SDK Core 当前正在补齐结构化 Mention 支持；截至 Commit `9ec1bc94` 的 golden 公开方法未列出独立 `CreateAtMessage`，客户端可直接构造 `content` 后复用 `CreateTextMessage`/`SendMessage` 或自定义消息入口（以实际 SDK 导出为准，标 `NOT_VERIFIED`）。

## 5. 退出群组与解散

```bash
curl -X POST 'https://api.aim.alsoapp.com/group/quit_group' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"groupID":"g_xxx"}'
```

- 群主解散：`POST /group/dismiss_group`，Body `{ "groupID":"g_xxx" }`；SDK `DismissGroup`。
- 事件：成员收到 `im.group.member_deleted` / `im.group.dismissed`，清理本地群会话与成员缓存。

## 6. 关联接口与文档

- [群组 API](/api/rest/group) · [消息 API](/api/rest/message) · [事件大全](/api/websocket/events)
- 下一步：[消息增强 Demo](./message-enhancements.md)