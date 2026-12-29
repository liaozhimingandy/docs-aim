---
title: "RTC API"
description: "RTC模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# RTC API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**21**。

单聊/群聊通话信令、LiveKit Token、群通话状态与 Webhook。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/rtc/start_call` | start_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-start-call) |
| POST | `/rtc/accept_call` | accept_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-accept-call) |
| POST | `/rtc/reject_call` | reject_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-reject-call) |
| POST | `/rtc/cancel_call` | cancel_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-cancel-call) |
| POST | `/rtc/end_call` | end_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-end-call) |
| POST | `/rtc/get_call_state` | get_call_state | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-get-call-state) |
| POST | `/rtc/get_incoming_calls` | get_incoming_calls | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-get-incoming-calls) |
| POST | `/rtc/get_token` | get_token | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-get-token) |
| POST | `/rtc/group/start_call` | start_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-start-call) |
| POST | `/rtc/group/invite` | invite | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-invite) |
| POST | `/rtc/group/accept_call` | accept_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-accept-call) |
| POST | `/rtc/group/reject_call` | reject_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-reject-call) |
| POST | `/rtc/group/join_call` | join_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-join-call) |
| POST | `/rtc/group/leave_call` | leave_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-leave-call) |
| POST | `/rtc/group/end_call` | end_call | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-end-call) |
| POST | `/rtc/group/remove_member` | remove_member | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-remove-member) |
| POST | `/rtc/group/get_call_state` | get_call_state | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-get-call-state) |
| POST | `/rtc/group/get_participants` | get_participants | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-get-participants) |
| POST | `/rtc/group/get_incoming_calls` | get_incoming_calls | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-get-incoming-calls) |
| POST | `/rtc/group/report_connection` | report_connection | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-rtc-group-report-connection) |
| POST | `/rtc/webhook/livekit` | LiveKit Webhook 回调 | LiveKit Webhook JWT | [详情](#route-post-rtc-webhook-livekit) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-rtc-start-call"></a>

### POST `/rtc/start_call` — start_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | start_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/start_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `rtc.startCall` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.StartCall` 处理「start_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `startCallReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `calleeID` | string | 未标注 | json:calleeID；Go: `string` |
| `callType` | number | 未标注 | json:callType；Go: `int16` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/start_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "calleeID": "",
  "callType": 0,
  "deviceID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/start_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "calleeID": "",
  "callType": 0,
  "deviceID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:498`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-accept-call"></a>

### POST `/rtc/accept_call` — accept_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | accept_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/accept_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.AcceptCall` 处理「accept_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `callActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/accept_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`join`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "join": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/accept_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:499`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-reject-call"></a>

### POST `/rtc/reject_call` — reject_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | reject_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/reject_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.RejectCall` 处理「reject_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `callActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | 通话 ID（必填，rtc.go simpleAction 校验）；json:callID；Go: `string` |
| `deviceID` | string | 未标注 | 设备 ID；json:deviceID；Go: `string` |
| `reason` | string | 未标注 | 拒接原因；json:reason；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/reject_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `CallActionViewResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `call` | object | 未标注 | 通话视图，含 callID、callType、callerID、calleeID、state、endReason、createTime、updateTime、answeredTime、endTime 等（rtc.go CallView）；json:call；Go: `rtc.CallView` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": {
      "callID": "",
      "roomName": "",
      "callType": 0,
      "callerID": "",
      "calleeID": "",
      "callerDevice": "",
      "calleeDevice": "",
      "state": 0,
      "endReason": "",
      "createTime": 0,
      "updateTime": 0,
      "answeredTime": 0,
      "endTime": 0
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
  'https://api.aim.alsoapp.com/rtc/reject_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:500`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-cancel-call"></a>

