---
title: "消息 API"
description: "消息模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 消息 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**18**。

消息发送、撤回、已读、历史/补拉、seq 与批量发送。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/msg/newest_seq` | newest_seq（GetMaxSeq） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-newest-seq) |
| POST | `/msg/search_msg` | search_msg（SearchMessage） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-search-msg) |
| POST | `/msg/send_msg` | 发送单聊/群聊消息 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-send-msg) |
| POST | `/msg/send_business_notification` | send_business_notification | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-send-business-notification) |
| POST | `/msg/pull_msg_by_seq` | pull_msg_by_seq（PullMessageBySeqs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-pull-msg-by-seq) |
| POST | `/msg/revoke_msg` | 撤回消息 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-revoke-msg) |
| POST | `/msg/mark_msgs_as_read` | 批量标记消息已读 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-mark-msgs-as-read) |
| POST | `/msg/mark_conversation_as_read` | 标记会话已读 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-mark-conversation-as-read) |
| POST | `/msg/get_conversations_has_read_and_max_seq` | 获取会话已读与最大 Seq | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-get-conversations-has-read-and-max-seq) |
| POST | `/msg/set_conversation_has_read_seq` | set_conversation_has_read_seq（SetConversationHasReadSeq） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-set-conversation-has-read-seq) |
| POST | `/msg/clear_conversation_msg` | clear_conversation_msg（ClearConversationsMsg） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-clear-conversation-msg) |
| POST | `/msg/user_clear_all_msg` | user_clear_all_msg（UserClearAllMsg） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-user-clear-all-msg) |
| POST | `/msg/delete_msgs` | delete_msgs（DeleteMsgs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-delete-msgs) |
| POST | `/msg/delete_msg_phsical_by_seq` | delete_msg_phsical_by_seq（DeleteMsgPhysicalBySeq） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-delete-msg-phsical-by-seq) |
| POST | `/msg/delete_msg_physical` | delete_msg_physical（DeleteMsgPhysical） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-delete-msg-physical) |
| POST | `/msg/batch_send_msg` | batch_send_msg | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-batch-send-msg) |
| POST | `/msg/check_msg_is_send_success` | check_msg_is_send_success（GetSendMsgStatus） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-check-msg-is-send-success) |
| POST | `/msg/get_server_time` | get_server_time（GetServerTime） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-get-server-time) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-msg-newest-seq"></a>

### POST `/msg/newest_seq` — newest_seq（GetMaxSeq）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | newest_seq（GetMaxSeq） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/newest_seq` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.GetMaxSeq`，完成「newest_seq（GetMaxSeq）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetMaxSeqReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/newest_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetMaxSeqResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `maxSeqs` | object | 未标注 | json:maxSeqs；Go: `map[string]int64` |
| `minSeqs` | object | 未标注 | json:minSeqs；Go: `map[string]int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "maxSeqs": {},
    "minSeqs": {}
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/newest_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:413`
- gRPC：`third_party/aim-protocol/msg`（`msg.GetMaxSeq`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-search-msg"></a>

### POST `/msg/search_msg` — search_msg（SearchMessage）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | search_msg（SearchMessage） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/search_msg` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.SearchMessage`，完成「search_msg（SearchMessage）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SearchMessageReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `sendID` | string | 未标注 | json:sendID；Go: `string` |
| `recvID` | string | 未标注 | json:recvID；Go: `string` |
| `contentType` | number | 未标注 | json:contentType；Go: `int32` |
| `sendTime` | string | 未标注 | json:sendTime；Go: `string` |
| `sessionType` | number | 未标注 | json:sessionType；Go: `int32` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/search_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "sendID": "",
  "recvID": "",
  "contentType": 0,
  "sendTime": "",
  "sessionType": 0,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SearchMessageResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `chatLogs` | object[] | 未标注 | json:chatLogs；Go: `[]*SearchChatLog` |
| `chatLogsNum` | number | 未标注 | json:chatLogsNum；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "chatLogs": [],
    "chatLogsNum": 0
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/search_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "sendID": "",
  "recvID": "",
  "contentType": 0,
  "sendTime": "",
  "sessionType": 0,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:414`
