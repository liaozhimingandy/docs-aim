---
title: "会话 API"
description: "会话模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 会话 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**11**。

会话列表、置顶、免打扰、已读、离线推送与增量同步。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/conversation/get_sorted_conversation_list` | get_sorted_conversation_list（GetSortedConversationList） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-sorted-conversation-list) |
| POST | `/conversation/get_all_conversations` | get_all_conversations（GetAllConversations） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-all-conversations) |
| POST | `/conversation/get_conversation` | get_conversation（GetConversation） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-conversation) |
| POST | `/conversation/get_conversations` | get_conversations（GetConversations） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-conversations) |
| POST | `/conversation/set_conversations` | set_conversations（SetConversations） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-set-conversations) |
| POST | `/conversation/get_conversation_offline_push_user_ids` | get_conversation_offline_push_user_ids（GetConversationOfflinePushUserIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-conversation-offline-push-user-ids) |
| POST | `/conversation/get_full_conversation_ids` | get_full_conversation_ids（GetFullOwnerConversationIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-full-conversation-ids) |
| POST | `/conversation/get_incremental_conversations` | get_incremental_conversations（GetIncrementalConversation） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-incremental-conversations) |
| POST | `/conversation/get_owner_conversation` | get_owner_conversation（GetOwnerConversation） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-owner-conversation) |
| POST | `/conversation/get_not_notify_conversation_ids` | get_not_notify_conversation_ids（GetNotNotifyConversationIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-not-notify-conversation-ids) |
| POST | `/conversation/get_pinned_conversation_ids` | get_pinned_conversation_ids（GetPinnedConversationIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-conversation-get-pinned-conversation-ids) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-conversation-get-sorted-conversation-list"></a>

### POST `/conversation/get_sorted_conversation_list` — get_sorted_conversation_list（GetSortedConversationList）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_sorted_conversation_list（GetSortedConversationList） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_sorted_conversation_list` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetSortedConversationList`，完成「get_sorted_conversation_list（GetSortedConversationList）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetSortedConversationListReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_sorted_conversation_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "conversationIDs": [],
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetSortedConversationListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationTotal` | number | 未标注 | json:conversationTotal；Go: `int64` |
| `unreadTotal` | number | 未标注 | json:unreadTotal；Go: `int64` |
| `conversationElems` | object[] | 未标注 | json:conversationElems；Go: `[]*ConversationElem` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "conversationTotal": 0,
    "unreadTotal": 0,
    "conversationElems": []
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
  'https://api.aim.alsoapp.com/conversation/get_sorted_conversation_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "conversationIDs": [],
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:456`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetSortedConversationList`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-all-conversations"></a>

### POST `/conversation/get_all_conversations` — get_all_conversations（GetAllConversations）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_all_conversations（GetAllConversations） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_all_conversations` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetAllConversations`，完成「get_all_conversations（GetAllConversations）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetAllConversationsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_all_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetAllConversationsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversations` | object[] | 未标注 | json:conversations；Go: `[]*Conversation` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "conversations": []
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
  'https://api.aim.alsoapp.com/conversation/get_all_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": ""
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:457`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetAllConversations`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-conversation"></a>

### POST `/conversation/get_conversation` — get_conversation（GetConversation）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_conversation（GetConversation） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_conversation` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetConversation`，完成「get_conversation（GetConversation）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetConversationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_conversation' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "ownerUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetConversationResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation` | object | 未标注 | json:conversation；Go: `*Conversation` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "conversation": {
      "ownerUserID": "",
      "conversationID": "",
      "recvMsgOpt": 0,
      "conversationType": 0,
      "userID": "",
      "groupID": "",
      "isPinned": false,
      "attachedInfo": "",
      "isPrivateChat": false,
      "groupAtType": 0,
      "ex": "",
      "burnDuration": 0,
      "minSeq": 0,
      "maxSeq": 0,
      "msgDestructTime": 0,
      "latestMsgDestructTime": 0,
      "isMsgDestruct": false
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
  'https://api.aim.alsoapp.com/conversation/get_conversation' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "ownerUserID": ""
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:458`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetConversation`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-conversations"></a>

### POST `/conversation/get_conversations` — get_conversations（GetConversations）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_conversations（GetConversations） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_conversations` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetConversations`，完成「get_conversations（GetConversations）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetConversationsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "conversationIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetConversationsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversations` | object[] | 未标注 | json:conversations；Go: `[]*Conversation` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "conversations": []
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
  'https://api.aim.alsoapp.com/conversation/get_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "conversationIDs": []
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:459`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetConversations`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-set-conversations"></a>

