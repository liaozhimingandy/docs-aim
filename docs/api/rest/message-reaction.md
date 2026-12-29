---
title: "消息 Reaction API"
description: "消息 Reaction模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 消息 Reaction API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**3**。

消息表情回应添加、删除与查询。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/msg/reaction/add` | 添加消息 Reaction | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-reaction-add) |
| POST | `/msg/reaction/remove` | 删除消息 Reaction | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-reaction-remove) |
| POST | `/msg/reaction/list` | 查询消息 Reaction 列表 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-msg-reaction-list) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-msg-reaction-add"></a>

### POST `/msg/reaction/add` — 添加消息 Reaction

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 添加消息 Reaction |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/reaction/add` |
| 业务模块 | 消息 Reaction |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `reactionAPI.AddReaction` 处理「添加消息 Reaction」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `reactionRequest`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `messageID` | string | 未标注 | json:messageID；Go: `string` |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `emoji` | string | 未标注 | json:emoji；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/reaction/add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "messageID": "",
  "conversationID": "",
  "emoji": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ReactionSummaryResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `messageID` | string | 未标注 | 被操作消息 ID；来源 reaction.go respondSummary；json:messageID；Go: `string` |
| `reactions` | object[] | 未标注 | 表情聚合数组，元素为 { emoji: string, count: number, userIDs: string[] }（来源 pkg/common/msgcontent/reaction.go ReactionSummary）；json:reactions；Go: `[]ReactionSummary` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "messageID": "",
    "reactions": []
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/reaction/add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "messageID": "",
  "conversationID": "",
  "emoji": ""
}'
```

**关联接口**

Reaction 针对已存在的消息 ID/Seq 操作，详见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:368`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-reaction-remove"></a>

### POST `/msg/reaction/remove` — 删除消息 Reaction

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 删除消息 Reaction |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/reaction/remove` |
| 业务模块 | 消息 Reaction |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `reactionAPI.RemoveReaction` 处理「删除消息 Reaction」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `reactionRequest`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `messageID` | string | 未标注 | json:messageID；Go: `string` |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `emoji` | string | 未标注 | json:emoji；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/reaction/remove' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "messageID": "",
  "conversationID": "",
  "emoji": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`custom`，响应类型 `ReactionSummaryResult`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `messageID` | string | 未标注 | 被操作消息 ID；来源 reaction.go respondSummary；json:messageID；Go: `string` |
| `reactions` | object[] | 未标注 | 删除后的表情聚合数组，元素为 { emoji: string, count: number, userIDs: string[] }；json:reactions；Go: `[]ReactionSummary` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "messageID": "",
    "reactions": []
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`、`servererrs.ErrInternalServer`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/reaction/remove' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "messageID": "",
  "conversationID": "",
  "emoji": ""
}'
```

**关联接口**

Reaction 针对已存在的消息 ID/Seq 操作，详见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:369`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-msg-reaction-list"></a>

### POST `/msg/reaction/list` — 查询消息 Reaction 列表

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 查询消息 Reaction 列表 |
| HTTP 方法 | `POST` |
| 请求路径 | `/msg/reaction/list` |
| 业务模块 | 消息 Reaction |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `reactionAPI.ListReactions` 处理「查询消息 Reaction 列表」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `conversationID` | string | 未标注 | json:conversationID；Go: `string` |
| `messageIDs` | string[] | 未标注 | json:messageIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/reaction/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "messageIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`items`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "items": null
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

Handler 直接引用的错误符号：`servererrs.ErrTokenInvalid`、`servererrs.ErrArgs`、`servererrs.ErrInternalServer`、`servererrs.ErrNoPermission`。

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/msg/reaction/list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "conversationID": "",
  "messageIDs": []
}'
```

**关联接口**

Reaction 针对已存在的消息 ID/Seq 操作，详见 [消息模块](./message.md)。

**实现位置**

- Router：`internal/api/router.go:370`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