- gRPC：`third_party/aim-protocol/msg`（`msg.SearchMessage`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-send-msg"></a>

### POST `/msg/send_msg` — 发送单聊/群聊消息

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 发送单聊/群聊消息 |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/send_msg` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `im.sendMessage`（或平台封装发送消息方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `m.SendMessage` 处理「发送单聊/群聊消息」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `SendMsgReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `recvID` | string | 未标注 | json:recvID；Go: `string` |
| `sendID` | string | 未标注 | json:sendID；Go: `string` |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `senderNickname` | string | 未标注 | json:senderNickname；Go: `string` |
| `senderFaceURL` | string | 未标注 | json:senderFaceURL；Go: `string` |
| `senderPlatformID` | number | 未标注 | json:senderPlatformID；Go: `int32` |
| `content` | any | 未标注 | json:content；Go: `any` |
| `contentType` | number | 未标注 | json:contentType；Go: `int32` |
| `clientMsgID` | string | 未标注 | json:clientMsgID；Go: `string` |
| `sessionType` | number | 未标注 | json:sessionType；Go: `int32` |
| `isOnlineOnly` | boolean | 未标注 | json:isOnlineOnly；Go: `bool` |
| `notOfflinePush` | boolean | 未标注 | json:notOfflinePush；Go: `bool` |
| `sendTime` | number | 未标注 | json:sendTime；Go: `int64` |
| `offlinePushInfo` | object | 未标注 | json:offlinePushInfo；Go: `*sdkws.OfflinePushInfo` |
| `ex` | string | 未标注 | json:ex；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/send_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "recvID": "",
  "sendID": "",
  "groupID": "",
  "senderNickname": "",
  "senderFaceURL": "",
  "senderPlatformID": 0,
  "content": {},
  "contentType": 0,
  "clientMsgID": "",
  "sessionType": 0,
  "isOnlineOnly": false,
  "notOfflinePush": false,
  "sendTime": 0,
  "offlinePushInfo": {
    "title": "",
    "desc": "",
    "ex": "",
    "iOSPushSound": "",
    "iOSBadgeCount": false,
    "signalInfo": ""
  },
  "ex": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `SendMsgResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `serverMsgID` | string | 未标注 | json:serverMsgID；Go: `string` |
| `clientMsgID` | string | 未标注 | json:clientMsgID；Go: `string` |
| `sendTime` | number | 未标注 | json:sendTime；Go: `int64` |
| `modify` | object | 未标注 | json:modify；Go: `*sdkws.MsgData` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "serverMsgID": "",
    "clientMsgID": "",
    "sendTime": 0,
    "modify": {
      "sendID": "",
      "recvID": "",
      "groupID": "",
      "clientMsgID": "",
      "serverMsgID": "",
      "senderPlatformID": 0,
      "senderNickname": "",
      "senderFaceURL": "",
      "sessionType": 0,
      "msgFrom": 0,
      "contentType": 0,
      "content": "",
      "seq": 0,
      "sendTime": 0,
      "createTime": 0,
      "status": 0,
      "isRead": false,
      "options": {},
      "offlinePushInfo": {
        "title": "",
        "desc": "",
        "ex": "",
        "iOSPushSound": "",
        "iOSBadgeCount": false,
        "signalInfo": ""
      },
      "atUserIDList": [],
      "attachedInfo": "",
      "ex": ""
    }
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/send_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "recvID": "",
  "sendID": "",
  "groupID": "",
  "senderNickname": "",
  "senderFaceURL": "",
  "senderPlatformID": 0,
  "content": {},
  "contentType": 0,
  "clientMsgID": "",
  "sessionType": 0,
  "isOnlineOnly": false,
  "notOfflinePush": false,
  "sendTime": 0,
  "offlinePushInfo": {
    "title": "",
    "desc": "",
    "ex": "",
    "iOSPushSound": "",
    "iOSBadgeCount": false,
    "signalInfo": ""
  },
  "ex": ""
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:415`
- 测试：`internal/api/msg_content_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-send-business-notification"></a>

### POST `/msg/send_business_notification` — send_business_notification

| 字段 | 内容 |
| --- | --- |
| 接口名称 | send_business_notification |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/send_business_notification` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `m.SendBusinessNotification` 处理「send_business_notification」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/send_business_notification' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `SendMsgResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `serverMsgID` | string | 未标注 | json:serverMsgID；Go: `string` |
| `clientMsgID` | string | 未标注 | json:clientMsgID；Go: `string` |
| `sendTime` | number | 未标注 | json:sendTime；Go: `int64` |
| `modify` | object | 未标注 | json:modify；Go: `*sdkws.MsgData` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "serverMsgID": "",
    "clientMsgID": "",
    "sendTime": 0,
    "modify": {
      "sendID": "",
      "recvID": "",
      "groupID": "",
      "clientMsgID": "",
      "serverMsgID": "",
      "senderPlatformID": 0,
      "senderNickname": "",
      "senderFaceURL": "",
      "sessionType": 0,
      "msgFrom": 0,
      "contentType": 0,
      "content": "",
      "seq": 0,
      "sendTime": 0,
      "createTime": 0,
      "status": 0,
      "isRead": false,
      "options": {},
      "offlinePushInfo": {
        "title": "",
        "desc": "",
        "ex": "",
        "iOSPushSound": "",
        "iOSBadgeCount": false,
        "signalInfo": ""
      },
      "atUserIDList": [],
      "attachedInfo": "",
      "ex": ""
    }
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/send_business_notification' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:416`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-pull-msg-by-seq"></a>

