---
title: "好友与黑名单 API"
description: "好友与黑名单模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 好友与黑名单 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**22**。

好友搜索/申请/同意/拒绝/删除/备注/增量同步，以及黑名单管理。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/friend/delete_friend` | 删除好友 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-delete-friend) |
| POST | `/friend/get_friend_apply_list` | 获取收到的好友申请列表 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-friend-apply-list) |
| POST | `/friend/get_designated_friend_apply` | get_designated_friend_apply（GetDesignatedFriendsApply） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-designated-friend-apply) |
| POST | `/friend/get_self_friend_apply_list` | get_self_friend_apply_list（GetPaginationFriendsApplyFrom） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-self-friend-apply-list) |
| POST | `/friend/get_friend_list` | 获取好友列表 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-friend-list) |
| POST | `/friend/get_designated_friends` | get_designated_friends（GetDesignatedFriends） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-designated-friends) |
| POST | `/friend/add_friend` | 发送好友申请 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-add-friend) |
| POST | `/friend/add_friend_response` | 处理好友申请 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-add-friend-response) |
| POST | `/friend/set_friend_remark` | 设置好友备注 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-set-friend-remark) |
| POST | `/friend/add_black` | 拉黑用户 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-add-black) |
| POST | `/friend/get_black_list` | 获取黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-black-list) |
| POST | `/friend/get_specified_blacks` | get_specified_blacks（GetSpecifiedBlacks） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-specified-blacks) |
| POST | `/friend/remove_black` | 解除拉黑 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-remove-black) |
| POST | `/friend/get_incremental_blacks` | get_incremental_blacks（GetIncrementalBlacks） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-incremental-blacks) |
| POST | `/friend/import_friend` | import_friend（ImportFriends） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-import-friend) |
| POST | `/friend/is_friend` | is_friend（IsFriend） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-is-friend) |
| POST | `/friend/get_friend_id` | get_friend_id（GetFriendIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-friend-id) |
| POST | `/friend/get_specified_friends_info` | get_specified_friends_info（GetSpecifiedFriendsInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-specified-friends-info) |
| POST | `/friend/update_friends` | update_friends（UpdateFriends） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-update-friends) |
| POST | `/friend/get_incremental_friends` | get_incremental_friends（GetIncrementalFriends） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-incremental-friends) |
| POST | `/friend/get_full_friend_user_ids` | get_full_friend_user_ids（GetFullFriendUserIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-full-friend-user-ids) |
| POST | `/friend/get_self_unhandled_apply_count` | get_self_unhandled_apply_count（GetSelfUnhandledApplyCount） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-friend-get-self-unhandled-apply-count) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-friend-delete-friend"></a>

### POST `/friend/delete_friend` — 删除好友

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 删除好友 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/delete_friend` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.DeleteFriend`，完成「删除好友」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `deleteFriendReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `friendUserID` | string | 未标注 | json:friendUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/delete_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `deleteFriendResp`。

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
  'https://api.aim.alsoapp.com/friend/delete_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserID": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:161`
- gRPC：`third_party/aim-protocol/relation`（`friend.DeleteFriend`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-friend-apply-list"></a>

### POST `/friend/get_friend_apply_list` — 获取收到的好友申请列表

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取收到的好友申请列表 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_friend_apply_list` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetPaginationFriendsApplyTo`，完成「获取收到的好友申请列表」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getPaginationFriendsApplyToReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `handleResults` | number[] | 未标注 | json:handleResults；Go: `[]int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_friend_apply_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "handleResults": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getPaginationFriendsApplyToResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `FriendRequests` | object[] | 未标注 | json:FriendRequests；Go: `[]*sdkws.FriendRequest` |
| `total` | number | 未标注 | json:total；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "FriendRequests": [],
    "total": 0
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
  'https://api.aim.alsoapp.com/friend/get_friend_apply_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "handleResults": []
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:162`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetPaginationFriendsApplyTo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-designated-friend-apply"></a>

