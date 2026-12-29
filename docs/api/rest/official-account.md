---
title: "官方账号 API"
description: "官方账号模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 官方账号 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**43**。

官方账号资料、关注、消息、内容、审核与管理接口。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/official/accounts` | accounts | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-accounts) |
| POST | `/official/account/detail` | detail | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-detail) |
| POST | `/official/account/resolve` | resolve | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-resolve) |
| POST | `/official/account/create` | create | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-create) |
| POST | `/official/account/update` | update | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-update) |
| POST | `/official/account/follow` | follow | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-follow) |
| POST | `/official/account/unfollow` | unfollow | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-unfollow) |
| POST | `/official/account/notify` | notify | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-notify) |
| POST | `/official/account/following` | following | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-following) |
| POST | `/official/account/open_chat` | open_chat | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-open-chat) |
| POST | `/official/account/message/send` | send | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-message-send) |
| POST | `/official/account/verify/apply` | apply | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-verify-apply) |
| POST | `/official/account/verify/info` | info | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-verify-info) |
| POST | `/official/account/verify/history` | history | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-verify-history) |
| POST | `/official/account/members` | members | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-members) |
| POST | `/official/account/member/add` | add | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-member-add) |
| POST | `/official/account/member/update` | update | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-member-update) |
| POST | `/official/account/member/remove` | remove | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-member-remove) |
| POST | `/official/account/member/transfer` | transfer | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-member-transfer) |
| POST | `/official/account/audit` | audit | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-account-audit) |
| POST | `/official/post/create` | create | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-create) |
| POST | `/official/post/update` | update | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-update) |
| POST | `/official/post/publish` | publish | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-publish) |
| POST | `/official/post/withdraw` | withdraw | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-withdraw) |
| POST | `/official/post/delete` | delete | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-delete) |
| POST | `/official/post/list` | list | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-list) |
| POST | `/official/post/detail` | detail | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-detail) |
| POST | `/official/post/report` | report | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-report) |
| POST | `/official/post/schedule` | schedule | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-schedule) |
| POST | `/official/post/cancel_schedule` | cancel_schedule | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-post-cancel-schedule) |
| POST | `/official/feed` | feed | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-feed) |
| POST | `/official/broadcast/create` | create | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-broadcast-create) |
| POST | `/official/broadcast/preview` | preview | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-broadcast-preview) |
| POST | `/official/broadcast/start` | start | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-broadcast-start) |
| POST | `/official/broadcast/cancel` | cancel | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-broadcast-cancel) |
| POST | `/official/broadcast/list` | list | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-broadcast-list) |
| POST | `/official/admin/verify/list` | list | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-verify-list) |
| POST | `/official/admin/verify/review` | review | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-verify-review) |
| POST | `/official/admin/account/action` | action | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-account-action) |
| POST | `/official/admin/reports` | reports | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-reports) |
| POST | `/official/admin/report/handle` | handle | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-report-handle) |
| POST | `/official/admin/posts` | posts | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-posts) |
| POST | `/official/admin/post/review` | review | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-official-admin-post-review) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-official-accounts"></a>

### POST `/official/accounts` — accounts

| 字段 | 内容 |
| --- | --- |
| 接口名称 | accounts |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/accounts` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ListAccounts` 处理「accounts」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ListAccountsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `keyword` | string | 未标注 | json:keyword；Go: `string` |
| `category` | string | 未标注 | json:category；Go: `string` |
| `verified_only` | boolean | 未标注 | json:verified_only；Go: `bool` |
| `recommended` | boolean | 未标注 | json:recommended；Go: `bool` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/accounts' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "keyword": "",
  "category": "",
  "verified_only": false,
  "recommended": false,
  "page": 0,
  "page_size": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListAccountsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `accounts` | object[] | 未标注 | json:accounts；Go: `[]AccountSummary` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "accounts": [],
    "page": 0,
    "page_size": 0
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/accounts' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "keyword": "",
  "category": "",
  "verified_only": false,
  "recommended": false,
  "page": 0,
  "page_size": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:314`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-detail"></a>

