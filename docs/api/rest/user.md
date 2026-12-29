---
title: "用户 API"
description: "用户模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 用户 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**25**。

用户资料、用户名、在线状态、通知账号与用户命令。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/user/user_register` | 用户注册（旧接口） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-user-register) |
| POST | `/user/update_user_info` | 更新用户资料 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-update-user-info) |
| POST | `/user/update_user_info_ex` | update_user_info_ex（UpdateUserInfoEx） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-update-user-info-ex) |
| POST | `/user/set_global_msg_recv_opt` | set_global_msg_recv_opt（SetGlobalRecvMessageOpt） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-set-global-msg-recv-opt) |
| POST | `/user/get_users_info` | 获取用户公开资料 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-users-info) |
| POST | `/user/get_all_users_uid` | get_all_users_uid（GetAllUserID） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-all-users-uid) |
| POST | `/user/account_check` | account_check（AccountCheck） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-account-check) |
| POST | `/user/get_users` | 分页/条件查询用户 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-users) |
| POST | `/user/get_users_online_status` | get_users_online_status | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-users-online-status) |
| POST | `/user/get_users_online_token_detail` | get_users_online_token_detail | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-users-online-token-detail) |
| POST | `/user/subscribe_users_status` | subscribe_users_status（SubscribeOrCancelUsersStatus） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-subscribe-users-status) |
| POST | `/user/get_users_status` | get_users_status（GetUserStatus） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-users-status) |
| POST | `/user/get_subscribe_users_status` | get_subscribe_users_status（GetSubscribeUsersStatus） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-get-subscribe-users-status) |
| POST | `/user/process_user_command_add` | process_user_command_add（ProcessUserCommandAdd） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-process-user-command-add) |
| POST | `/user/process_user_command_delete` | process_user_command_delete（ProcessUserCommandDelete） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-process-user-command-delete) |
| POST | `/user/process_user_command_update` | process_user_command_update（ProcessUserCommandUpdate） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-process-user-command-update) |
| POST | `/user/process_user_command_get` | process_user_command_get（ProcessUserCommandGet） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-process-user-command-get) |
| POST | `/user/process_user_command_get_all` | process_user_command_get_all（ProcessUserCommandGetAll） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-process-user-command-get-all) |
| POST | `/user/add_notification_account` | add_notification_account（AddNotificationAccount） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-add-notification-account) |
| POST | `/user/update_notification_account` | update_notification_account（UpdateNotificationAccountInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-update-notification-account) |
| POST | `/user/search_notification_account` | search_notification_account（SearchNotificationAccount） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-search-notification-account) |
| GET | `/user/user_name` | user_name | 无强制鉴权 | [详情](#route-get-user-user-name) |
| POST | `/user/set_user_name` | 设置用户名 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-user-set-user-name) |
| GET | `/user/check_user_name` | 检查用户名可用性 | 无强制鉴权 | [详情](#route-get-user-check-user-name) |
| GET | `/user/search_by_user_name` | 按用户名搜索用户 | 无强制鉴权 | [详情](#route-get-user-search-by-user-name) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-user-user-register"></a>

### POST `/user/user_register` — 用户注册（旧接口）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 用户注册（旧接口） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/user_register` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.UserRegister`，完成「用户注册（旧接口）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `userRegisterReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `users` | object[] | 未标注 | json:users；Go: `[]*sdkws.UserInfo` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/user_register' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "users": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `userRegisterResp`。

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
  'https://api.aim.alsoapp.com/user/user_register' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "users": []
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:127`
- gRPC：`third_party/aim-protocol/user`（`user.UserRegister`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-update-user-info"></a>

### POST `/user/update_user_info` — 更新用户资料

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 更新用户资料 |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/update_user_info` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.UpdateUserInfo`，完成「更新用户资料」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `updateUserInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userInfo` | object | 未标注 | json:userInfo；Go: `*sdkws.UserInfo` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/update_user_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userInfo": {
    "userID": "",
    "nickname": "",
    "account": "",
    "faceURL": ""
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `updateUserInfoResp`。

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
  'https://api.aim.alsoapp.com/user/update_user_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userInfo": {
    "userID": "",
    "nickname": "",
    "account": "",
    "faceURL": ""
  }
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:128`
- gRPC：`third_party/aim-protocol/user`（`user.UpdateUserInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-update-user-info-ex"></a>

### POST `/user/update_user_info_ex` — update_user_info_ex（UpdateUserInfoEx）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | update_user_info_ex（UpdateUserInfoEx） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/update_user_info_ex` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.UpdateUserInfoEx`，完成「update_user_info_ex（UpdateUserInfoEx）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `updateUserInfoExReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userInfo` | object | 未标注 | json:userInfo；Go: `*sdkws.UserInfoWithEx` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/update_user_info_ex' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userInfo": {
    "userID": "",
    "nickname": {
      "value": ""
    },
    "faceURL": {
      "value": ""
    },
    "ex": {
      "value": ""
    },
    "globalRecvMsgOpt": {
      "value": 0
    }
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `updateUserInfoExResp`。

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
  'https://api.aim.alsoapp.com/user/update_user_info_ex' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userInfo": {
    "userID": "",
    "nickname": {
      "value": ""
    },
    "faceURL": {
      "value": ""
    },
    "ex": {
      "value": ""
    },
    "globalRecvMsgOpt": {
      "value": 0
    }
  }
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:129`
- gRPC：`third_party/aim-protocol/user`（`user.UpdateUserInfoEx`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-set-global-msg-recv-opt"></a>