### POST `/friend/get_designated_friend_apply` — get_designated_friend_apply（GetDesignatedFriendsApply）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_designated_friend_apply（GetDesignatedFriendsApply） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_designated_friend_apply` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetDesignatedFriendsApply`，完成「get_designated_friend_apply（GetDesignatedFriendsApply）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getDesignatedFriendsApplyReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |
| `toUserID` | string | 未标注 | json:toUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_designated_friend_apply' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getDesignatedFriendsApplyResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `friendRequests` | object[] | 未标注 | json:friendRequests；Go: `[]*sdkws.FriendRequest` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "friendRequests": []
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
  'https://api.aim.alsoapp.com/friend/get_designated_friend_apply' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:163`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetDesignatedFriendsApply`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-self-friend-apply-list"></a>

### POST `/friend/get_self_friend_apply_list` — get_self_friend_apply_list（GetPaginationFriendsApplyFrom）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_self_friend_apply_list（GetPaginationFriendsApplyFrom） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_self_friend_apply_list` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetPaginationFriendsApplyFrom`，完成「get_self_friend_apply_list（GetPaginationFriendsApplyFrom）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getPaginationFriendsApplyFromReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `handleResults` | number[] | 未标注 | json:handleResults；Go: `[]int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_self_friend_apply_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "handleResults": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getPaginationFriendsApplyFromResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `friendRequests` | object[] | 未标注 | json:friendRequests；Go: `[]*sdkws.FriendRequest` |
| `total` | number | 未标注 | json:total；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "friendRequests": [],
    "total": 0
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
  'https://api.aim.alsoapp.com/friend/get_self_friend_apply_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "handleResults": []
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:164`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetPaginationFriendsApplyFrom`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-friend-list"></a>

### POST `/friend/get_friend_list` — 获取好友列表

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取好友列表 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_friend_list` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `im.getFriendList` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetPaginationFriends`，完成「获取好友列表」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getPaginationFriendsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_friend_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getPaginationFriendsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `friendsInfo` | object[] | 未标注 | json:friendsInfo；Go: `[]*sdkws.FriendInfo` |
| `total` | number | 未标注 | json:total；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "friendsInfo": [],
    "total": 0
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
  'https://api.aim.alsoapp.com/friend/get_friend_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "userID": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:165`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetPaginationFriends`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-designated-friends"></a>

### POST `/friend/get_designated_friends` — get_designated_friends（GetDesignatedFriends）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_designated_friends（GetDesignatedFriends） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_designated_friends` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetDesignatedFriends`，完成「get_designated_friends（GetDesignatedFriends）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getDesignatedFriendsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `friendUserIDs` | string[] | 未标注 | json:friendUserIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_designated_friends' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getDesignatedFriendsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `friendsInfo` | object[] | 未标注 | json:friendsInfo；Go: `[]*sdkws.FriendInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "friendsInfo": []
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
  'https://api.aim.alsoapp.com/friend/get_designated_friends' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserIDs": []
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:166`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetDesignatedFriends`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-add-friend"></a>

### POST `/friend/add_friend` — 发送好友申请

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 发送好友申请 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/add_friend` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `im.addFriend` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.ApplyToAddFriend`，完成「发送好友申请」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `applyToAddFriendReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |
| `toUserID` | string | 未标注 | json:toUserID；Go: `string` |
| `reqMsg` | string | 未标注 | json:reqMsg；Go: `string` |
| `ex` | string | 未标注 | json:ex；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/add_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": "",
  "reqMsg": "",
  "ex": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `applyToAddFriendResp`。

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
  'https://api.aim.alsoapp.com/friend/add_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": "",
  "reqMsg": "",
  "ex": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:167`
- gRPC：`third_party/aim-protocol/relation`（`friend.ApplyToAddFriend`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-add-friend-response"></a>