### POST `/conversation/set_conversations` — set_conversations（SetConversations）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_conversations（SetConversations） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/set_conversations` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.SetConversations`，完成「set_conversations（SetConversations）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SetConversationsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |
| `conversation` | object | 未标注 | json:conversation；Go: `*ConversationReq` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/set_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": [],
  "conversation": {
    "conversationID": "",
    "conversationType": 0,
    "userID": "",
    "groupID": "",
    "recvMsgOpt": {
      "value": 0
    },
    "isPinned": {
      "value": false
    },
    "attachedInfo": {
      "value": ""
    },
    "isPrivateChat": {
      "value": false
    },
    "ex": {
      "value": ""
    },
    "burnDuration": {
      "value": 0
    },
    "minSeq": {
      "value": 0
    },
    "maxSeq": {
      "value": 0
    },
    "groupAtType": {
      "value": 0
    },
    "msgDestructTime": {
      "value": 0
    },
    "isMsgDestruct": {
      "value": false
    }
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SetConversationsResp`。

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
  'https://api.aim.alsoapp.com/conversation/set_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": [],
  "conversation": {
    "conversationID": "",
    "conversationType": 0,
    "userID": "",
    "groupID": "",
    "recvMsgOpt": {
      "value": 0
    },
    "isPinned": {
      "value": false
    },
    "attachedInfo": {
      "value": ""
    },
    "isPrivateChat": {
      "value": false
    },
    "ex": {
      "value": ""
    },
    "burnDuration": {
      "value": 0
    },
    "minSeq": {
      "value": 0
    },
    "maxSeq": {
      "value": 0
    },
    "groupAtType": {
      "value": 0
    },
    "msgDestructTime": {
      "value": 0
    },
    "isMsgDestruct": {
      "value": false
    }
  }
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:460`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.SetConversations`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-conversation-offline-push-user-ids"></a>

### POST `/conversation/get_conversation_offline_push_user_ids` — get_conversation_offline_push_user_ids（GetConversationOfflinePushUserIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_conversation_offline_push_user_ids（GetConversationOfflinePushUserIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_conversation_offline_push_user_ids` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetConversationOfflinePushUserIDs`，完成「get_conversation_offline_push_user_ids（GetConversationOfflinePushUserIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetConversationOfflinePushUserIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_conversation_offline_push_user_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetConversationOfflinePushUserIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "userIDs": []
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
  'https://api.aim.alsoapp.com/conversation/get_conversation_offline_push_user_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "userIDs": []
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:461`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetConversationOfflinePushUserIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-full-conversation-ids"></a>

### POST `/conversation/get_full_conversation_ids` — get_full_conversation_ids（GetFullOwnerConversationIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_full_conversation_ids（GetFullOwnerConversationIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_full_conversation_ids` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetFullOwnerConversationIDs`，完成「get_full_conversation_ids（GetFullOwnerConversationIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetFullOwnerConversationIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `idHash` | number | 未标注 | json:idHash；Go: `uint64` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_full_conversation_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetFullOwnerConversationIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `equal` | boolean | 未标注 | json:equal；Go: `bool` |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "version": 0,
    "versionID": "",
    "equal": false,
    "conversationIDs": []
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
  'https://api.aim.alsoapp.com/conversation/get_full_conversation_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "userID": ""
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:462`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetFullOwnerConversationIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-incremental-conversations"></a>

### POST `/conversation/get_incremental_conversations` — get_incremental_conversations（GetIncrementalConversation）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incremental_conversations（GetIncrementalConversation） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_incremental_conversations` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetIncrementalConversation`，完成「get_incremental_conversations（GetIncrementalConversation）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetIncrementalConversationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `version` | number | 未标注 | json:version；Go: `uint64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_incremental_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "versionID": "",
  "version": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetIncrementalConversationResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `full` | boolean | 未标注 | json:full；Go: `bool` |
| `delete` | string[] | 未标注 | json:delete；Go: `[]string` |
| `insert` | object[] | 未标注 | json:insert；Go: `[]*Conversation` |
| `update` | object[] | 未标注 | json:update；Go: `[]*Conversation` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "version": 0,
    "versionID": "",
    "full": false,
    "delete": [],
    "insert": [],
    "update": []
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
  'https://api.aim.alsoapp.com/conversation/get_incremental_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "versionID": "",
  "version": 0
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:463`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetIncrementalConversation`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-owner-conversation"></a>

### POST `/conversation/get_owner_conversation` — get_owner_conversation（GetOwnerConversation）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_owner_conversation（GetOwnerConversation） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_owner_conversation` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetOwnerConversation`，完成「get_owner_conversation（GetOwnerConversation）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetOwnerConversationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_owner_conversation' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetOwnerConversationResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `conversations` | object[] | 未标注 | json:conversations；Go: `[]*Conversation` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "conversations": []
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
  'https://api.aim.alsoapp.com/conversation/get_owner_conversation' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:464`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetOwnerConversation`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-not-notify-conversation-ids"></a>

### POST `/conversation/get_not_notify_conversation_ids` — get_not_notify_conversation_ids（GetNotNotifyConversationIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_not_notify_conversation_ids（GetNotNotifyConversationIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_not_notify_conversation_ids` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetNotNotifyConversationIDs`，完成「get_not_notify_conversation_ids（GetNotNotifyConversationIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetNotNotifyConversationIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_not_notify_conversation_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetNotNotifyConversationIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "conversationIDs": []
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
  'https://api.aim.alsoapp.com/conversation/get_not_notify_conversation_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:465`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetNotNotifyConversationIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-conversation-get-pinned-conversation-ids"></a>

### POST `/conversation/get_pinned_conversation_ids` — get_pinned_conversation_ids（GetPinnedConversationIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_pinned_conversation_ids（GetPinnedConversationIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/conversation/get_pinned_conversation_ids` |
| 业务模块 | 会话 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `conversation.GetPinnedConversationIDs`，完成「get_pinned_conversation_ids（GetPinnedConversationIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetPinnedConversationIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/conversation/get_pinned_conversation_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetPinnedConversationIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationIDs` | string[] | 未标注 | json:conversationIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "conversationIDs": []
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
  'https://api.aim.alsoapp.com/conversation/get_pinned_conversation_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。

**实现位置**

- Router：`internal/api/router.go:466`
- gRPC：`third_party/aim-protocol/conversation`（`conversation.GetPinnedConversationIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