### POST `/msg/pull_msg_by_seq` — pull_msg_by_seq（PullMessageBySeqs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | pull_msg_by_seq（PullMessageBySeqs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/pull_msg_by_seq` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.PullMessageBySeqs`，完成「pull_msg_by_seq（PullMessageBySeqs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `PullMessageBySeqsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `seqRanges` | object[] | 未标注 | json:seqRanges；Go: `[]*SeqRange` |
| `order` | object | 未标注 | json:order；Go: `PullOrder` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/pull_msg_by_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "seqRanges": [],
  "order": {}
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `PullMessageBySeqsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `msgs` | object | 未标注 | json:msgs；Go: `map[string]*PullMsgs` |
| `notificationMsgs` | object | 未标注 | json:notificationMsgs；Go: `map[string]*PullMsgs` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "msgs": {},
    "notificationMsgs": {}
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/pull_msg_by_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "seqRanges": [],
  "order": {}
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:417`
- gRPC：`third_party/aim-protocol/msg`（`msg.PullMessageBySeqs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-revoke-msg"></a>

### POST `/msg/revoke_msg` — 撤回消息

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 撤回消息 |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/revoke_msg` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `im.revokeMessage` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.RevokeMsg`，完成「撤回消息」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `RevokeMsgReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `seq` | number | 未标注 | json:seq；Go: `int64` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/revoke_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seq": 0,
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `RevokeMsgResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/revoke_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seq": 0,
  "userID": ""
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:418`
- gRPC：`third_party/aim-protocol/msg`（`msg.RevokeMsg`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-mark-msgs-as-read"></a>