### POST `/official/account/detail` — detail

| 字段 | 内容 |
| --- | --- |
| 接口名称 | detail |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/detail` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AccountDetail` 处理「detail」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `username` | string | 未标注 | json:username；Go: `string` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `AccountDetail`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `username` | string | 未标注 | json:username；Go: `string` |
| `name` | string | 未标注 | json:name；Go: `string` |
| `avatar_url` | string | 未标注 | json:avatar_url；Go: `string` |
| `description` | string | 未标注 | json:description；Go: `string` |
| `category` | string | 未标注 | json:category；Go: `string` |
| `verification_status` | string | 未标注 | json:verification_status；Go: `string` |
| `account_status` | string | 未标注 | json:account_status；Go: `string` |
| `follower_count` | number | 未标注 | json:follower_count；Go: `int64` |
| `post_count` | number | 未标注 | json:post_count；Go: `int64` |
| `recommended` | boolean | 未标注 | json:recommended；Go: `bool` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |
| `followed` | boolean | 未标注 | json:followed；Go: `bool` |
| `owner_type` | string | 未标注 | json:owner_type；Go: `string` |
| `owner_name` | string | 未标注 | json:owner_name；Go: `string` |
| `capabilities` | object | 未标注 | json:capabilities；Go: `map[string]bool` |
| `verified_at` | number | 未标注 | json:verified_at；Go: `int64` |
| `verification_expires_at` | number | 未标注 | json:verification_expires_at；Go: `int64` |
| `my_role` | string | 未标注 | json:my_role；Go: `string` |
| `my_permissions` | string[] | 未标注 | json:my_permissions；Go: `[]string` |
| `notify_policy` | object | 未标注 | json:notify_policy；Go: `map[string]bool` |
| `created_at` | number | 未标注 | json:created_at；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "official_account_id": "",
    "username": "",
    "name": "",
    "avatar_url": "",
    "description": "",
    "category": "",
    "verification_status": "",
    "account_status": "",
    "follower_count": 0,
    "post_count": 0,
    "recommended": false,
    "im_user_id": "",
    "followed": false,
    "owner_type": "",
    "owner_name": "",
    "capabilities": {},
    "verified_at": 0,
    "verification_expires_at": 0,
    "my_role": "",
    "my_permissions": [],
    "notify_policy": {},
    "created_at": 0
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:315`
- 测试：`internal/api/official_e2e_it_test.go`、`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-resolve"></a>

### POST `/official/account/resolve` — resolve

| 字段 | 内容 |
| --- | --- |
| 接口名称 | resolve |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/resolve` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ResolveIdentity` 处理「resolve」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `username` | string | 未标注 | json:username；Go: `string` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/resolve' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`acc.summary()`（未能解析到具体结构，请以 Handler 源码为准）。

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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/resolve' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:316`
- 测试：`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-create"></a>

### POST `/official/account/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/create` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.CreateAccount` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `CreateAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `username` | string | 未标注 | json:username；Go: `string` |
| `name` | string | 未标注 | json:name；Go: `string` |
| `avatar_url` | string | 未标注 | json:avatar_url；Go: `string` |
| `description` | string | 未标注 | json:description；Go: `string` |
| `category` | string | 未标注 | json:category；Go: `string` |
| `owner_type` | string | 未标注 | json:owner_type；Go: `string` |
| `owner_id` | string | 未标注 | json:owner_id；Go: `string` |
| `owner_name` | string | 未标注 | json:owner_name；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "username": "",
  "name": "",
  "avatar_url": "",
  "description": "",
  "category": "",
  "owner_type": "",
  "owner_id": "",
  "owner_name": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`official_account_id`、`username`、`im_user_id`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "official_account_id": null,
    "username": null,
    "im_user_id": null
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`、`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "username": "",
  "name": "",
  "avatar_url": "",
  "description": "",
  "category": "",
  "owner_type": "",
  "owner_id": "",
  "owner_name": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:317`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`、`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-update"></a>

### POST `/official/account/update` — update

