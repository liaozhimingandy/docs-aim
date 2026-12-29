---
title: "邀请与二维码 API"
description: "邀请与二维码模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 邀请与二维码 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**8**。

扫码登录二维码、个人/群二维码、邀请码创建/撤销/解析与加入。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/qr/friend/create` | create | 旧 token 请求头 | [详情](#route-post-qr-friend-create) |
| POST | `/qr/friend/refresh` | refresh | 旧 token 请求头 | [详情](#route-post-qr-friend-refresh) |
| POST | `/qr/group/create` | create | 旧 token 请求头 | [详情](#route-post-qr-group-create) |
| POST | `/qr/resolve` | resolve | 旧 token 请求头 | [详情](#route-post-qr-resolve) |
| POST | `/qr/friend/accept` | accept | 旧 token 请求头 | [详情](#route-post-qr-friend-accept) |
| POST | `/qr/group/accept` | accept | 旧 token 请求头 | [详情](#route-post-qr-group-accept) |
| POST | `/qr/revoke` | revoke | 旧 token 请求头 | [详情](#route-post-qr-revoke) |
| GET | `/qr/list` | list | 旧 token 请求头 | [详情](#route-get-qr-list) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-qr-friend-create"></a>

### POST `/qr/friend/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/friend/create` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.CreateFriendInvite` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/friend/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `CreateInviteResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `token` | string | 未标注 | json:token；Go: `string` |
| `uri` | string | 未标注 | json:uri；Go: `string` |
| `invite` | object | 未标注 | json:invite；Go: `*InviteCode` |
| `reused` | boolean | 未标注 | json:reused；Go: `bool` |
| `revoked_old` | number | 未标注 | json:revoked_old；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "token": "",
    "uri": "",
    "invite": {
      "id": 0,
      "invite_type": 0,
      "creator_user_id": "",
      "target_id": "",
      "expire_at": 0,
      "usage_limit": 0,
      "usage_count": 0,
      "approval_required": false,
      "status": 0,
      "created_at": 0,
      "updated_at": 0
    },
    "reused": false,
    "revoked_old": 0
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
  'https://api.aim.alsoapp.com/qr/friend/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:267`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-qr-friend-refresh"></a>

### POST `/qr/friend/refresh` — refresh

| 字段 | 内容 |
| --- | --- |
| 接口名称 | refresh |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/friend/refresh` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.RefreshFriendInvite` 处理「refresh」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/friend/refresh' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `CreateInviteResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `token` | string | 未标注 | json:token；Go: `string` |
| `uri` | string | 未标注 | json:uri；Go: `string` |
| `invite` | object | 未标注 | json:invite；Go: `*InviteCode` |
| `reused` | boolean | 未标注 | json:reused；Go: `bool` |
| `revoked_old` | number | 未标注 | json:revoked_old；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "token": "",
    "uri": "",
    "invite": {
      "id": 0,
      "invite_type": 0,
      "creator_user_id": "",
      "target_id": "",
      "expire_at": 0,
      "usage_limit": 0,
      "usage_count": 0,
      "approval_required": false,
      "status": 0,
      "created_at": 0,
      "updated_at": 0
    },
    "reused": false,
    "revoked_old": 0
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
  'https://api.aim.alsoapp.com/qr/friend/refresh' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:268`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-qr-group-create"></a>

### POST `/qr/group/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/group/create` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.CreateGroupInvite` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `createGroupInviteRequest`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `group_id` | string | 未标注 | json:group_id；Go: `string` |
| `expire_at` | number | 未标注 | json:expire_at；Go: `int64` |
| `expire_seconds` | number | 未标注 | json:expire_seconds；Go: `int64` |
| `usage_limit` | number | 未标注 | json:usage_limit；Go: `int` |
| `approval_required` | boolean | 未标注 | json:approval_required；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/group/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "group_id": "",
  "expire_at": 0,
  "expire_seconds": 0,
  "usage_limit": 0,
  "approval_required": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `CreateInviteResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `token` | string | 未标注 | json:token；Go: `string` |
| `uri` | string | 未标注 | json:uri；Go: `string` |
| `invite` | object | 未标注 | json:invite；Go: `*InviteCode` |
| `reused` | boolean | 未标注 | json:reused；Go: `bool` |
| `revoked_old` | number | 未标注 | json:revoked_old；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "token": "",
    "uri": "",
    "invite": {
      "id": 0,
      "invite_type": 0,
      "creator_user_id": "",
      "target_id": "",
      "expire_at": 0,
      "usage_limit": 0,
      "usage_count": 0,
      "approval_required": false,
      "status": 0,
      "created_at": 0,
      "updated_at": 0
    },
    "reused": false,
    "revoked_old": 0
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/group/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "group_id": "",
  "expire_at": 0,
  "expire_seconds": 0,
  "usage_limit": 0,
  "approval_required": false
}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:269`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-qr-resolve"></a>