### POST `/msg/mark_msgs_as_read` — 批量标记消息已读

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 批量标记消息已读 |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/mark_msgs_as_read` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.MarkMsgsAsRead`，完成「批量标记消息已读」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `MarkMsgsAsReadReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `seqs` | number[] | 未标注 | json:seqs；Go: `[]int64` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/mark_msgs_as_read' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seqs": [],
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `MarkMsgsAsReadResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/mark_msgs_as_read' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seqs": [],
  "userID": ""
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:419`
- gRPC：`third_party/aim-protocol/msg`（`msg.MarkMsgsAsRead`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-mark-conversation-as-read"></a>

### POST `/msg/mark_conversation_as_read` — 标记会话已读

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 标记会话已读 |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/mark_conversation_as_read` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `im.markConversationRead` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.MarkConversationAsRead`，完成「标记会话已读」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `MarkConversationAsReadReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `hasReadSeq` | number | 未标注 | json:hasReadSeq；Go: `int64` |
| `seqs` | number[] | 未标注 | json:seqs；Go: `[]int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/mark_conversation_as_read' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "userID": "",
  "hasReadSeq": 0,
  "seqs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `MarkConversationAsReadResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/mark_conversation_as_read' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "userID": "",
  "hasReadSeq": 0,
  "seqs": []
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:420`
- gRPC：`third_party/aim-protocol/msg`（`msg.MarkConversationAsRead`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-get-conversations-has-read-and-max-seq"></a>

### POST `/msg/get_conversations_has_read_and_max_seq` — 获取会话已读与最大 Seq

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取会话已读与最大 Seq |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/get_conversations_has_read_and_max_seq` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.GetConversationsHasReadAndMaxSeq`，完成「获取会话已读与最大 Seq」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetConversationsHasReadAndMaxSeqReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |
| `returnPinned` | boolean | 未标注 | json:returnPinned；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/get_conversations_has_read_and_max_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "conversationIDs": [],
  "returnPinned": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetConversationsHasReadAndMaxSeqResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `seqs` | object | 未标注 | json:seqs；Go: `map[string]*Seqs` |
| `pinnedConversationIDs` | string[] | 未标注 | json:pinnedConversationIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "seqs": {},
    "pinnedConversationIDs": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/get_conversations_has_read_and_max_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "conversationIDs": [],
  "returnPinned": false
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:421`
- gRPC：`third_party/aim-protocol/msg`（`msg.GetConversationsHasReadAndMaxSeq`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-set-conversation-has-read-seq"></a>