| 字段 | 内容 |
| --- | --- |
| 接口名称 | update |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/update` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.UpdateAccount` 处理「update」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `UpdateAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `name` | string | 未标注 | json:name；Go: `string` |
| `avatar_url` | string | 未标注 | json:avatar_url；Go: `string` |
| `description` | string | 未标注 | json:description；Go: `string` |
| `category` | string | 未标注 | json:category；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "name": "",
  "avatar_url": "",
  "description": "",
  "category": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`updated`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "updated": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "name": "",
  "avatar_url": "",
  "description": "",
  "category": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:318`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-follow"></a>

### POST `/official/account/follow` — follow

| 字段 | 内容 |
| --- | --- |
| 接口名称 | follow |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/follow` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.Follow` 处理「follow」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `FollowReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/follow' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `FollowResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `following` | boolean | 未标注 | json:following；Go: `bool` |
| `follower_count` | number | 未标注 | json:follower_count；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "following": false,
    "follower_count": 0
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`、`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`、`servererrs.ErrNoPermission`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/follow' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:319`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-unfollow"></a>

### POST `/official/account/unfollow` — unfollow

| 字段 | 内容 |
| --- | --- |
| 接口名称 | unfollow |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/unfollow` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.Unfollow` 处理「unfollow」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `FollowReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/unfollow' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `FollowResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `following` | boolean | 未标注 | json:following；Go: `bool` |
| `follower_count` | number | 未标注 | json:follower_count；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "following": false,
    "follower_count": 0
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/unfollow' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:320`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-notify"></a>

### POST `/official/account/notify` — notify

| 字段 | 内容 |
| --- | --- |
| 接口名称 | notify |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/notify` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.UpdateNotifyPolicy` 处理「notify」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `UpdateNotifyPolicyReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `policy` | object | 未标注 | json:policy；Go: `map[string]bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/notify' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "policy": {}
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`policy`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "policy": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/notify' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "policy": {}
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:321`
- 测试：`internal/api/official_account_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-following"></a>

### POST `/official/account/following` — following

| 字段 | 内容 |
| --- | --- |
| 接口名称 | following |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/following` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ListFollowed` 处理「following」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ListFollowedReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/following' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "page": 0,
  "page_size": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListAccountsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `accounts` | object[] | 未标注 | json:accounts；Go: `[]AccountSummary` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "accounts": [],
    "page": 0,
    "page_size": 0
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

Handler 直接引用的错误符号：`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/following' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "page": 0,
  "page_size": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:322`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-open-chat"></a>

### POST `/official/account/open_chat` — open_chat

| 字段 | 内容 |
| --- | --- |
| 接口名称 | open_chat |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/open_chat` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.OpenConversation` 处理「open_chat」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `OpenConversationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/open_chat' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `OpenConversationResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "official_account_id": "",
    "im_user_id": "",
    "conversation_id": ""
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrNoPermission`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/open_chat' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:323`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-message-send"></a>

### POST `/official/account/message/send` — send

| 字段 | 内容 |
| --- | --- |
| 接口名称 | send |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/message/send` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.SendOfficialMessage` 处理「send」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `SendOfficialMessageReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `to_user_id` | string | 未标注 | json:to_user_id；Go: `string` |
| `text` | string | 未标注 | json:text；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/message/send' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "to_user_id": "",
  "text": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `SendOfficialMessageResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `client_msg_id` | string | 未标注 | json:client_msg_id；Go: `string` |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |
