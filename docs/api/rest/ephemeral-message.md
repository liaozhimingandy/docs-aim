---
title: "阅后即焚 API"
description: "阅后即焚模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 阅后即焚 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**6**。

阅后即焚策略配置、发送/状态查询、一次性查看与生命周期事件。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/msg/ephemeral/get_policy` | get_policy | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-ephemeral-get-policy) |
| POST | `/msg/ephemeral/set_policy` | set_policy | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-ephemeral-set-policy) |
| POST | `/msg/ephemeral/read` | read | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-ephemeral-read) |
| POST | `/msg/ephemeral/get_status` | get_status | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-ephemeral-get-status) |
| POST | `/msg/ephemeral/open_view_once` | open_view_once | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-ephemeral-open-view-once) |
| POST | `/msg/ephemeral/view_once_status` | view_once_status | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-ephemeral-view-once-status) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-msg-ephemeral-get-policy"></a>

### POST `/msg/ephemeral/get_policy` — get_policy

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_policy |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/ephemeral/get_policy` |
| 业务模块 | 阅后即焚 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `eph.GetPolicy` 处理「get_policy」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ephemeralConversationReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/ephemeral/get_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`policy`、`server_time`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "policy": null,
    "server_time": null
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
  'https://api.aim.alsoapp.com/msg/ephemeral/get_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": ""
}'
```

**关联接口**

阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。

**实现位置**

- Router：`internal/api/router.go:442`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-ephemeral-set-policy"></a>

### POST `/msg/ephemeral/set_policy` — set_policy

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_policy |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/ephemeral/set_policy` |
| 业务模块 | 阅后即焚 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `eph.SetPolicy` 处理「set_policy」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ephemeralPolicySetReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |
| `mode` | string | 未标注 | json:mode；Go: `string` |
| `duration_seconds` | number | 未标注 | json:duration_seconds；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/ephemeral/set_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "mode": "",
  "duration_seconds": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`policy`、`server_time`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "policy": null,
    "server_time": null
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
  'https://api.aim.alsoapp.com/msg/ephemeral/set_policy' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "mode": "",
  "duration_seconds": 0
}'
```

**关联接口**

阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。

**实现位置**

- Router：`internal/api/router.go:443`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-ephemeral-read"></a>

### POST `/msg/ephemeral/read` — read

| 字段 | 内容 |
| --- | --- |
| 接口名称 | read |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/ephemeral/read` |
| 业务模块 | 阅后即焚 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `eph.MarkRead` 处理「read」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ephemeralMessagesReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |
| `message_ids` | string[] | 未标注 | json:message_ids；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/ephemeral/read' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_ids": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`lifecycles`、`server_time`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "lifecycles": null,
    "server_time": null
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
  'https://api.aim.alsoapp.com/msg/ephemeral/read' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_ids": []
}'
```

**关联接口**

阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。

**实现位置**

- Router：`internal/api/router.go:444`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-ephemeral-get-status"></a>

### POST `/msg/ephemeral/get_status` — get_status

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_status |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/ephemeral/get_status` |
| 业务模块 | 阅后即焚 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `eph.GetStatus` 处理「get_status」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ephemeralMessagesReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |
| `message_ids` | string[] | 未标注 | json:message_ids；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/ephemeral/get_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_ids": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`lifecycles`、`server_time`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "lifecycles": null,
    "server_time": null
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
  'https://api.aim.alsoapp.com/msg/ephemeral/get_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_ids": []
}'
```

**关联接口**

阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。

**实现位置**

- Router：`internal/api/router.go:445`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-ephemeral-open-view-once"></a>

### POST `/msg/ephemeral/open_view_once` — open_view_once

| 字段 | 内容 |
| --- | --- |
| 接口名称 | open_view_once |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/ephemeral/open_view_once` |
| 业务模块 | 阅后即焚 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `eph.OpenViewOnce` 处理「open_view_once」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ephemeralViewOnceReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |
| `message_id` | string | 未标注 | json:message_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/ephemeral/open_view_once' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`content`、`opened_at`、`expires_at`、`server_time`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "content": null,
    "opened_at": null,
    "expires_at": null,
    "server_time": null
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
  'https://api.aim.alsoapp.com/msg/ephemeral/open_view_once' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_id": ""
}'
```

**关联接口**

阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。

**实现位置**

- Router：`internal/api/router.go:446`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-ephemeral-view-once-status"></a>

### POST `/msg/ephemeral/view_once_status` — view_once_status

| 字段 | 内容 |
| --- | --- |
| 接口名称 | view_once_status |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/ephemeral/view_once_status` |
| 业务模块 | 阅后即焚 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `eph.ViewOnceStatus` 处理「view_once_status」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `ephemeralViewOnceReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversation_id` | string | 未标注 | json:conversation_id；Go: `string` |
| `message_id` | string | 未标注 | json:message_id；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/ephemeral/view_once_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_id": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`views`、`server_time`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "views": null,
    "server_time": null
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
  'https://api.aim.alsoapp.com/msg/ephemeral/view_once_status' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversation_id": "",
  "message_id": ""
}'
```

**关联接口**

阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。

**实现位置**

- Router：`internal/api/router.go:447`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