### POST `/rtc/cancel_call` — cancel_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | cancel_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/cancel_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.CancelCall` 处理「cancel_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `callActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | 通话 ID（必填）；json:callID；Go: `string` |
| `deviceID` | string | 未标注 | 设备 ID；json:deviceID；Go: `string` |
| `reason` | string | 未标注 | 取消原因；json:reason；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/cancel_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `CallActionViewResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `call` | object | 未标注 | 通话视图（rtc.go CallView），字段同上；json:call；Go: `rtc.CallView` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": {
      "callID": "",
      "roomName": "",
      "callType": 0,
      "callerID": "",
      "calleeID": "",
      "callerDevice": "",
      "calleeDevice": "",
      "state": 0,
      "endReason": "",
      "createTime": 0,
      "updateTime": 0,
      "answeredTime": 0,
      "endTime": 0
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
  'https://api.aim.alsoapp.com/rtc/cancel_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:501`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-end-call"></a>

### POST `/rtc/end_call` — end_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | end_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/end_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.EndCall` 处理「end_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `callActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | 通话 ID（必填）；json:callID；Go: `string` |
| `deviceID` | string | 未标注 | 设备 ID；json:deviceID；Go: `string` |
| `reason` | string | 未标注 | 挂断原因；json:reason；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/end_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `CallActionViewResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `call` | object | 未标注 | 通话视图（rtc.go CallView），字段同上；json:call；Go: `rtc.CallView` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": {
      "callID": "",
      "roomName": "",
      "callType": 0,
      "callerID": "",
      "calleeID": "",
      "callerDevice": "",
      "calleeDevice": "",
      "state": 0,
      "endReason": "",
      "createTime": 0,
      "updateTime": 0,
      "answeredTime": 0,
      "endTime": 0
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
  'https://api.aim.alsoapp.com/rtc/end_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:502`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-get-call-state"></a>

### POST `/rtc/get_call_state` — get_call_state

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_call_state |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/get_call_state` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.GetCallState` 处理「get_call_state」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `callStateReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/get_call_state' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/get_call_state' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:503`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-get-incoming-calls"></a>

### POST `/rtc/get_incoming_calls` — get_incoming_calls

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incoming_calls |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/get_incoming_calls` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.ListIncoming` 处理「get_incoming_calls」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/get_incoming_calls' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`calls`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "calls": null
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
  'https://api.aim.alsoapp.com/rtc/get_incoming_calls' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:504`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-get-token"></a>

### POST `/rtc/get_token` — get_token

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_token |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/get_token` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `rtc.media.getToken` / `rtc.media.connect` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.GetToken` 处理「get_token」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `callActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/get_token' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `rtc.JoinToken`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | 通话 ID（internal/rtc/token.go JoinToken）；json:callID；Go: `string` |
| `roomName` | string | 未标注 | LiveKit 房间名；json:roomName；Go: `string` |
| `identity` | string | 未标注 | 媒体身份标识；json:identity；Go: `string` |
| `url` | string | 未标注 | LiveKit 服务地址（客户端媒体连接使用）；json:url；Go: `string` |
| `token` | string | 未标注 | LiveKit JWT，用于建立媒体连接；json:token；Go: `string` |
| `expiresAt` | number | 未标注 | Token 过期时间戳（毫秒/秒口径以服务端签发代码为准）；json:expiresAt；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "callID": "",
    "roomName": "",
    "identity": "",
    "url": "",
    "token": "",
    "expiresAt": 0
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/get_token' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:505`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-start-call"></a>

### POST `/rtc/group/start_call` — start_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | start_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/start_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.StartGroupCall` 处理「start_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `startGroupCallReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `callType` | number | 未标注 | json:callType；Go: `int16` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `inviteUserIDs` | string[] | 未标注 | json:inviteUserIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/start_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "callType": 0,
  "deviceID": "",
  "inviteUserIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`join`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "join": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/start_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "callType": 0,
  "deviceID": "",
  "inviteUserIDs": []
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:507`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-invite"></a>

### POST `/rtc/group/invite` — invite

| 字段 | 内容 |
| --- | --- |
| 接口名称 | invite |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/invite` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.InviteGroupMembers` 处理「invite」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupInviteReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/invite' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`members`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "members": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/invite' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "userIDs": []
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:508`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-accept-call"></a>