### POST `/qr/resolve` — resolve

| 字段 | 内容 |
| --- | --- |
| 接口名称 | resolve |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/resolve` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.ResolveInvite` 处理「resolve」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/resolve' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ResolveInviteResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `invite_type` | number | 未标注 | json:invite_type；Go: `int32` |
| `user` | object | 未标注 | json:user；Go: `*UserProfile` |
| `group` | object | 未标注 | json:group；Go: `*GroupProfile` |
| `approval_required` | boolean | 未标注 | json:approval_required；Go: `bool` |
| `expire_at` | number | 未标注 | json:expire_at；Go: `int64` |
| `usage_limit` | number | 未标注 | json:usage_limit；Go: `int32` |
| `remaining_uses` | number | 未标注 | json:remaining_uses；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "invite_type": 0,
    "user": {
      "user_id": "",
      "nickname": "",
      "face_url": ""
    },
    "group": {
      "group_id": "",
      "group_name": "",
      "face_url": "",
      "notification": "",
      "introduction": "",
      "owner_user_id": "",
      "member_count": 0,
      "status": 0,
      "need_verification": 0
    },
    "approval_required": false,
    "expire_at": 0,
    "usage_limit": 0,
    "remaining_uses": 0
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
  'https://api.aim.alsoapp.com/qr/resolve' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:270`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-qr-friend-accept"></a>

### POST `/qr/friend/accept` — accept

| 字段 | 内容 |
| --- | --- |
| 接口名称 | accept |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/friend/accept` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.AcceptFriendInvite` 处理「accept」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/friend/accept' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `AcceptFriendInviteResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 未标注 | json:status；Go: `string` |
| `target_user_id` | string | 未标注 | json:target_user_id；Go: `string` |
| `need_approval` | boolean | 未标注 | json:need_approval；Go: `bool` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": "",
    "target_user_id": "",
    "need_approval": false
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
  'https://api.aim.alsoapp.com/qr/friend/accept' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:271`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-qr-group-accept"></a>

### POST `/qr/group/accept` — accept

| 字段 | 内容 |
| --- | --- |
| 接口名称 | accept |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/group/accept` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.AcceptGroupInvite` 处理「accept」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/group/accept' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `AcceptGroupInviteResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 未标注 | json:status；Go: `string` |
| `group_id` | string | 未标注 | json:group_id；Go: `string` |
| `need_approval` | boolean | 未标注 | json:need_approval；Go: `bool` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": "",
    "group_id": "",
    "need_approval": false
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
  'https://api.aim.alsoapp.com/qr/group/accept' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:272`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-qr-revoke"></a>

### POST `/qr/revoke` — revoke

| 字段 | 内容 |
| --- | --- |
| 接口名称 | revoke |
| HTTP 方法 | `POST` |
| 请求路径 | `/qr/revoke` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.RevokeInvite` 处理「revoke」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `revokeInviteRequest`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | number | 未标注 | json:id；Go: `int64` |
| `invite_id` | number | 未标注 | json:invite_id；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/revoke' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": 0,
  "invite_id": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`revoked`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "revoked": null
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/qr/revoke' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": 0,
  "invite_id": 0
}'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:273`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-qr-list"></a>

### GET `/qr/list` — list

| 字段 | 内容 |
| --- | --- |
| 接口名称 | list |
| HTTP 方法 | `GET` |
| 请求路径 | `/qr/list` |
| 业务模块 | 邀请与二维码 |
| 鉴权要求 | 旧 token 请求头（`/qr/*` 强制校验） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `qrAPI.GetInviteList` 处理「list」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `page` | query | string | 是（路径参数） / 见实现 | 查询参数 |
| `page_size` | query | string | 是（路径参数） / 见实现 | 查询参数 |
| `invite_type` | query | string | 是（路径参数） / 见实现 | 查询参数 |
| `status` | query | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/qr/list' \
  -H 'token: YOUR_AIM_TOKEN'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `inviteListResponse`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `list` | object[] | 未标注 | json:list；Go: `[]*pbqr.InviteCode` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "list": []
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

Handler 直接引用的错误符号：`servererrs.ErrArgs`、`servererrs.ErrInvalidInviteType`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/qr/list' \
  -H 'token: YOUR_AIM_TOKEN'
```

**关联接口**

二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。

**实现位置**

- Router：`internal/api/router.go:274`
- 测试：`internal/api/router_qr_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