### POST `/friend/add_friend_response` — 处理好友申请

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 处理好友申请 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/add_friend_response` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.RespondFriendApply`，完成「处理好友申请」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `respondFriendApplyReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |
| `toUserID` | string | 未标注 | json:toUserID；Go: `string` |
| `handleResult` | number | 未标注 | json:handleResult；Go: `int32` |
| `handleMsg` | string | 未标注 | json:handleMsg；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/add_friend_response' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": "",
  "handleResult": 0,
  "handleMsg": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `respondFriendApplyResp`。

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
  'https://api.aim.alsoapp.com/friend/add_friend_response' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": "",
  "handleResult": 0,
  "handleMsg": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:168`
- gRPC：`third_party/aim-protocol/relation`（`friend.RespondFriendApply`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-set-friend-remark"></a>

### POST `/friend/set_friend_remark` — 设置好友备注

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 设置好友备注 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/set_friend_remark` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.SetFriendRemark`，完成「设置好友备注」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `setFriendRemarkReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `friendUserID` | string | 未标注 | json:friendUserID；Go: `string` |
| `remark` | string | 未标注 | json:remark；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/set_friend_remark' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserID": "",
  "remark": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `setFriendRemarkResp`。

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
  'https://api.aim.alsoapp.com/friend/set_friend_remark' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserID": "",
  "remark": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:169`
- gRPC：`third_party/aim-protocol/relation`（`friend.SetFriendRemark`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-add-black"></a>

### POST `/friend/add_black` — 拉黑用户

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 拉黑用户 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/add_black` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.AddBlack`，完成「拉黑用户」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `addBlackReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `blackUserID` | string | 未标注 | json:blackUserID；Go: `string` |
| `ex` | string | 未标注 | json:ex；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/add_black' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "blackUserID": "",
  "ex": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `addBlackResp`。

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
  'https://api.aim.alsoapp.com/friend/add_black' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "blackUserID": "",
  "ex": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:170`
- gRPC：`third_party/aim-protocol/relation`（`friend.AddBlack`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-black-list"></a>

### POST `/friend/get_black_list` — 获取黑名单

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取黑名单 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_black_list` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetPaginationBlacks`，完成「获取黑名单」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getPaginationBlacksReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_black_list' \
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

数据来源：`a2r/proto`，响应类型 `getPaginationBlacksResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `blacks` | object[] | 未标注 | json:blacks；Go: `[]*sdkws.BlackInfo` |
| `total` | number | 未标注 | json:total；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "blacks": [],
    "total": 0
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
  'https://api.aim.alsoapp.com/friend/get_black_list' \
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

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:171`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetPaginationBlacks`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-specified-blacks"></a>

### POST `/friend/get_specified_blacks` — get_specified_blacks（GetSpecifiedBlacks）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_specified_blacks（GetSpecifiedBlacks） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_specified_blacks` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetSpecifiedBlacks`，完成「get_specified_blacks（GetSpecifiedBlacks）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetSpecifiedBlacksReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `userIDList` | string[] | 未标注 | json:userIDList；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_specified_blacks' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "userIDList": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetSpecifiedBlacksResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `blacks` | object[] | 未标注 | json:blacks；Go: `[]*sdkws.BlackInfo` |
| `total` | number | 未标注 | json:total；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "blacks": [],
    "total": 0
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
  'https://api.aim.alsoapp.com/friend/get_specified_blacks' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "userIDList": []
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:172`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetSpecifiedBlacks`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-remove-black"></a>

### POST `/friend/remove_black` — 解除拉黑

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 解除拉黑 |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/remove_black` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.RemoveBlack`，完成「解除拉黑」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `removeBlackReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `blackUserID` | string | 未标注 | json:blackUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/remove_black' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "blackUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `removeBlackResp`。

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
  'https://api.aim.alsoapp.com/friend/remove_black' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "blackUserID": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:173`
- gRPC：`third_party/aim-protocol/relation`（`friend.RemoveBlack`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-incremental-blacks"></a>

### POST `/friend/get_incremental_blacks` — get_incremental_blacks（GetIncrementalBlacks）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incremental_blacks（GetIncrementalBlacks） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_incremental_blacks` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetIncrementalBlacks`，完成「get_incremental_blacks（GetIncrementalBlacks）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getIncrementalBlacksReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `version` | number | 未标注 | json:version；Go: `uint64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_incremental_blacks' \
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