### POST `/rtc/group/accept_call` — accept_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | accept_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/accept_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.AcceptGroupCall` 处理「accept_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/accept_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`member`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "member": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/accept_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:509`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-reject-call"></a>

### POST `/rtc/group/reject_call` — reject_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | reject_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/reject_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.RejectGroupCall` 处理「reject_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/reject_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`member`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "member": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/reject_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:510`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-join-call"></a>

### POST `/rtc/group/join_call` — join_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | join_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/join_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.JoinGroupCall` 处理「join_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/join_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`join`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "join": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/join_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:511`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-leave-call"></a>

### POST `/rtc/group/leave_call` — leave_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | leave_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/leave_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.LeaveGroupCall` 处理「leave_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/leave_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/leave_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:512`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-end-call"></a>

### POST `/rtc/group/end_call` — end_call

| 字段 | 内容 |
| --- | --- |
| 接口名称 | end_call |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/end_call` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.EndGroupCall` 处理「end_call」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/end_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/end_call' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:513`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-remove-member"></a>

### POST `/rtc/group/remove_member` — remove_member

| 字段 | 内容 |
| --- | --- |
| 接口名称 | remove_member |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/remove_member` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.RemoveGroupCallMember` 处理「remove_member」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallActionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/remove_member' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/remove_member' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "reason": "",
  "userID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:514`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-get-call-state"></a>

### POST `/rtc/group/get_call_state` — get_call_state

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_call_state |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/get_call_state` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.GetGroupCallState` 处理「get_call_state」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallStateReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/get_call_state' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`members`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "members": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/get_call_state' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:515`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-get-participants"></a>

### POST `/rtc/group/get_participants` — get_participants

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_participants |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/get_participants` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.GetGroupCallParticipants` 处理「get_participants」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupCallStateReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/get_participants' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`members`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "members": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/get_participants' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:516`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-get-incoming-calls"></a>

### POST `/rtc/group/get_incoming_calls` — get_incoming_calls

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incoming_calls |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/get_incoming_calls` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.ListIncomingGroupCalls` 处理「get_incoming_calls」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/get_incoming_calls' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`calls`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "calls": null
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
  'https://api.aim.alsoapp.com/rtc/group/get_incoming_calls' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:517`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-group-report-connection"></a>

### POST `/rtc/group/report_connection` — report_connection

| 字段 | 内容 |
| --- | --- |
| 接口名称 | report_connection |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/group/report_connection` |
| 业务模块 | RTC |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.ReportGroupConnection` 处理「report_connection」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `groupReportConnectionReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `callID` | string | 未标注 | json:callID；Go: `string` |
| `deviceID` | string | 未标注 | json:deviceID；Go: `string` |
| `state` | string | 未标注 | json:state；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/report_connection' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "state": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`call`、`member`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "call": null,
    "member": null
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

Handler 直接引用的错误符号：`servererrs.ErrRTCInvalidArgs`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/group/report_connection' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "callID": "",
  "deviceID": "",
  "state": ""
}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:518`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-rtc-webhook-livekit"></a>

### POST `/rtc/webhook/livekit` — LiveKit Webhook 回调

| 字段 | 内容 |
| --- | --- |
| 接口名称 | LiveKit Webhook 回调 |
| HTTP 方法 | `POST` |
| 请求路径 | `/rtc/webhook/livekit` |
| 业务模块 | RTC |
| 鉴权要求 | LiveKit Webhook JWT（LiveKit API Secret 签名，非 AIM 用户 Token） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `rtcAPI.LiveKitWebhook` 处理「LiveKit Webhook 回调」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/webhook/livekit' \
  -H 'Content-Type: application/json' \
  -d '{}'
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
curl -X POST \
  'https://api.aim.alsoapp.com/rtc/webhook/livekit' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。

**实现位置**

- Router：`internal/api/router.go:520`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