| `sent_at` | number | 未标注 | json:sent_at；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "client_msg_id": "",
    "conversation_id": "",
    "sent_at": 0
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/message/send' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "to_user_id": "",
  "text": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:324`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-verify-apply"></a>

### POST `/official/account/verify/apply` — apply

| 字段 | 内容 |
| --- | --- |
| 接口名称 | apply |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/verify/apply` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ApplyVerification` 处理「apply」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ApplyVerificationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `legal_name` | string | 未标注 | json:legal_name；Go: `string` |
| `contact_name` | string | 未标注 | json:contact_name；Go: `string` |
| `contact_phone` | string | 未标注 | json:contact_phone；Go: `string` |
| `contact_email` | string | 未标注 | json:contact_email；Go: `string` |
| `documents` | string[] | 未标注 | json:documents；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/verify/apply' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "legal_name": "",
  "contact_name": "",
  "contact_phone": "",
  "contact_email": "",
  "documents": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`verification_id`、`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "verification_id": null,
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/verify/apply' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "legal_name": "",
  "contact_name": "",
  "contact_phone": "",
  "contact_email": "",
  "documents": []
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:326`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-verify-info"></a>

### POST `/official/account/verify/info` — info

| 字段 | 内容 |
| --- | --- |
| 接口名称 | info |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/verify/info` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.VerificationInfo` 处理「info」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `username` | string | 未标注 | json:username；Go: `string` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/verify/info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`info`（未能解析到具体结构，请以 Handler 源码为准）。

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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/verify/info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:327`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-verify-history"></a>

### POST `/official/account/verify/history` — history

| 字段 | 内容 |
| --- | --- |
| 接口名称 | history |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/verify/history` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.VerificationHistory` 处理「history」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `VerificationHistoryReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/verify/history' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `VerificationHistoryResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `records` | object[] | 未标注 | json:records；Go: `[]VerificationRecord` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "records": []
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/verify/history' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:328`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-members"></a>

### POST `/official/account/members` — members

| 字段 | 内容 |
| --- | --- |
| 接口名称 | members |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/members` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ListMembers` 处理「members」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `username` | string | 未标注 | json:username；Go: `string` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/members' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListMembersResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `members` | object[] | 未标注 | json:members；Go: `[]Member` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "members": []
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/members' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:330`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-member-add"></a>

### POST `/official/account/member/add` — add

| 字段 | 内容 |
| --- | --- |
| 接口名称 | add |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/member/add` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AddMember` 处理「add」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `AddMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `user_id` | string | 未标注 | json:user_id；Go: `string` |
| `role` | string | 未标注 | json:role；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "user_id": "",
  "role": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`added`、`role`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "added": null,
    "role": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "user_id": "",
  "role": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:331`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-member-update"></a>

### POST `/official/account/member/update` — update

| 字段 | 内容 |
| --- | --- |
| 接口名称 | update |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/member/update` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.UpdateMember` 处理「update」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `UpdateMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `user_id` | string | 未标注 | json:user_id；Go: `string` |
| `role` | string | 未标注 | json:role；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "user_id": "",
  "role": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`updated`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "updated": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "user_id": "",
  "role": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:332`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-member-remove"></a>

### POST `/official/account/member/remove` — remove

| 字段 | 内容 |
| --- | --- |
| 接口名称 | remove |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/member/remove` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.RemoveMember` 处理「remove」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `RemoveMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `user_id` | string | 未标注 | json:user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/remove' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`removed`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "removed": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/remove' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:333`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-member-transfer"></a>

### POST `/official/account/member/transfer` — transfer

| 字段 | 内容 |
| --- | --- |
| 接口名称 | transfer |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/member/transfer` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.TransferOwner` 处理「transfer」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `TransferOwnerReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `new_owner_user_id` | string | 未标注 | json:new_owner_user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/transfer' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "new_owner_user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`transferred`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "transferred": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/member/transfer' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "new_owner_user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:334`
- 测试：`internal/api/official_account_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-account-audit"></a>

### POST `/official/account/audit` — audit

| 字段 | 内容 |
| --- | --- |
| 接口名称 | audit |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/account/audit` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ListAuditLogs` 处理「audit」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ListAuditLogsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/audit' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "page": 0,
  "page_size": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListAuditLogsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `logs` | object[] | 未标注 | json:logs；Go: `[]AuditLog` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "logs": []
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/account/audit' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "page": 0,
  "page_size": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:335`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-create"></a>