### POST `/user/set_global_msg_recv_opt` — set_global_msg_recv_opt（SetGlobalRecvMessageOpt）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_global_msg_recv_opt（SetGlobalRecvMessageOpt） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/set_global_msg_recv_opt` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.SetGlobalRecvMessageOpt`，完成「set_global_msg_recv_opt（SetGlobalRecvMessageOpt）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `setGlobalRecvMessageOptReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `globalRecvMsgOpt` | number | 未标注 | json:globalRecvMsgOpt；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/set_global_msg_recv_opt' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "globalRecvMsgOpt": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `setGlobalRecvMessageOptResp`。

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
  'https://api.aim.alsoapp.com/user/set_global_msg_recv_opt' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "globalRecvMsgOpt": 0
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:130`
- gRPC：`third_party/aim-protocol/user`（`user.SetGlobalRecvMessageOpt`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-users-info"></a>

### POST `/user/get_users_info` — 获取用户公开资料

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取用户公开资料 |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_users_info` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.GetDesignateUsers`，完成「获取用户公开资料」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getDesignateUsersReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_users_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getDesignateUsersResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `usersInfo` | object[] | 未标注 | json:usersInfo；Go: `[]*sdkws.UserInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "usersInfo": []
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
  'https://api.aim.alsoapp.com/user/get_users_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": []
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:131`
- gRPC：`third_party/aim-protocol/user`（`user.GetDesignateUsers`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-all-users-uid"></a>

### POST `/user/get_all_users_uid` — get_all_users_uid（GetAllUserID）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_all_users_uid（GetAllUserID） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_all_users_uid` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.GetAllUserID`，完成「get_all_users_uid（GetAllUserID）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getAllUserIDReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_all_users_uid' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getAllUserIDResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int32` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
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
  'https://api.aim.alsoapp.com/user/get_all_users_uid' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:132`
- gRPC：`third_party/aim-protocol/user`（`user.GetAllUserID`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-account-check"></a>

### POST `/user/account_check` — account_check（AccountCheck）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | account_check（AccountCheck） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/account_check` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.AccountCheck`，完成「account_check（AccountCheck）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `accountCheckReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `checkUserIDs` | string[] | 未标注 | json:checkUserIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/account_check' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "checkUserIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `accountCheckResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `results` | object[] | 未标注 | json:results；Go: `[]*AccountCheckRespSingleUserStatus` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "results": []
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
  'https://api.aim.alsoapp.com/user/account_check' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "checkUserIDs": []
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:133`
- gRPC：`third_party/aim-protocol/user`（`user.AccountCheck`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-users"></a>

### POST `/user/get_users` — 分页/条件查询用户

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 分页/条件查询用户 |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_users` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.GetPaginationUsers`，完成「分页/条件查询用户」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getPaginationUsersReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `nickName` | string | 未标注 | json:nickName；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_users' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "userID": "",
  "nickName": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getPaginationUsersResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int32` |
| `users` | object[] | 未标注 | json:users；Go: `[]*sdkws.UserInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "users": []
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
  'https://api.aim.alsoapp.com/user/get_users' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "userID": "",
  "nickName": ""
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:134`
- gRPC：`third_party/aim-protocol/user`（`user.GetPaginationUsers`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-users-online-status"></a>

