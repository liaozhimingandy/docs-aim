---
title: "认证与登录 API"
description: "认证与登录模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 认证与登录 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**19**。

Logto 登录换取 AIM Token、Token 刷新、旧 token 兼容接口、设备会话与退出登录。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/auth/get_admin_token` | 获取管理员 Token（旧接口） | 接口自有凭据 | [详情](#route-post-auth-get-admin-token) |
| POST | `/auth/get_user_token` | 获取用户 Token（旧接口） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-auth-get-user-token) |
| POST | `/auth/parse_token` | 解析 Token（旧接口） | 接口自有凭据 | [详情](#route-post-auth-parse-token) |
| POST | `/auth/force_logout` | 强制下线用户（旧接口） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-auth-force-logout) |
| POST | `/auth/logto/exchange` | Logto 登录换取 AIM Token | Logto Access Token | [详情](#route-post-auth-logto-exchange) |
| POST | `/auth/token/refresh` | 刷新 AIM Token | Refresh Token | [详情](#route-post-auth-token-refresh) |
| POST | `/auth/qr/create` | create | 二维码登录自有凭据 | [详情](#route-post-auth-qr-create) |
| POST | `/auth/qr/poll` | poll | 二维码登录自有凭据 | [详情](#route-post-auth-qr-poll) |
| POST | `/auth/qr/cancel` | cancel | 二维码登录自有凭据 | [详情](#route-post-auth-qr-cancel) |
| POST | `/auth/qr/scan` | scan | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-qr-scan) |
| POST | `/auth/qr/confirm` | confirm | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-qr-confirm) |
| GET | `/auth/devices` | 获取已登录设备列表 | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-get-auth-devices) |
| GET | `/auth/devices/events` | events | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-get-auth-devices-events) |
| POST | `/auth/devices/revoke-others` | revoke-others | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-devices-revoke-others) |
| POST | `/auth/devices/:device_id/revoke` | 剔除指定登录设备 | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-devices-device-id-revoke) |
| POST | `/auth/logout` | 退出当前登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-logout) |
| POST | `/auth/logout-all` | logout-all | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-logout-all) |
| GET | `/auth/settings` | 获取账户安全设置 | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-get-auth-settings) |
| POST | `/auth/settings` | 更新账户安全设置 | AIM Access Token：`Authorization: Bearer <token>` | [详情](#route-post-auth-settings) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-auth-get-admin-token"></a>

### POST `/auth/get_admin_token` — 获取管理员 Token（旧接口）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取管理员 Token（旧接口） |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/get_admin_token` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 接口自有凭据（无 AIM Token 中间件） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `auth.GetAdminToken`，完成「获取管理员 Token（旧接口）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getAdminTokenReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `secret` | string | 未标注 | json:secret；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/get_admin_token' \
  -H 'Content-Type: application/json' \
  -d '{
  "secret": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getAdminTokenResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `token` | string | 未标注 | json:token；Go: `string` |
| `expireTimeSeconds` | number | 未标注 | json:expireTimeSeconds；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "token": "",
    "expireTimeSeconds": 0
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
  'https://api.aim.alsoapp.com/auth/get_admin_token' \
  -H 'Content-Type: application/json' \
  -d '{
  "secret": "",
  "userID": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:225`
- gRPC：`third_party/aim-protocol/auth`（`auth.GetAdminToken`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-get-user-token"></a>

### POST `/auth/get_user_token` — 获取用户 Token（旧接口）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取用户 Token（旧接口） |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/get_user_token` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `auth.GetUserToken`，完成「获取用户 Token（旧接口）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getUserTokenReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `platformID` | number | 未标注 | json:platformID；Go: `int32` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/get_user_token' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platformID": 0,
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getUserTokenResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `token` | string | 未标注 | json:token；Go: `string` |
| `expireTimeSeconds` | number | 未标注 | json:expireTimeSeconds；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "token": "",
    "expireTimeSeconds": 0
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
  'https://api.aim.alsoapp.com/auth/get_user_token' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platformID": 0,
  "userID": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:226`
- gRPC：`third_party/aim-protocol/auth`（`auth.GetUserToken`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-parse-token"></a>

### POST `/auth/parse_token` — 解析 Token（旧接口）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 解析 Token（旧接口） |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/parse_token` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 接口自有凭据（无 AIM Token 中间件） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `auth.ParseToken`，完成「解析 Token（旧接口）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `parseTokenReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `token` | string | 未标注 | json:token；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/parse_token' \
  -H 'Content-Type: application/json' \
  -d '{
  "token": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `parseTokenResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `platformID` | number | 未标注 | json:platformID；Go: `int32` |
| `expireTimeSeconds` | number | 未标注 | json:expireTimeSeconds；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "userID": "",
    "platformID": 0,
    "expireTimeSeconds": 0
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
  'https://api.aim.alsoapp.com/auth/parse_token' \
  -H 'Content-Type: application/json' \
  -d '{
  "token": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:227`
- gRPC：`third_party/aim-protocol/auth`（`auth.ParseToken`）
- 测试：`internal/api/health_test.go`、`internal/api/router_qr_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-force-logout"></a>

### POST `/auth/force_logout` — 强制下线用户（旧接口）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 强制下线用户（旧接口） |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/force_logout` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `auth.ForceLogout`，完成「强制下线用户（旧接口）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `forceLogoutReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `platformID` | number | 未标注 | json:platformID；Go: `int32` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/force_logout' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platformID": 0,
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `forceLogoutResp`。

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
  'https://api.aim.alsoapp.com/auth/force_logout' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platformID": 0,
  "userID": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:228`
- gRPC：`third_party/aim-protocol/auth`（`auth.ForceLogout`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-logto-exchange"></a>

### POST `/auth/logto/exchange` — Logto 登录换取 AIM Token

| 字段 | 内容 |
| --- | --- |
| 接口名称 | Logto 登录换取 AIM Token |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/logto/exchange` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | Logto Access Token（接口内校验，不走 AIM Token 头） |
| SDK 对应方法 | `auth.loginWithLogto` / `auth.setTokens`（见 SDK 登录示例） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.ExchangeLogto` 处理「Logto 登录换取 AIM Token」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `exchangeReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `device_id` | string | 未标注 | json:device_id；Go: `string` |
| `device_type` | string | 未标注 | json:device_type；Go: `string` |
| `device_name` | string | 未标注 | json:device_name；Go: `string` |
| `platform` | string | 未标注 | json:platform；Go: `string` |
| `os_version` | string | 未标注 | json:os_version；Go: `string` |
| `app_version` | string | 未标注 | json:app_version；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/logto/exchange' \
  -H 'Content-Type: application/json' \
  -d '{
  "device_id": "",
  "device_type": "",
  "device_name": "",
  "platform": "",
  "os_version": "",
  "app_version": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `tokenResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `user_id` | string | 未标注 | json:user_id；Go: `string` |
| `device_id` | string | 未标注 | json:device_id；Go: `string` |
| `access_token` | string | 未标注 | json:access_token；Go: `string` |
| `refresh_token` | string | 未标注 | json:refresh_token；Go: `string` |
| `token_type` | string | 未标注 | json:token_type；Go: `string` |
| `expires_in` | number | 未标注 | json:expires_in；Go: `int` |
| `refresh_expires_in` | number | 未标注 | json:refresh_expires_in；Go: `int` |
| `platform` | string | 未标注 | json:platform；Go: `string` |
| `nickname` | string | 未标注 | json:nickname；Go: `string` |
| `face_url` | string | 未标注 | json:face_url；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "user_id": "",
    "device_id": "",
    "access_token": "",
    "refresh_token": "",
    "token_type": "",
    "expires_in": 0,
    "refresh_expires_in": 0,
    "platform": "",
    "nickname": "",
    "face_url": ""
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/logto/exchange' \
  -H 'Content-Type: application/json' \
  -d '{
  "device_id": "",
  "device_type": "",
  "device_name": "",
  "platform": "",
  "os_version": "",
  "app_version": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:242`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-token-refresh"></a>

### POST `/auth/token/refresh` — 刷新 AIM Token

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 刷新 AIM Token |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/token/refresh` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | Refresh Token（请求体 `refresh_token`，不走 AIM Token 头） |
| SDK 对应方法 | `auth.refreshToken` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.RefreshToken` 处理「刷新 AIM Token」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `refreshReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `refresh_token` | string | 未标注 | json:refresh_token；Go: `string` |
| `device_id` | string | 未标注 | json:device_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/token/refresh' \
  -H 'Content-Type: application/json' \
  -d '{
  "refresh_token": "",
  "device_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `tokenResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `user_id` | string | 未标注 | json:user_id；Go: `string` |
| `device_id` | string | 未标注 | json:device_id；Go: `string` |
| `access_token` | string | 未标注 | json:access_token；Go: `string` |
| `refresh_token` | string | 未标注 | json:refresh_token；Go: `string` |
| `token_type` | string | 未标注 | json:token_type；Go: `string` |
| `expires_in` | number | 未标注 | json:expires_in；Go: `int` |
| `refresh_expires_in` | number | 未标注 | json:refresh_expires_in；Go: `int` |
| `platform` | string | 未标注 | json:platform；Go: `string` |
| `nickname` | string | 未标注 | json:nickname；Go: `string` |
| `face_url` | string | 未标注 | json:face_url；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "user_id": "",
    "device_id": "",
    "access_token": "",
    "refresh_token": "",
    "token_type": "",
    "expires_in": 0,
    "refresh_expires_in": 0,
    "platform": "",
    "nickname": "",
    "face_url": ""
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
  'https://api.aim.alsoapp.com/auth/token/refresh' \
  -H 'Content-Type: application/json' \
  -d '{
  "refresh_token": "",
  "device_id": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:243`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-qr-create"></a>

### POST `/auth/qr/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/qr/create` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 二维码登录自有凭据（`poll_secret` 等，不走 AIM Token 头） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.QRCreate` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `qrCreateReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `device_id` | string | 未标注 | json:device_id；Go: `string` |
| `device_type` | string | 未标注 | json:device_type；Go: `string` |
| `device_name` | string | 未标注 | json:device_name；Go: `string` |
| `platform` | string | 未标注 | json:platform；Go: `string` |
| `os_version` | string | 未标注 | json:os_version；Go: `string` |
| `app_version` | string | 未标注 | json:app_version；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/create' \
  -H 'Content-Type: application/json' \
  -d '{
  "device_id": "",
  "device_type": "",
  "device_name": "",
  "platform": "",
  "os_version": "",
  "app_version": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `qrCreateResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `qr_login_id` | string | 未标注 | json:qr_login_id；Go: `string` |
| `qr_code` | string | 未标注 | json:qr_code；Go: `string` |
| `expires_in` | number | 未标注 | json:expires_in；Go: `int` |
| `poll_interval` | number | 未标注 | json:poll_interval；Go: `int` |
| `poll_secret` | string | 未标注 | json:poll_secret；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "qr_login_id": "",
    "qr_code": "",
    "expires_in": 0,
    "poll_interval": 0,
    "poll_secret": ""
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
  'https://api.aim.alsoapp.com/auth/qr/create' \
  -H 'Content-Type: application/json' \
  -d '{
  "device_id": "",
  "device_type": "",
  "device_name": "",
  "platform": "",
  "os_version": "",
  "app_version": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:244`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-qr-poll"></a>

### POST `/auth/qr/poll` — poll

| 字段 | 内容 |
| --- | --- |
| 接口名称 | poll |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/qr/poll` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 二维码登录自有凭据（`poll_secret` 等，不走 AIM Token 头） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.QRPoll` 处理「poll」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `qrPollReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `qr_login_id` | string | 未标注 | json:qr_login_id；Go: `string` |
| `poll_secret` | string | 未标注 | json:poll_secret；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/poll' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_login_id": "",
  "poll_secret": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `qrPollResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 未标注 | json:status；Go: `string` |
| `message` | string | 未标注 | json:message；Go: `string` |
| `login` | object | 未标注 | json:login；Go: `*tokenResp` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": "",
    "message": "",
    "login": {
      "user_id": "",
      "device_id": "",
      "access_token": "",
      "refresh_token": "",
      "token_type": "",
      "expires_in": 0,
      "refresh_expires_in": 0,
      "platform": "",
      "nickname": "",
      "face_url": ""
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
  'https://api.aim.alsoapp.com/auth/qr/poll' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_login_id": "",
  "poll_secret": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:245`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-qr-cancel"></a>

### POST `/auth/qr/cancel` — cancel

| 字段 | 内容 |
| --- | --- |
| 接口名称 | cancel |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/qr/cancel` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | 二维码登录自有凭据（`poll_secret` 等，不走 AIM Token 头） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.QRCancel` 处理「cancel」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `qrCancelReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `qr_login_id` | string | 未标注 | json:qr_login_id；Go: `string` |
| `poll_secret` | string | 未标注 | json:poll_secret；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/cancel' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_login_id": "",
  "poll_secret": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `qrStatusResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 未标注 | json:status；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": ""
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
  'https://api.aim.alsoapp.com/auth/qr/cancel' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_login_id": "",
  "poll_secret": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:246`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-qr-scan"></a>

### POST `/auth/qr/scan` — scan

| 字段 | 内容 |
| --- | --- |
| 接口名称 | scan |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/qr/scan` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.QRScan` 处理「scan」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `qrScanReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `qr_code` | string | 未标注 | json:qr_code；Go: `string` |
| `ticket` | string | 未标注 | json:ticket；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/scan' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_code": "",
  "ticket": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `qrScanResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `qr_login_id` | string | 未标注 | json:qr_login_id；Go: `string` |
| `status` | string | 未标注 | json:status；Go: `string` |
| `device_type` | string | 未标注 | json:device_type；Go: `string` |
| `device_name` | string | 未标注 | json:device_name；Go: `string` |
| `platform` | string | 未标注 | json:platform；Go: `string` |
| `ip` | string | 未标注 | json:ip；Go: `string` |
| `created_at` | string | 未标注 | json:created_at；Go: `string` |
| `expires_at` | string | 未标注 | json:expires_at；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "qr_login_id": "",
    "status": "",
    "device_type": "",
    "device_name": "",
    "platform": "",
    "ip": "",
    "created_at": "",
    "expires_at": ""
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/scan' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_code": "",
  "ticket": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:251`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-qr-confirm"></a>

### POST `/auth/qr/confirm` — confirm

| 字段 | 内容 |
| --- | --- |
| 接口名称 | confirm |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/qr/confirm` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.QRConfirm` 处理「confirm」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `qrConfirmReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `qr_login_id` | string | 未标注 | json:qr_login_id；Go: `string` |
| `action` | string | 未标注 | json:action；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/confirm' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_login_id": "",
  "action": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `qrStatusResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `status` | string | 未标注 | json:status；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "status": ""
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/qr/confirm' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "qr_login_id": "",
  "action": ""
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:252`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-auth-devices"></a>

### GET `/auth/devices` — 获取已登录设备列表

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取已登录设备列表 |
| HTTP 方法 | `GET` |
| 请求路径 | `/auth/devices` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.Devices` 处理「获取已登录设备列表」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/auth/devices' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `deviceListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `devices` | object[] | 未标注 | json:devices；Go: `[]deviceItem` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "devices": []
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/auth/devices' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:253`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-auth-devices-events"></a>

### GET `/auth/devices/events` — events

| 字段 | 内容 |
| --- | --- |
| 接口名称 | events |
| HTTP 方法 | `GET` |
| 请求路径 | `/auth/devices/events` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.DeviceEvents` 处理「events」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `since_ms` | query | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/auth/devices/events' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `anonymous`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `events` | object[] | 未标注 | json:events；Go: `[]model.DeviceEvent` |
| `server_time` | number | 未标注 | json:server_time；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "events": [],
    "server_time": 0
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`、`servererrs.ErrArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/auth/devices/events' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:254`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-devices-revoke-others"></a>

### POST `/auth/devices/revoke-others` — revoke-others

| 字段 | 内容 |
| --- | --- |
| 接口名称 | revoke-others |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/devices/revoke-others` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.LogoutOtherDevices` 处理「revoke-others」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/devices/revoke-others' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`revoked_devices`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "revoked_devices": null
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/devices/revoke-others' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:255`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-devices-device-id-revoke"></a>

### POST `/auth/devices/:device_id/revoke` — 剔除指定登录设备

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 剔除指定登录设备 |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/devices/:device_id/revoke` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.RevokeDevice` 处理「剔除指定登录设备」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `device_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/devices/{device_id}/revoke' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`device_id`、`status`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "device_id": null,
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/devices/{device_id}/revoke' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:256`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-logout"></a>

### POST `/auth/logout` — 退出当前登录

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 退出当前登录 |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/logout` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.Logout` 处理「退出当前登录」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/logout' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/logout' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:257`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-logout-all"></a>

### POST `/auth/logout-all` — logout-all

| 字段 | 内容 |
| --- | --- |
| 接口名称 | logout-all |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/logout-all` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.LogoutAll` 处理「logout-all」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/logout-all' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `logoutAllResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `revoked_sessions` | number | 未标注 | json:revoked_sessions；Go: `int` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "revoked_sessions": 0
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/logout-all' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:258`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-auth-settings"></a>

### GET `/auth/settings` — 获取账户安全设置

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取账户安全设置 |
| HTTP 方法 | `GET` |
| 请求路径 | `/auth/settings` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.GetSettings` 处理「获取账户安全设置」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/auth/settings' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`doc`（未能解析到具体结构，请以 Handler 源码为准）。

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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/auth/settings' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:259`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-auth-settings"></a>

### POST `/auth/settings` — 更新账户安全设置

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 更新账户安全设置 |
| HTTP 方法 | `POST` |
| 请求路径 | `/auth/settings` |
| 业务模块 | 认证与登录 |
| 鉴权要求 | AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `authn.UpdateSettings` 处理「更新账户安全设置」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `settingsPayload`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `values` | object | 未标注 | json:values；Go: `map[string]any` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/settings' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "values": {}
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`doc`（未能解析到具体结构，请以 Handler 源码为准）。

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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/auth/settings' \
  -H 'Authorization: Bearer YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "values": {}
}'
```

**关联接口**

登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。

**实现位置**

- Router：`internal/api/router.go:260`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 `requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