### POST `/official/post/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/create` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.CreatePost` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `CreatePostReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `title` | string | 未标注 | json:title；Go: `string` |
| `summary` | string | 未标注 | json:summary；Go: `string` |
| `body` | string | 未标注 | json:body；Go: `string` |
| `content_type` | string | 未标注 | json:content_type；Go: `string` |
| `media` | object[] | 未标注 | json:media；Go: `[]MediaRef` |
| `visibility` | string | 未标注 | json:visibility；Go: `string` |
| `publish` | boolean | 未标注 | json:publish；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "title": "",
  "summary": "",
  "body": "",
  "content_type": "",
  "media": [],
  "visibility": "",
  "publish": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`post_id`、`status`、`moderation_status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "post_id": null,
    "status": null,
    "moderation_status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "title": "",
  "summary": "",
  "body": "",
  "content_type": "",
  "media": [],
  "visibility": "",
  "publish": false
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:337`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`、`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-update"></a>

### POST `/official/post/update` — update

| 字段 | 内容 |
| --- | --- |
| 接口名称 | update |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/update` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.UpdatePost` 处理「update」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `UpdatePostReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |
| `title` | string | 未标注 | json:title；Go: `string` |
| `summary` | string | 未标注 | json:summary；Go: `string` |
| `body` | string | 未标注 | json:body；Go: `string` |
| `content_type` | string | 未标注 | json:content_type；Go: `string` |
| `media` | object[] | 未标注 | json:media；Go: `[]MediaRef` |
| `visibility` | string | 未标注 | json:visibility；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": "",
  "title": "",
  "summary": "",
  "body": "",
  "content_type": "",
  "media": [],
  "visibility": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`updated`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "updated": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/update' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": "",
  "title": "",
  "summary": "",
  "body": "",
  "content_type": "",
  "media": [],
  "visibility": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:338`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-publish"></a>

### POST `/official/post/publish` — publish

| 字段 | 内容 |
| --- | --- |
| 接口名称 | publish |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/publish` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.PublishPost` 处理「publish」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `PostActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/publish' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`、`moderation_status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null,
    "moderation_status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/publish' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:339`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-withdraw"></a>

### POST `/official/post/withdraw` — withdraw

| 字段 | 内容 |
| --- | --- |
| 接口名称 | withdraw |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/withdraw` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.WithdrawPost` 处理「withdraw」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `PostActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/withdraw' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/withdraw' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:340`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-delete"></a>

### POST `/official/post/delete` — delete

| 字段 | 内容 |
| --- | --- |
| 接口名称 | delete |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/delete` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.DeletePost` 处理「delete」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `PostActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/delete' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/delete' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:341`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-list"></a>

### POST `/official/post/list` — list

| 字段 | 内容 |
| --- | --- |
| 接口名称 | list |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/list` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ListPosts` 处理「list」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ListPostsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |
| `include_drafts` | boolean | 未标注 | json:include_drafts；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "page": 0,
  "page_size": 0,
  "include_drafts": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListPostsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `posts` | object[] | 未标注 | json:posts；Go: `[]Post` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "posts": [],
    "page": 0,
    "page_size": 0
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrNoPermission`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "page": 0,
  "page_size": 0,
  "include_drafts": false
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:342`
- 测试：`internal/api/official_e2e_it_test.go`、`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-detail"></a>

### POST `/official/post/detail` — detail

| 字段 | 内容 |
| --- | --- |
| 接口名称 | detail |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/detail` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.PostDetail` 处理「detail」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetPostReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`post`（未能解析到具体结构，请以 Handler 源码为准）。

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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrNoPermission`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:343`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-report"></a>

### POST `/official/post/report` — report

| 字段 | 内容 |
| --- | --- |
| 接口名称 | report |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/report` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ReportPost` 处理「report」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ReportReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `detail` | string | 未标注 | json:detail；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/report' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "post_id": "",
  "reason": "",
  "detail": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`reported`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "reported": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/report' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "post_id": "",
  "reason": "",
  "detail": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:344`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-schedule"></a>

### POST `/official/post/schedule` — schedule