### POST `/user/get_users_online_status` — get_users_online_status

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_users_online_status |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_users_online_status` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `u.GetUsersOnlineStatus` 处理「get_users_online_status」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetUsersOnlineStatusReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_users_online_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`respResult`（未能解析到具体结构，请以 Handler 源码为准）。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": null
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
  'https://api.aim.alsoapp.com/user/get_users_online_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": []
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:135`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-users-online-token-detail"></a>

### POST `/user/get_users_online_token_detail` — get_users_online_token_detail

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_users_online_token_detail |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_users_online_token_detail` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `u.GetUsersOnlineTokenDetail` 处理「get_users_online_token_detail」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetUsersOnlineStatusReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_users_online_token_detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`respResult`（未能解析到具体结构，请以 Handler 源码为准）。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": null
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
  'https://api.aim.alsoapp.com/user/get_users_online_token_detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userIDs": []
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:136`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-subscribe-users-status"></a>

### POST `/user/subscribe_users_status` — subscribe_users_status（SubscribeOrCancelUsersStatus）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | subscribe_users_status（SubscribeOrCancelUsersStatus） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/subscribe_users_status` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.SubscribeOrCancelUsersStatus`，完成「subscribe_users_status（SubscribeOrCancelUsersStatus）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `subscribeOrCancelUsersStatusReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |
| `genre` | number | 未标注 | json:genre；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/subscribe_users_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "userIDs": [],
  "genre": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `subscribeOrCancelUsersStatusResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `statusList` | object[] | 未标注 | json:statusList；Go: `[]*OnlineStatus` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "statusList": []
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
  'https://api.aim.alsoapp.com/user/subscribe_users_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "userIDs": [],
  "genre": 0
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:137`
- gRPC：`third_party/aim-protocol/user`（`user.SubscribeOrCancelUsersStatus`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-users-status"></a>

### POST `/user/get_users_status` — get_users_status（GetUserStatus）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_users_status（GetUserStatus） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_users_status` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.GetUserStatus`，完成「get_users_status（GetUserStatus）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getUserStatusReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_users_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getUserStatusResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `statusList` | object[] | 未标注 | json:statusList；Go: `[]*OnlineStatus` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "statusList": []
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
  'https://api.aim.alsoapp.com/user/get_users_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "userIDs": []
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:138`
- gRPC：`third_party/aim-protocol/user`（`user.GetUserStatus`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-get-subscribe-users-status"></a>

### POST `/user/get_subscribe_users_status` — get_subscribe_users_status（GetSubscribeUsersStatus）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_subscribe_users_status（GetSubscribeUsersStatus） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/get_subscribe_users_status` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.GetSubscribeUsersStatus`，完成「get_subscribe_users_status（GetSubscribeUsersStatus）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getSubscribeUsersStatusReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/get_subscribe_users_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getSubscribeUsersStatusResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `statusList` | object[] | 未标注 | json:statusList；Go: `[]*OnlineStatus` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "statusList": []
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
  'https://api.aim.alsoapp.com/user/get_subscribe_users_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:139`
- gRPC：`third_party/aim-protocol/user`（`user.GetSubscribeUsersStatus`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-process-user-command-add"></a>

