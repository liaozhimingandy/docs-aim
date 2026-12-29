---
title: "其他 API"
description: "其他模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 其他 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**24**。

隐私设置、第三方/JSSDK、日志、管理后台、统计与健康检查。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| GET | `/healthz` | 存活探针 | 无需鉴权 | [详情](#route-get-healthz) |
| GET | `/readyz` | 就绪探针 | 无需鉴权 | [详情](#route-get-readyz) |
| GET | `/third/prometheus` | prometheus | 无强制鉴权 | [详情](#route-get-third-prometheus) |
| POST | `/third/fcm_update_token` | fcm_update_token（FcmUpdateToken） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-third-fcm-update-token) |
| POST | `/third/set_app_badge` | set_app_badge（SetAppBadge） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-third-set-app-badge) |
| POST | `/third/logs/upload` | upload（UploadLogs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-third-logs-upload) |
| POST | `/third/logs/delete` | delete（DeleteLogs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-third-logs-delete) |
| POST | `/third/logs/search` | search（SearchLogs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-third-logs-search) |
| POST | `/privacy/get_stranger_msg_policy` | get_stranger_msg_policy（GetStrangerMsgPolicy） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-privacy-get-stranger-msg-policy) |
| POST | `/privacy/set_stranger_msg_policy` | set_stranger_msg_policy（SetStrangerMsgPolicy） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-privacy-set-stranger-msg-policy) |
| POST | `/privacy/get_stranger_msg_requests` | get_stranger_msg_requests（GetStrangerMsgRequests） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-privacy-get-stranger-msg-requests) |
| POST | `/privacy/respond_stranger_msg_request` | respond_stranger_msg_request（RespondStrangerMsgRequest） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-privacy-respond-stranger-msg-request) |
| POST | `/admin/users/:user_id/disable` | disable | 管理员：`ginAdminAuth` | [详情](#route-post-admin-users-user-id-disable) |
| POST | `/admin/users/:user_id/enable` | enable | 管理员：`ginAdminAuth` | [详情](#route-post-admin-users-user-id-enable) |
| GET | `/admin/users/:user_id/status` | status | 管理员：`ginAdminAuth` | [详情](#route-get-admin-users-user-id-status) |
| GET | `/admin/users/:user_id/ban-records` | ban-records | 管理员：`ginAdminAuth` | [详情](#route-get-admin-users-user-id-ban-records) |
| GET | `/admin/users/:user_id/sessions` | sessions | 管理员：`ginAdminAuth` | [详情](#route-get-admin-users-user-id-sessions) |
| POST | `/admin/users/:user_id/force-logout` | force-logout | 管理员：`ginAdminAuth` | [详情](#route-post-admin-users-user-id-force-logout) |
| POST | `/statistics/user/register` | register（UserRegisterCount） | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](#route-post-statistics-user-register) |
| POST | `/statistics/user/active` | active（GetActiveUser） | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](#route-post-statistics-user-active) |
| POST | `/statistics/group/create` | create（GroupCreateCount） | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](#route-post-statistics-group-create) |
| POST | `/statistics/group/active` | active（GetActiveGroup） | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](#route-post-statistics-group-active) |
| POST | `/jssdk/get_conversations` | get_conversations | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-jssdk-get-conversations) |
| POST | `/jssdk/get_active_conversations` | get_active_conversations | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-jssdk-get-active-conversations) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-get-healthz"></a>

### GET `/healthz` — 存活探针

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 存活探针 |
| HTTP 方法 | `GET` |
| 请求路径 | `/healthz` |
| 业务模块 | 其他 |
| 鉴权要求 | 无需鉴权（公开探针） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `healthAPI.Healthz` 处理「存活探针」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/healthz'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

该接口直接返回JSON（c.JSON 直接输出），不套用 JSON 业务对象。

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
curl -X GET \
  'https://api.aim.alsoapp.com/healthz'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:285`
- 测试：`internal/api/health_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-readyz"></a>

### GET `/readyz` — 就绪探针

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 就绪探针 |
| HTTP 方法 | `GET` |
| 请求路径 | `/readyz` |
| 业务模块 | 其他 |
| 鉴权要求 | 无需鉴权（公开探针） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `healthAPI.Readyz` 处理「就绪探针」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/readyz'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

该接口直接返回JSON（c.JSON 直接输出），不套用 JSON 业务对象。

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
curl -X GET \
  'https://api.aim.alsoapp.com/readyz'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:286`
- 测试：`internal/api/health_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-third-prometheus"></a>

### GET `/third/prometheus` — prometheus

| 字段 | 内容 |
| --- | --- |
| 接口名称 | prometheus |
| HTTP 方法 | `GET` |
| 请求路径 | `/third/prometheus` |
| 业务模块 | 其他 |
| 鉴权要求 | 无强制鉴权（GET 默认放行；带 token 仍会被尝试解析） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `t.GetPrometheus` 处理「prometheus」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/third/prometheus'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

该接口直接返回HTTP redirect (c.Redirect)，不套用 JSON 业务对象。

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
curl -X GET \
  'https://api.aim.alsoapp.com/third/prometheus'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:384`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-third-fcm-update-token"></a>

### POST `/third/fcm_update_token` — fcm_update_token（FcmUpdateToken）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | fcm_update_token（FcmUpdateToken） |
| HTTP 方法 | `POST` |
| 请求路径 | `/third/fcm_update_token` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.FcmUpdateToken`，完成「fcm_update_token（FcmUpdateToken）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `FcmUpdateTokenReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `platformID` | number | 未标注 | json:platformID；Go: `int32` |
| `fcmToken` | string | 未标注 | json:fcmToken；Go: `string` |
| `account` | string | 未标注 | json:account；Go: `string` |
| `expireTime` | number | 未标注 | json:expireTime；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/third/fcm_update_token' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platformID": 0,
  "fcmToken": "",
  "account": "",
  "expireTime": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `FcmUpdateTokenResp`。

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
  'https://api.aim.alsoapp.com/third/fcm_update_token' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platformID": 0,
  "fcmToken": "",
  "account": "",
  "expireTime": 0
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:385`
- gRPC：`third_party/aim-protocol/third`（`third.FcmUpdateToken`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-third-set-app-badge"></a>

### POST `/third/set_app_badge` — set_app_badge（SetAppBadge）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_app_badge（SetAppBadge） |
| HTTP 方法 | `POST` |
| 请求路径 | `/third/set_app_badge` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.SetAppBadge`，完成「set_app_badge（SetAppBadge）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SetAppBadgeReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `appUnreadCount` | number | 未标注 | json:appUnreadCount；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/third/set_app_badge' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "appUnreadCount": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SetAppBadgeResp`。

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
  'https://api.aim.alsoapp.com/third/set_app_badge' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "appUnreadCount": 0
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:386`
- gRPC：`third_party/aim-protocol/third`（`third.SetAppBadge`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-third-logs-upload"></a>

### POST `/third/logs/upload` — upload（UploadLogs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | upload（UploadLogs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/third/logs/upload` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.UploadLogs`，完成「upload（UploadLogs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `UploadLogsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `platform` | number | 未标注 | json:platform；Go: `int32` |
| `fileURLs` | object[] | 未标注 | json:fileURLs；Go: `[]*FileURL` |
| `appFramework` | string | 未标注 | json:appFramework；Go: `string` |
| `version` | string | 未标注 | json:version；Go: `string` |
| `ex` | string | 未标注 | json:ex；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/third/logs/upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platform": 0,
  "fileURLs": [],
  "appFramework": "",
  "version": "",
  "ex": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `UploadLogsResp`。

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
  'https://api.aim.alsoapp.com/third/logs/upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "platform": 0,
  "fileURLs": [],
  "appFramework": "",
  "version": "",
  "ex": ""
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:389`
- gRPC：`third_party/aim-protocol/third`（`third.UploadLogs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-third-logs-delete"></a>

### POST `/third/logs/delete` — delete（DeleteLogs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | delete（DeleteLogs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/third/logs/delete` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.DeleteLogs`，完成「delete（DeleteLogs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `DeleteLogsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `logIDs` | string[] | 未标注 | json:logIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/third/logs/delete' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "logIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `DeleteLogsResp`。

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
  'https://api.aim.alsoapp.com/third/logs/delete' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "logIDs": []
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:390`
- gRPC：`third_party/aim-protocol/third`（`third.DeleteLogs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-third-logs-search"></a>

### POST `/third/logs/search` — search（SearchLogs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | search（SearchLogs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/third/logs/search` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.SearchLogs`，完成「search（SearchLogs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SearchLogsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `keyword` | string | 未标注 | json:keyword；Go: `string` |
| `startTime` | number | 未标注 | json:startTime；Go: `int64` |
| `endTime` | number | 未标注 | json:endTime；Go: `int64` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/third/logs/search' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "keyword": "",
  "startTime": 0,
  "endTime": 0,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SearchLogsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `logsInfos` | object[] | 未标注 | json:logsInfos；Go: `[]*LogInfo` |
| `total` | number | 未标注 | json:total；Go: `uint32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "logsInfos": [],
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
  'https://api.aim.alsoapp.com/third/logs/search' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "keyword": "",
  "startTime": 0,
  "endTime": 0,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:391`
- gRPC：`third_party/aim-protocol/third`（`third.SearchLogs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-privacy-get-stranger-msg-policy"></a>

### POST `/privacy/get_stranger_msg_policy` — get_stranger_msg_policy（GetStrangerMsgPolicy）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_stranger_msg_policy（GetStrangerMsgPolicy） |
| HTTP 方法 | `POST` |
| 请求路径 | `/privacy/get_stranger_msg_policy` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `privacy.GetStrangerMsgPolicy`，完成「get_stranger_msg_policy（GetStrangerMsgPolicy）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getStrangerMsgPolicyReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/privacy/get_stranger_msg_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getStrangerMsgPolicyResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `policy` | number | 未标注 | json:policy；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "policy": 0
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
  'https://api.aim.alsoapp.com/privacy/get_stranger_msg_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": ""
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:473`
- gRPC：`third_party/aim-protocol/privacy`（`privacy.GetStrangerMsgPolicy`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-privacy-set-stranger-msg-policy"></a>

### POST `/privacy/set_stranger_msg_policy` — set_stranger_msg_policy（SetStrangerMsgPolicy）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_stranger_msg_policy（SetStrangerMsgPolicy） |
| HTTP 方法 | `POST` |
| 请求路径 | `/privacy/set_stranger_msg_policy` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `privacy.SetStrangerMsgPolicy`，完成「set_stranger_msg_policy（SetStrangerMsgPolicy）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `setStrangerMsgPolicyReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `policy` | number | 未标注 | json:policy；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/privacy/set_stranger_msg_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "policy": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `setStrangerMsgPolicyResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `policy` | number | 未标注 | json:policy；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "policy": 0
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
  'https://api.aim.alsoapp.com/privacy/set_stranger_msg_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "policy": 0
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:474`
- gRPC：`third_party/aim-protocol/privacy`（`privacy.SetStrangerMsgPolicy`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-privacy-get-stranger-msg-requests"></a>

### POST `/privacy/get_stranger_msg_requests` — get_stranger_msg_requests（GetStrangerMsgRequests）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_stranger_msg_requests（GetStrangerMsgRequests） |
| HTTP 方法 | `POST` |
| 请求路径 | `/privacy/get_stranger_msg_requests` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `privacy.GetStrangerMsgRequests`，完成「get_stranger_msg_requests（GetStrangerMsgRequests）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getStrangerMsgRequestsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `statuses` | number[] | 未标注 | json:statuses；Go: `[]int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/privacy/get_stranger_msg_requests' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "statuses": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getStrangerMsgRequestsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `requests` | object[] | 未标注 | json:requests；Go: `[]*StrangerMsgRequestInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "requests": []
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
  'https://api.aim.alsoapp.com/privacy/get_stranger_msg_requests' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "statuses": []
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:475`
- gRPC：`third_party/aim-protocol/privacy`（`privacy.GetStrangerMsgRequests`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-privacy-respond-stranger-msg-request"></a>

### POST `/privacy/respond_stranger_msg_request` — respond_stranger_msg_request（RespondStrangerMsgRequest）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | respond_stranger_msg_request（RespondStrangerMsgRequest） |
| HTTP 方法 | `POST` |
| 请求路径 | `/privacy/respond_stranger_msg_request` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `privacy.RespondStrangerMsgRequest`，完成「respond_stranger_msg_request（RespondStrangerMsgRequest）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `respondStrangerMsgRequestReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |
| `toUserID` | string | 未标注 | json:toUserID；Go: `string` |
| `handleResult` | number | 未标注 | json:handleResult；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/privacy/respond_stranger_msg_request' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": "",
  "handleResult": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `respondStrangerMsgRequestResp`。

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
  'https://api.aim.alsoapp.com/privacy/respond_stranger_msg_request' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "fromUserID": "",
  "toUserID": "",
  "handleResult": 0
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:476`
- gRPC：`third_party/aim-protocol/privacy`（`privacy.RespondStrangerMsgRequest`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-admin-users-user-id-disable"></a>

### POST `/admin/users/:user_id/disable` — disable

| 字段 | 内容 |
| --- | --- |
| 接口名称 | disable |
| HTTP 方法 | `POST` |
| 请求路径 | `/admin/users/:user_id/disable` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `adminAPI.DisableUser` 处理「disable」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

数据来源：`custom`，请求类型 `adminDisableReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `ban_type` | string | 未标注 | json:ban_type；Go: `string` |
| `expire_at` | string (RFC3339) | 未标注 | json:expire_at；Go: `*time.Time` |
| `request_id` | string | 未标注 | json:request_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/disable' \
  -H 'Content-Type: application/json' \
  -d '{
  "reason": "",
  "ban_type": "",
  "expire_at": "1970-01-01T00:00:00Z",
  "request_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`res`（未能解析到具体结构，请以 Handler 源码为准）。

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
  'https://api.aim.alsoapp.com/admin/users/{user_id}/disable' \
  -H 'Content-Type: application/json' \
  -d '{
  "reason": "",
  "ban_type": "",
  "expire_at": "1970-01-01T00:00:00Z",
  "request_id": ""
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:530`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-admin-users-user-id-enable"></a>

### POST `/admin/users/:user_id/enable` — enable

| 字段 | 内容 |
| --- | --- |
| 接口名称 | enable |
| HTTP 方法 | `POST` |
| 请求路径 | `/admin/users/:user_id/enable` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `adminAPI.EnableUser` 处理「enable」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

数据来源：`custom`，请求类型 `adminActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `request_id` | string | 未标注 | json:request_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/enable' \
  -H 'Content-Type: application/json' \
  -d '{
  "reason": "",
  "request_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`res`（未能解析到具体结构，请以 Handler 源码为准）。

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
  'https://api.aim.alsoapp.com/admin/users/{user_id}/enable' \
  -H 'Content-Type: application/json' \
  -d '{
  "reason": "",
  "request_id": ""
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:531`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-admin-users-user-id-status"></a>

### GET `/admin/users/:user_id/status` — status

| 字段 | 内容 |
| --- | --- |
| 接口名称 | status |
| HTTP 方法 | `GET` |
| 请求路径 | `/admin/users/:user_id/status` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `adminAPI.GetUserStatus` 处理「status」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/status'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`res`（未能解析到具体结构，请以 Handler 源码为准）。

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
curl -X GET \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/status'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:532`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-admin-users-user-id-ban-records"></a>

### GET `/admin/users/:user_id/ban-records` — ban-records

| 字段 | 内容 |
| --- | --- |
| 接口名称 | ban-records |
| HTTP 方法 | `GET` |
| 请求路径 | `/admin/users/:user_id/ban-records` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `adminAPI.GetBanRecords` 处理「ban-records」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `status` | query | string | 是（路径参数） / 见实现 | 查询参数 |
| `order` | query | string | 是（路径参数） / 见实现 | 查询参数 |
| `user_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/ban-records'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `adminBanRecordsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |
| `items` | object[] | 未标注 | json:items；Go: `[]*model.UserBanRecord` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "page": 0,
    "page_size": 0,
    "items": []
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
curl -X GET \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/ban-records'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:533`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-admin-users-user-id-sessions"></a>

### GET `/admin/users/:user_id/sessions` — sessions

| 字段 | 内容 |
| --- | --- |
| 接口名称 | sessions |
| HTTP 方法 | `GET` |
| 请求路径 | `/admin/users/:user_id/sessions` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `adminAPI.GetSessions` 处理「sessions」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/sessions'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `adminSessionsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `page_size` | number | 未标注 | json:page_size；Go: `int` |
| `items` | object[] | 未标注 | json:items；Go: `[]*model.UserSessionView` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "page": 0,
    "page_size": 0,
    "items": []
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
  'https://api.aim.alsoapp.com/admin/users/{user_id}/sessions'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:534`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-admin-users-user-id-force-logout"></a>

### POST `/admin/users/:user_id/force-logout` — force-logout

| 字段 | 内容 |
| --- | --- |
| 接口名称 | force-logout |
| HTTP 方法 | `POST` |
| 请求路径 | `/admin/users/:user_id/force-logout` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `adminAPI.ForceLogout` 处理「force-logout」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `user_id` | path | string | 是（路径参数） / 见实现 | 查询参数 |

数据来源：`custom`，请求类型 `adminActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `request_id` | string | 未标注 | json:request_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/admin/users/{user_id}/force-logout' \
  -H 'Content-Type: application/json' \
  -d '{
  "reason": "",
  "request_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 表达式：`res`（未能解析到具体结构，请以 Handler 源码为准）。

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
  'https://api.aim.alsoapp.com/admin/users/{user_id}/force-logout' \
  -H 'Content-Type: application/json' \
  -d '{
  "reason": "",
  "request_id": ""
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:535`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-statistics-user-register"></a>

### POST `/statistics/user/register` — register（UserRegisterCount）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | register（UserRegisterCount） |
| HTTP 方法 | `POST` |
| 请求路径 | `/statistics/user/register` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` + `ginRequireAdmin`（仅 `IMAdminUserID` 白名单管理员） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `user.UserRegisterCount`，完成「register（UserRegisterCount）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `userRegisterCountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `start` | number | 未标注 | json:start；Go: `int64` |
| `end` | number | 未标注 | json:end；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/statistics/user/register' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `userRegisterCountResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `before` | number | 未标注 | json:before；Go: `int64` |
| `count` | object | 未标注 | json:count；Go: `map[string]int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "before": 0,
    "count": {}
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
  'https://api.aim.alsoapp.com/statistics/user/register' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:543`
- gRPC：`third_party/aim-protocol/user`（`user.UserRegisterCount`）
- 测试：`internal/api/admin_stats_authz_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-statistics-user-active"></a>

### POST `/statistics/user/active` — active（GetActiveUser）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | active（GetActiveUser） |
| HTTP 方法 | `POST` |
| 请求路径 | `/statistics/user/active` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` + `ginRequireAdmin`（仅 `IMAdminUserID` 白名单管理员） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.GetActiveUser`，完成「active（GetActiveUser）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetActiveUserReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `start` | number | 未标注 | json:start；Go: `int64` |
| `end` | number | 未标注 | json:end；Go: `int64` |
| `ase` | boolean | 未标注 | json:ase；Go: `bool` |
| `group` | boolean | 未标注 | json:group；Go: `bool` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/statistics/user/active' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0,
  "ase": false,
  "group": false,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetActiveUserResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `msgCount` | number | 未标注 | json:msgCount；Go: `int64` |
| `userCount` | number | 未标注 | json:userCount；Go: `int64` |
| `dateCount` | object | 未标注 | json:dateCount；Go: `map[string]int64` |
| `users` | object[] | 未标注 | json:users；Go: `[]*ActiveUser` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "msgCount": 0,
    "userCount": 0,
    "dateCount": {},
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
  'https://api.aim.alsoapp.com/statistics/user/active' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0,
  "ase": false,
  "group": false,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:544`
- gRPC：`third_party/aim-protocol/msg`（`msg.GetActiveUser`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-statistics-group-create"></a>

### POST `/statistics/group/create` — create（GroupCreateCount）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create（GroupCreateCount） |
| HTTP 方法 | `POST` |
| 请求路径 | `/statistics/group/create` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` + `ginRequireAdmin`（仅 `IMAdminUserID` 白名单管理员） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GroupCreateCount`，完成「create（GroupCreateCount）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GroupCreateCountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `start` | number | 未标注 | json:start；Go: `int64` |
| `end` | number | 未标注 | json:end；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/statistics/group/create' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GroupCreateCountResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `before` | number | 未标注 | json:before；Go: `int64` |
| `count` | object | 未标注 | json:count；Go: `map[string]int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "before": 0,
    "count": {}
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
  'https://api.aim.alsoapp.com/statistics/group/create' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:545`
- gRPC：`third_party/aim-protocol/group`（`group.GroupCreateCount`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-statistics-group-active"></a>

### POST `/statistics/group/active` — active（GetActiveGroup）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | active（GetActiveGroup） |
| HTTP 方法 | `POST` |
| 请求路径 | `/statistics/group/active` |
| 业务模块 | 其他 |
| 鉴权要求 | 管理员：`ginAdminAuth` + `ginRequireAdmin`（仅 `IMAdminUserID` 白名单管理员） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `msg.GetActiveGroup`，完成「active（GetActiveGroup）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetActiveGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `start` | number | 未标注 | json:start；Go: `int64` |
| `end` | number | 未标注 | json:end；Go: `int64` |
| `ase` | boolean | 未标注 | json:ase；Go: `bool` |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/statistics/group/active' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0,
  "ase": false,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetActiveGroupResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `msgCount` | number | 未标注 | json:msgCount；Go: `int64` |
| `groupCount` | number | 未标注 | json:groupCount；Go: `int64` |
| `dateCount` | object | 未标注 | json:dateCount；Go: `map[string]int64` |
| `groups` | object[] | 未标注 | json:groups；Go: `[]*ActiveGroup` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "msgCount": 0,
    "groupCount": 0,
    "dateCount": {},
    "groups": []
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
  'https://api.aim.alsoapp.com/statistics/group/active' \
  -H 'Content-Type: application/json' \
  -d '{
  "start": 0,
  "end": 0,
  "ase": false,
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  }
}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:546`
- gRPC：`third_party/aim-protocol/msg`（`msg.GetActiveGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-jssdk-get-conversations"></a>

### POST `/jssdk/get_conversations` — get_conversations

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_conversations |
| HTTP 方法 | `POST` |
| 请求路径 | `/jssdk/get_conversations` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `j.GetConversations` 处理「get_conversations」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/jssdk/get_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

未自动解析到响应结构；Handler：`internal/api/*.go:`。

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
  'https://api.aim.alsoapp.com/jssdk/get_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:553`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-jssdk-get-active-conversations"></a>

### POST `/jssdk/get_active_conversations` — get_active_conversations

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_active_conversations |
| HTTP 方法 | `POST` |
| 请求路径 | `/jssdk/get_active_conversations` |
| 业务模块 | 其他 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `j.GetActiveConversations` 处理「get_active_conversations」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/jssdk/get_active_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

未自动解析到响应结构；Handler：`internal/api/*.go:`。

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
  'https://api.aim.alsoapp.com/jssdk/get_active_conversations' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。

**实现位置**

- Router：`internal/api/router.go:554`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