数据来源：`a2r/proto`，响应类型 `getIncrementalBlacksResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `full` | boolean | 未标注 | json:full；Go: `bool` |
| `delete` | string[] | 未标注 | json:delete；Go: `[]string` |
| `insert` | object[] | 未标注 | json:insert；Go: `[]*sdkws.BlackInfo` |
| `update` | object[] | 未标注 | json:update；Go: `[]*sdkws.BlackInfo` |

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
  'https://api.aim.alsoapp.com/friend/get_incremental_blacks' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "versionID": "",
  "version": 0
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:174`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetIncrementalBlacks`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-import-friend"></a>

### POST `/friend/import_friend` — import_friend（ImportFriends）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | import_friend（ImportFriends） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/import_friend` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.ImportFriends`，完成「import_friend（ImportFriends）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `importFriendReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `friendUserIDs` | string[] | 未标注 | json:friendUserIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/import_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `importFriendResp`。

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
  'https://api.aim.alsoapp.com/friend/import_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserIDs": []
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:175`
- gRPC：`third_party/aim-protocol/relation`（`friend.ImportFriends`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-is-friend"></a>

### POST `/friend/is_friend` — is_friend（IsFriend）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | is_friend（IsFriend） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/is_friend` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.IsFriend`，完成「is_friend（IsFriend）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `isFriendReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID1` | string | 未标注 | json:userID1；Go: `string` |
| `userID2` | string | 未标注 | json:userID2；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/is_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID1": "",
  "userID2": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `isFriendResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `inUser1Friends` | boolean | 未标注 | json:inUser1Friends；Go: `bool` |
| `inUser2Friends` | boolean | 未标注 | json:inUser2Friends；Go: `bool` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "inUser1Friends": false,
    "inUser2Friends": false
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
  'https://api.aim.alsoapp.com/friend/is_friend' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID1": "",
  "userID2": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:176`
- gRPC：`third_party/aim-protocol/relation`（`friend.IsFriend`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-friend-id"></a>

### POST `/friend/get_friend_id` — get_friend_id（GetFriendIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_friend_id（GetFriendIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_friend_id` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetFriendIDs`，完成「get_friend_id（GetFriendIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getFriendIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_friend_id' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getFriendIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `friendIDs` | string[] | 未标注 | json:friendIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "friendIDs": []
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
  'https://api.aim.alsoapp.com/friend/get_friend_id' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:177`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetFriendIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-specified-friends-info"></a>