| 字段 | 内容 |
| --- | --- |
| 接口名称 | schedule |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/schedule` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.SchedulePost` 处理「schedule」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `SchedulePostReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |
| `publish_at` | number | 未标注 | json:publish_at；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/schedule' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": "",
  "publish_at": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`、`publish_at`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null,
    "publish_at": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrOfficialModeration`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/schedule' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": "",
  "publish_at": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:345`
- 测试：`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-post-cancel-schedule"></a>

### POST `/official/post/cancel_schedule` — cancel_schedule

| 字段 | 内容 |
| --- | --- |
| 接口名称 | cancel_schedule |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/post/cancel_schedule` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.CancelScheduledPost` 处理「cancel_schedule」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `PostActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/cancel_schedule' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/post/cancel_schedule' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:346`
- 测试：`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-feed"></a>

### POST `/official/feed` — feed

| 字段 | 内容 |
| --- | --- |
| 接口名称 | feed |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/feed` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.Feed` 处理「feed」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ListFollowedReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/feed' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "page": 0,
  "page_size": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListPostsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `posts` | object[] | 未标注 | json:posts；Go: `[]Post` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "posts": [],
    "page": 0,
    "page_size": 0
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

Handler 直接引用的错误符号：`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/feed' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "page": 0,
  "page_size": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:347`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-broadcast-create"></a>

### POST `/official/broadcast/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/broadcast/create` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.CreateBroadcast` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `CreateBroadcastReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "post_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`broadcast_id`、`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "broadcast_id": null,
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "post_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:349`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-broadcast-preview"></a>

### POST `/official/broadcast/preview` — preview

| 字段 | 内容 |
| --- | --- |
| 接口名称 | preview |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/broadcast/preview` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.PreviewBroadcast` 处理「preview」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `BroadcastActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `broadcast_id` | string | 未标注 | json:broadcast_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/preview' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "broadcast_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `PreviewBroadcastResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total_targets` | number | 未标注 | json:total_targets；Go: `int64` |
| `sample` | string[] | 未标注 | json:sample；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total_targets": 0,
    "sample": []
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/preview' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "broadcast_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:350`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-broadcast-start"></a>

### POST `/official/broadcast/start` — start

| 字段 | 内容 |
| --- | --- |
| 接口名称 | start |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/broadcast/start` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.StartBroadcast` 处理「start」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `BroadcastActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `broadcast_id` | string | 未标注 | json:broadcast_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/start' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "broadcast_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`、`queued`、`delivered`、`failed`、`skipped`、`notify_key`、`push_enabled`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null,
    "queued": null,
    "delivered": null,
    "failed": null,
    "skipped": null,
    "notify_key": null,
    "push_enabled": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/start' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "broadcast_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:351`
- 测试：`internal/api/official_account_it_test.go`、`internal/api/official_e2e_it_test.go`、`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-broadcast-cancel"></a>

### POST `/official/broadcast/cancel` — cancel

| 字段 | 内容 |
| --- | --- |
| 接口名称 | cancel |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/broadcast/cancel` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.CancelBroadcast` 处理「cancel」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `BroadcastActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `broadcast_id` | string | 未标注 | json:broadcast_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/cancel' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "broadcast_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/cancel' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "broadcast_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:352`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-broadcast-list"></a>

### POST `/official/broadcast/list` — list

| 字段 | 内容 |
| --- | --- |
| 接口名称 | list |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/broadcast/list` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.ListBroadcasts` 处理「list」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `GetAccountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `username` | string | 未标注 | json:username；Go: `string` |
| `im_user_id` | string | 未标注 | json:im_user_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ListBroadcastsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `broadcasts` | object[] | 未标注 | json:broadcasts；Go: `[]Broadcast` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "broadcasts": []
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/broadcast/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "username": "",
  "im_user_id": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:353`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-verify-list"></a>

### POST `/official/admin/verify/list` — list

| 字段 | 内容 |
| --- | --- |
| 接口名称 | list |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/verify/list` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminListVerifications` 处理「list」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/verify/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `AdminListPendingResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `verifications` | object[] | 未标注 | json:verifications；Go: `[]VerificationInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "verifications": []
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