### POST `/user/process_user_command_add` — process_user_command_add（ProcessUserCommandAdd）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | process_user_command_add（ProcessUserCommandAdd） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/process_user_command_add` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.ProcessUserCommandAdd`，完成「process_user_command_add（ProcessUserCommandAdd）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `processUserCommandAddReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `type` | number | 未标注 | json:type；Go: `int32` |
| `uuid` | string | 未标注 | json:uuid；Go: `string` |
| `value` | object | 未标注 | json:value；Go: `*wrapperspb.StringValue` |
| `ex` | object | 未标注 | json:ex；Go: `*wrapperspb.StringValue` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/process_user_command_add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0,
  "uuid": "",
  "value": {
    "value": ""
  },
  "ex": {
    "value": ""
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `processUserCommandAddResp`。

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
  'https://api.aim.alsoapp.com/user/process_user_command_add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0,
  "uuid": "",
  "value": {
    "value": ""
  },
  "ex": {
    "value": ""
  }
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:141`
- gRPC：`third_party/aim-protocol/user`（`user.ProcessUserCommandAdd`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-process-user-command-delete"></a>

### POST `/user/process_user_command_delete` — process_user_command_delete（ProcessUserCommandDelete）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | process_user_command_delete（ProcessUserCommandDelete） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/process_user_command_delete` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.ProcessUserCommandDelete`，完成「process_user_command_delete（ProcessUserCommandDelete）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `processUserCommandDeleteReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `type` | number | 未标注 | json:type；Go: `int32` |
| `uuid` | string | 未标注 | json:uuid；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/process_user_command_delete' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0,
  "uuid": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `processUserCommandDeleteResp`。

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
  'https://api.aim.alsoapp.com/user/process_user_command_delete' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0,
  "uuid": ""
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:142`
- gRPC：`third_party/aim-protocol/user`（`user.ProcessUserCommandDelete`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-process-user-command-update"></a>

### POST `/user/process_user_command_update` — process_user_command_update（ProcessUserCommandUpdate）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | process_user_command_update（ProcessUserCommandUpdate） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/process_user_command_update` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.ProcessUserCommandUpdate`，完成「process_user_command_update（ProcessUserCommandUpdate）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `processUserCommandUpdateReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `type` | number | 未标注 | json:type；Go: `int32` |
| `uuid` | string | 未标注 | json:uuid；Go: `string` |
| `value` | object | 未标注 | json:value；Go: `*wrapperspb.StringValue` |
| `ex` | object | 未标注 | json:ex；Go: `*wrapperspb.StringValue` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/process_user_command_update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0,
  "uuid": "",
  "value": {
    "value": ""
  },
  "ex": {
    "value": ""
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `processUserCommandUpdateResp`。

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
  'https://api.aim.alsoapp.com/user/process_user_command_update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0,
  "uuid": "",
  "value": {
    "value": ""
  },
  "ex": {
    "value": ""
  }
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:143`
- gRPC：`third_party/aim-protocol/user`（`user.ProcessUserCommandUpdate`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-process-user-command-get"></a>

### POST `/user/process_user_command_get` — process_user_command_get（ProcessUserCommandGet）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | process_user_command_get（ProcessUserCommandGet） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/process_user_command_get` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.ProcessUserCommandGet`，完成「process_user_command_get（ProcessUserCommandGet）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `processUserCommandGetReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `type` | number | 未标注 | json:type；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/process_user_command_get' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `processUserCommandGetResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `CommandResp` | object[] | 未标注 | json:CommandResp；Go: `[]*CommandInfoResp` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "CommandResp": []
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
  'https://api.aim.alsoapp.com/user/process_user_command_get' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "type": 0
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:144`
- gRPC：`third_party/aim-protocol/user`（`user.ProcessUserCommandGet`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-process-user-command-get-all"></a>

### POST `/user/process_user_command_get_all` — process_user_command_get_all（ProcessUserCommandGetAll）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | process_user_command_get_all（ProcessUserCommandGetAll） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/process_user_command_get_all` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.ProcessUserCommandGetAll`，完成「process_user_command_get_all（ProcessUserCommandGetAll）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `processUserCommandGetAllReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/process_user_command_get_all' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `processUserCommandGetAllResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `CommandResp` | object[] | 未标注 | json:CommandResp；Go: `[]*AllCommandInfoResp` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "CommandResp": []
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
  'https://api.aim.alsoapp.com/user/process_user_command_get_all' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:145`
- gRPC：`third_party/aim-protocol/user`（`user.ProcessUserCommandGetAll`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-add-notification-account"></a>

### POST `/user/add_notification_account` — add_notification_account（AddNotificationAccount）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | add_notification_account（AddNotificationAccount） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/add_notification_account` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.AddNotificationAccount`，完成「add_notification_account（AddNotificationAccount）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `addNotificationAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `nickName` | string | 未标注 | json:nickName；Go: `string` |
| `faceURL` | string | 未标注 | json:faceURL；Go: `string` |
| `appMangerLevel` | number | 未标注 | json:appMangerLevel；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/add_notification_account' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "nickName": "",
  "faceURL": "",
  "appMangerLevel": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `addNotificationAccountResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `faceURL` | string | 未标注 | json:faceURL；Go: `string` |
| `nickName` | string | 未标注 | json:nickName；Go: `string` |
| `appMangerLevel` | number | 未标注 | json:appMangerLevel；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "userID": "",
    "faceURL": "",
    "nickName": "",
    "appMangerLevel": 0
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
  'https://api.aim.alsoapp.com/user/add_notification_account' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "nickName": "",
  "faceURL": "",
  "appMangerLevel": 0
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:147`
- gRPC：`third_party/aim-protocol/user`（`user.AddNotificationAccount`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-update-notification-account"></a>

### POST `/user/update_notification_account` — update_notification_account（UpdateNotificationAccountInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | update_notification_account（UpdateNotificationAccountInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/update_notification_account` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.UpdateNotificationAccountInfo`，完成「update_notification_account（UpdateNotificationAccountInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `updateNotificationAccountInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `faceURL` | string | 未标注 | json:faceURL；Go: `string` |
| `nickName` | string | 未标注 | json:nickName；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/update_notification_account' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "faceURL": "",
  "nickName": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `updateNotificationAccountInfoResp`。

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
  'https://api.aim.alsoapp.com/user/update_notification_account' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "faceURL": "",
  "nickName": ""
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:148`
- gRPC：`third_party/aim-protocol/user`（`user.UpdateNotificationAccountInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-search-notification-account"></a>

### POST `/user/search_notification_account` — search_notification_account（SearchNotificationAccount）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | search_notification_account（SearchNotificationAccount） |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/search_notification_account` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.SearchNotificationAccount`，完成「search_notification_account（SearchNotificationAccount）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `searchNotificationAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `keyword` | string | 未标注 | json:keyword；Go: `string` |
| `appManagerLevel` | number | 未标注 | json:appManagerLevel；Go: `*int32` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/search_notification_account' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "keyword": "",
  "appManagerLevel": 0,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `searchNotificationAccountResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `notificationAccounts` | object[] | 未标注 | json:notificationAccounts；Go: `[]*NotificationAccountInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "notificationAccounts": []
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
  'https://api.aim.alsoapp.com/user/search_notification_account' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "keyword": "",
  "appManagerLevel": 0,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:149`
- gRPC：`third_party/aim-protocol/user`（`user.SearchNotificationAccount`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-user-user-name"></a>

### GET `/user/user_name` — user_name

| 字段 | 内容 |
| --- | --- |
| 接口名称 | user_name |
| HTTP 方法 | `GET` |
| 请求路径 | `/user/user_name` |
| 业务模块 | 用户 |
| 鉴权要求 | 无强制鉴权（GET 默认放行；带 token 仍会被尝试解析） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `u.GetMyUserName` 处理「user_name」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/user/user_name'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `getUserNameResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `userName` | string | 未标注 | json:userName；Go: `string` |
| `set` | boolean | 未标注 | json:set；Go: `bool` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "userID": "",
    "userName": "",
    "set": false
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
curl -X GET \
  'https://api.aim.alsoapp.com/user/user_name'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:152`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-user-set-user-name"></a>

### POST `/user/set_user_name` — 设置用户名

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 设置用户名 |
| HTTP 方法 | `POST` |
| 请求路径 | `/user/set_user_name` |
| 业务模块 | 用户 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `u.SetUserName` 处理「设置用户名」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/user/set_user_name' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `setUserNameResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userName` | string | 未标注 | json:userName；Go: `string` |
| `normalized` | string | 未标注 | json:normalized；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "userName": "",
    "normalized": ""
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
  'https://api.aim.alsoapp.com/user/set_user_name' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:153`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-user-check-user-name"></a>

### GET `/user/check_user_name` — 检查用户名可用性

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 检查用户名可用性 |
| HTTP 方法 | `GET` |
| 请求路径 | `/user/check_user_name` |
| 业务模块 | 用户 |
| 鉴权要求 | 无强制鉴权（GET 默认放行；带 token 仍会被尝试解析） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `u.CheckUserName` 处理「检查用户名可用性」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_name` | query | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/user/check_user_name'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `checkUserNameResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `available` | boolean | 未标注 | json:available；Go: `bool` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `normalized` | string | 未标注 | json:normalized；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "available": false,
    "reason": "",
    "normalized": ""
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
curl -X GET \
  'https://api.aim.alsoapp.com/user/check_user_name'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:154`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-user-search-by-user-name"></a>

### GET `/user/search_by_user_name` — 按用户名搜索用户

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 按用户名搜索用户 |
| HTTP 方法 | `GET` |
| 请求路径 | `/user/search_by_user_name` |
| 业务模块 | 用户 |
| 鉴权要求 | 无强制鉴权（GET 默认放行；带 token 仍会被尝试解析） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `u.SearchByUserName` 处理「按用户名搜索用户」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_name` | query | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/user/search_by_user_name'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `getUserByUserNameResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `found` | boolean | 未标注 | json:found；Go: `bool` |
| `user` | object | 未标注 | json:user；Go: `*sdkws.UserInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "found": false,
    "user": {
      "userID": "",
      "nickname": "",
      "account": "",
      "faceURL": ""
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
curl -X GET \
  'https://api.aim.alsoapp.com/user/search_by_user_name'
```

**关联接口**

用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。

**实现位置**

- Router：`internal/api/router.go:155`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