### POST `/msg/set_conversation_has_read_seq` — set_conversation_has_read_seq（SetConversationHasReadSeq）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_conversation_has_read_seq（SetConversationHasReadSeq） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/set_conversation_has_read_seq` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.SetConversationHasReadSeq`，完成「set_conversation_has_read_seq（SetConversationHasReadSeq）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SetConversationHasReadSeqReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `hasReadSeq` | number | 未标注 | json:hasReadSeq；Go: `int64` |
| `noNotification` | boolean | 未标注 | json:noNotification；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/set_conversation_has_read_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "userID": "",
  "hasReadSeq": 0,
  "noNotification": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SetConversationHasReadSeqResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/set_conversation_has_read_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "userID": "",
  "hasReadSeq": 0,
  "noNotification": false
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:422`
- gRPC：`third_party/aim-protocol/msg`（`msg.SetConversationHasReadSeq`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-clear-conversation-msg"></a>

### POST `/msg/clear_conversation_msg` — clear_conversation_msg（ClearConversationsMsg）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | clear_conversation_msg（ClearConversationsMsg） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/clear_conversation_msg` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.ClearConversationsMsg`，完成「clear_conversation_msg（ClearConversationsMsg）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `ClearConversationsMsgReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `deleteSyncOpt` | object | 未标注 | json:deleteSyncOpt；Go: `*DeleteSyncOpt` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/clear_conversation_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationIDs": [],
  "userID": "",
  "deleteSyncOpt": {
    "IsSyncSelf": false,
    "IsSyncOther": false
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `ClearConversationsMsgResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/clear_conversation_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationIDs": [],
  "userID": "",
  "deleteSyncOpt": {
    "IsSyncSelf": false,
    "IsSyncOther": false
  }
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:424`
- gRPC：`third_party/aim-protocol/msg`（`msg.ClearConversationsMsg`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-user-clear-all-msg"></a>

### POST `/msg/user_clear_all_msg` — user_clear_all_msg（UserClearAllMsg）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | user_clear_all_msg（UserClearAllMsg） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/user_clear_all_msg` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.UserClearAllMsg`，完成「user_clear_all_msg（UserClearAllMsg）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `UserClearAllMsgReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `deleteSyncOpt` | object | 未标注 | json:deleteSyncOpt；Go: `*DeleteSyncOpt` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/user_clear_all_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "deleteSyncOpt": {
    "IsSyncSelf": false,
    "IsSyncOther": false
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `UserClearAllMsgResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/user_clear_all_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "deleteSyncOpt": {
    "IsSyncSelf": false,
    "IsSyncOther": false
  }
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:425`
- gRPC：`third_party/aim-protocol/msg`（`msg.UserClearAllMsg`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-delete-msgs"></a>

### POST `/msg/delete_msgs` — delete_msgs（DeleteMsgs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | delete_msgs（DeleteMsgs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/delete_msgs` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.DeleteMsgs`，完成「delete_msgs（DeleteMsgs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `DeleteMsgsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `seqs` | number[] | 未标注 | json:seqs；Go: `[]int64` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `deleteSyncOpt` | object | 未标注 | json:deleteSyncOpt；Go: `*DeleteSyncOpt` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/delete_msgs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seqs": [],
  "userID": "",
  "deleteSyncOpt": {
    "IsSyncSelf": false,
    "IsSyncOther": false
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `DeleteMsgsResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/delete_msgs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seqs": [],
  "userID": "",
  "deleteSyncOpt": {
    "IsSyncSelf": false,
    "IsSyncOther": false
  }
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:426`
- gRPC：`third_party/aim-protocol/msg`（`msg.DeleteMsgs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-delete-msg-phsical-by-seq"></a>

### POST `/msg/delete_msg_phsical_by_seq` — delete_msg_phsical_by_seq（DeleteMsgPhysicalBySeq）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | delete_msg_phsical_by_seq（DeleteMsgPhysicalBySeq） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/delete_msg_phsical_by_seq` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.DeleteMsgPhysicalBySeq`，完成「delete_msg_phsical_by_seq（DeleteMsgPhysicalBySeq）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `DeleteMsgPhysicalBySeqReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `seqs` | number[] | 未标注 | json:seqs；Go: `[]int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/delete_msg_phsical_by_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seqs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `DeleteMsgPhysicalBySeqResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/delete_msg_phsical_by_seq' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "seqs": []
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:427`
- gRPC：`third_party/aim-protocol/msg`（`msg.DeleteMsgPhysicalBySeq`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-delete-msg-physical"></a>

### POST `/msg/delete_msg_physical` — delete_msg_physical（DeleteMsgPhysical）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | delete_msg_physical（DeleteMsgPhysical） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/delete_msg_physical` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.DeleteMsgPhysical`，完成「delete_msg_physical（DeleteMsgPhysical）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `DeleteMsgPhysicalReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |
| `timestamp` | number | 未标注 | json:timestamp；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/delete_msg_physical' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationIDs": [],
  "timestamp": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `DeleteMsgPhysicalResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/delete_msg_physical' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationIDs": [],
  "timestamp": 0
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:428`
- gRPC：`third_party/aim-protocol/msg`（`msg.DeleteMsgPhysical`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-batch-send-msg"></a>

### POST `/msg/batch_send_msg` — batch_send_msg

| 字段 | 内容 |
| --- | --- |
| 接口名称 | batch_send_msg |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/batch_send_msg` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `m.BatchSendMsg` 处理「batch_send_msg」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `BatchSendMsgReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `sendID` | string | 未标注 | json:sendID；Go: `string` |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `senderNickname` | string | 未标注 | json:senderNickname；Go: `string` |
| `senderFaceURL` | string | 未标注 | json:senderFaceURL；Go: `string` |
| `senderPlatformID` | number | 未标注 | json:senderPlatformID；Go: `int32` |
| `content` | any | 未标注 | json:content；Go: `any` |
| `contentType` | number | 未标注 | json:contentType；Go: `int32` |
| `clientMsgID` | string | 未标注 | json:clientMsgID；Go: `string` |
| `sessionType` | number | 未标注 | json:sessionType；Go: `int32` |
| `isOnlineOnly` | boolean | 未标注 | json:isOnlineOnly；Go: `bool` |
| `notOfflinePush` | boolean | 未标注 | json:notOfflinePush；Go: `bool` |
| `sendTime` | number | 未标注 | json:sendTime；Go: `int64` |
| `offlinePushInfo` | object | 未标注 | json:offlinePushInfo；Go: `*sdkws.OfflinePushInfo` |
| `ex` | string | 未标注 | json:ex；Go: `string` |
| `isSendAll` | boolean | 未标注 | json:isSendAll；Go: `bool` |
| `recvIDs` | string[] | 未标注 | json:recvIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/batch_send_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "sendID": "",
  "groupID": "",
  "senderNickname": "",
  "senderFaceURL": "",
  "senderPlatformID": 0,
  "content": {},
  "contentType": 0,
  "clientMsgID": "",
  "sessionType": 0,
  "isOnlineOnly": false,
  "notOfflinePush": false,
  "sendTime": 0,
  "offlinePushInfo": {
    "title": "",
    "desc": "",
    "ex": "",
    "iOSPushSound": "",
    "iOSBadgeCount": false,
    "signalInfo": ""
  },
  "ex": "",
  "isSendAll": false,
  "recvIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `BatchSendMsgResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `results` | object[] | 未标注 | json:results；Go: `[]*SingleReturnResult` |
| `failedUserIDs` | string[] | 未标注 | json:failedUserIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "results": [],
    "failedUserIDs": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/batch_send_msg' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "sendID": "",
  "groupID": "",
  "senderNickname": "",
  "senderFaceURL": "",
  "senderPlatformID": 0,
  "content": {},
  "contentType": 0,
  "clientMsgID": "",
  "sessionType": 0,
  "isOnlineOnly": false,
  "notOfflinePush": false,
  "sendTime": 0,
  "offlinePushInfo": {
    "title": "",
    "desc": "",
    "ex": "",
    "iOSPushSound": "",
    "iOSBadgeCount": false,
    "signalInfo": ""
  },
  "ex": "",
  "isSendAll": false,
  "recvIDs": []
}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:430`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-check-msg-is-send-success"></a>

### POST `/msg/check_msg_is_send_success` — check_msg_is_send_success（GetSendMsgStatus）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | check_msg_is_send_success（GetSendMsgStatus） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/check_msg_is_send_success` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.GetSendMsgStatus`，完成「check_msg_is_send_success（GetSendMsgStatus）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetSendMsgStatusReq`。

无请求体字段（或请求体为空）。
**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/check_msg_is_send_success' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetSendMsgStatusResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | number | 未标注 | json:status；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": 0
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/check_msg_is_send_success' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:431`
- gRPC：`third_party/aim-protocol/msg`（`msg.GetSendMsgStatus`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-get-server-time"></a>

### POST `/msg/get_server_time` — get_server_time（GetServerTime）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_server_time（GetServerTime） |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/get_server_time` |
| 业务模块 | 消息 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.GetServerTime`，完成「get_server_time（GetServerTime）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetServerTimeReq`。

无请求体字段（或请求体为空）。
**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/get_server_time' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetServerTimeResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `serverTime` | number | 未标注 | json:serverTime；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "serverTime": 0
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/get_server_time' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。

**实现位置**

- Router：`internal/api/router.go:432`
- gRPC：`third_party/aim-protocol/msg`（`msg.GetServerTime`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