Handler 直接引用的错误符号：`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/verify/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:355`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-verify-review"></a>

### POST `/official/admin/verify/review` — review

| 字段 | 内容 |
| --- | --- |
| 接口名称 | review |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/verify/review` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminReviewVerification` 处理「review」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `AdminReviewVerificationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `verification_id` | string | 未标注 | json:verification_id；Go: `string` |
| `approve` | boolean | 未标注 | json:approve；Go: `bool` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `valid_days` | number | 未标注 | json:valid_days；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/verify/review' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "verification_id": "",
  "approve": false,
  "reason": "",
  "valid_days": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/verify/review' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "verification_id": "",
  "approve": false,
  "reason": "",
  "valid_days": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:356`
- 测试：`internal/api/official_e2e_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-account-action"></a>

### POST `/official/admin/account/action` — action

| 字段 | 内容 |
| --- | --- |
| 接口名称 | action |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/account/action` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminAccountAction` 处理「action」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `AdminAccountActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `official_account_id` | string | 未标注 | json:official_account_id；Go: `string` |
| `action` | string | 未标注 | json:action；Go: `string` |
| `capabilities` | object | 未标注 | json:capabilities；Go: `map[string]bool` |
| `require_content_review` | boolean | 未标注 | json:require_content_review；Go: `bool` |
| `reason` | string | 未标注 | json:reason；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/account/action' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "action": "",
  "capabilities": {},
  "require_content_review": false,
  "reason": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`action`、`done`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "action": null,
    "done": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/account/action' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "official_account_id": "",
  "action": "",
  "capabilities": {},
  "require_content_review": false,
  "reason": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:357`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-reports"></a>

### POST `/official/admin/reports` — reports

| 字段 | 内容 |
| --- | --- |
| 接口名称 | reports |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/reports` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminListReports` 处理「reports」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/reports' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`reports`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "reports": null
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

Handler 直接引用的错误符号：`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/reports' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:358`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-report-handle"></a>

### POST `/official/admin/report/handle` — handle

| 字段 | 内容 |
| --- | --- |
| 接口名称 | handle |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/report/handle` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminHandleReport` 处理「handle」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `AdminReportActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `report_id` | string | 未标注 | json:report_id；Go: `string` |
| `action` | string | 未标注 | json:action；Go: `string` |
| `note` | string | 未标注 | json:note；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/report/handle' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "report_id": "",
  "action": "",
  "note": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`、`servererrs.ErrRecordNotFound`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/report/handle' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "report_id": "",
  "action": "",
  "note": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:359`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-posts"></a>

### POST `/official/admin/posts` — posts

| 字段 | 内容 |
| --- | --- |
| 接口名称 | posts |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/posts` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminListPosts` 处理「posts」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ListModerationPostsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `moderation_status` | string | 未标注 | json:moderation_status；Go: `string` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/posts' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "moderation_status": "",
  "page": 0,
  "page_size": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`total`、`posts`、`page`、`page_size`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": null,
    "posts": null,
    "page": null,
    "page_size": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/posts' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "moderation_status": "",
  "page": 0,
  "page_size": 0
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:360`
- 测试：`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-official-admin-post-review"></a>

### POST `/official/admin/post/review` — review

| 字段 | 内容 |
| --- | --- |
| 接口名称 | review |
| HTTP 方法 | `POST` |
| 请求路径 | `/official/admin/post/review` |
| 业务模块 | 官方账号 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `official.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `officialAPI.AdminReviewPost` 处理「review」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ModerationReviewReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `post_id` | string | 未标注 | json:post_id；Go: `string` |
| `action` | string | 未标注 | json:action；Go: `string` |
| `note` | string | 未标注 | json:note；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/post/review' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": "",
  "action": "",
  "note": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`status`、`moderation_status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": null,
    "moderation_status": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrRecordNotFound`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/official/admin/post/review' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "post_id": "",
  "action": "",
  "note": ""
}'
```

**关联接口**

官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。

**实现位置**

- Router：`internal/api/router.go:361`
- 测试：`internal/api/official_p2_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