### POST `/friend/get_specified_friends_info` — get_specified_friends_info（GetSpecifiedFriendsInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_specified_friends_info（GetSpecifiedFriendsInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_specified_friends_info` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetSpecifiedFriendsInfo`，完成「get_specified_friends_info（GetSpecifiedFriendsInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getSpecifiedFriendsInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `userIDList` | string[] | 未标注 | json:userIDList；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_specified_friends_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "userIDList": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getSpecifiedFriendsInfoResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `infos` | object[] | 未标注 | json:infos；Go: `[]*GetSpecifiedFriendsInfoInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "infos": []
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
  'https://api.aim.alsoapp.com/friend/get_specified_friends_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "userIDList": []
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:178`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetSpecifiedFriendsInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-update-friends"></a>

### POST `/friend/update_friends` — update_friends（UpdateFriends）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | update_friends（UpdateFriends） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/update_friends` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.UpdateFriends`，完成「update_friends（UpdateFriends）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `updateFriendsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `friendUserIDs` | string[] | 未标注 | json:friendUserIDs；Go: `[]string` |
| `isPinned` | object | 未标注 | json:isPinned；Go: `*wrapperspb.BoolValue` |
| `remark` | object | 未标注 | json:remark；Go: `*wrapperspb.StringValue` |
| `ex` | object | 未标注 | json:ex；Go: `*wrapperspb.StringValue` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/update_friends' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserIDs": [],
  "isPinned": {
    "value": false
  },
  "remark": {
    "value": ""
  },
  "ex": {
    "value": ""
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `updateFriendsResp`。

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
  'https://api.aim.alsoapp.com/friend/update_friends' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "ownerUserID": "",
  "friendUserIDs": [],
  "isPinned": {
    "value": false
  },
  "remark": {
    "value": ""
  },
  "ex": {
    "value": ""
  }
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:179`
- gRPC：`third_party/aim-protocol/relation`（`friend.UpdateFriends`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-incremental-friends"></a>

### POST `/friend/get_incremental_friends` — get_incremental_friends（GetIncrementalFriends）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incremental_friends（GetIncrementalFriends） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_incremental_friends` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetIncrementalFriends`，完成「get_incremental_friends（GetIncrementalFriends）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getIncrementalFriendsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `version` | number | 未标注 | json:version；Go: `uint64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_incremental_friends' \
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

数据来源：`a2r/proto`，响应类型 `getIncrementalFriendsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `full` | boolean | 未标注 | json:full；Go: `bool` |
| `delete` | string[] | 未标注 | json:delete；Go: `[]string` |
| `insert` | object[] | 未标注 | json:insert；Go: `[]*sdkws.FriendInfo` |
| `update` | object[] | 未标注 | json:update；Go: `[]*sdkws.FriendInfo` |
| `sortVersion` | number | 未标注 | json:sortVersion；Go: `uint64` |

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
    "update": [],
    "sortVersion": 0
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
  'https://api.aim.alsoapp.com/friend/get_incremental_friends' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "versionID": "",
  "version": 0
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:180`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetIncrementalFriends`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-full-friend-user-ids"></a>

### POST `/friend/get_full_friend_user_ids` — get_full_friend_user_ids（GetFullFriendUserIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_full_friend_user_ids（GetFullFriendUserIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_full_friend_user_ids` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetFullFriendUserIDs`，完成「get_full_friend_user_ids（GetFullFriendUserIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getFullFriendUserIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `idHash` | number | 未标注 | json:idHash；Go: `uint64` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_full_friend_user_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getFullFriendUserIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `equal` | boolean | 未标注 | json:equal；Go: `bool` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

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
  'https://api.aim.alsoapp.com/friend/get_full_friend_user_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "userID": ""
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:181`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetFullFriendUserIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-friend-get-self-unhandled-apply-count"></a>

### POST `/friend/get_self_unhandled_apply_count` — get_self_unhandled_apply_count（GetSelfUnhandledApplyCount）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_self_unhandled_apply_count（GetSelfUnhandledApplyCount） |
| HTTP 方法 | `POST` |
| 请求路径 | `/friend/get_self_unhandled_apply_count` |
| 业务模块 | 好友与黑名单 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `friend.GetSelfUnhandledApplyCount`，完成「get_self_unhandled_apply_count（GetSelfUnhandledApplyCount）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getSelfUnhandledApplyCountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `time` | number | 未标注 | json:time；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/friend/get_self_unhandled_apply_count' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "time": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getSelfUnhandledApplyCountResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `count` | number | 未标注 | json:count；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "count": 0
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
  'https://api.aim.alsoapp.com/friend/get_self_unhandled_apply_count' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "time": 0
}'
```

**关联接口**

好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:182`
- gRPC：`third_party/aim-protocol/relation`（`friend.GetSelfUnhandledApplyCount`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

