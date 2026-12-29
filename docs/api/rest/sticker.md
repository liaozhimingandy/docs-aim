---
title: "表情与贴纸 API"
description: "表情与贴纸模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 表情与贴纸 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**15**。

贴纸包、贴纸、安装/收藏/管理、文件访问与搜索。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/sticker/packs` | packs | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-packs) |
| POST | `/sticker/pack/detail` | detail | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-pack-detail) |
| POST | `/sticker/updates` | updates | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-updates) |
| POST | `/sticker/user/packs` | packs | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-user-packs) |
| POST | `/sticker/user/add_pack` | add_pack | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-user-add-pack) |
| POST | `/sticker/user/remove_pack` | remove_pack | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-user-remove-pack) |
| POST | `/sticker/user/reorder_packs` | reorder_packs | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-user-reorder-packs) |
| POST | `/sticker/favorites` | favorites | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-favorites) |
| POST | `/sticker/favorite/add` | add | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-favorite-add) |
| POST | `/sticker/favorite/remove` | remove | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-favorite-remove) |
| POST | `/sticker/recent` | recent | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-recent) |
| POST | `/sticker/recent/report` | report | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-recent-report) |
| POST | `/sticker/asset_url` | asset_url | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-asset-url) |
| POST | `/sticker/custom/create` | create | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-sticker-custom-create) |
| GET | `/sticker/file/*path` | *path | 无强制鉴权 | [详情](#route-get-sticker-file-path) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-sticker-packs"></a>

### POST `/sticker/packs` — packs

| 字段 | 内容 |
| --- | --- |
| 接口名称 | packs |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/packs` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.ListPacks` 处理「packs」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `category` | string | 未标注 | json:category；Go: `string` |
| `keyword` | string | 未标注 | json:keyword；Go: `string` |
| `sort` | string | 未标注 | json:sort；Go: `string` |
| `page` | number | 未标注 | json:page；Go: `int` |
| `pageSize` | number | 未标注 | json:pageSize；Go: `int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/packs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "category": "",
  "keyword": "",
  "sort": "",
  "page": 0,
  "pageSize": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`packs`、`categories`、`categoryCounts`、`total`、`page`、`pageSize`、`hasMore`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "packs": null,
    "categories": null,
    "categoryCounts": null,
    "total": null,
    "page": null,
    "pageSize": null,
    "hasMore": null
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
  'https://api.aim.alsoapp.com/sticker/packs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "category": "",
  "keyword": "",
  "sort": "",
  "page": 0,
  "pageSize": 0
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:292`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-pack-detail"></a>

### POST `/sticker/pack/detail` — detail

| 字段 | 内容 |
| --- | --- |
| 接口名称 | detail |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/pack/detail` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.PackDetail` 处理「detail」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `packID` | string | 未标注 | json:packID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/pack/detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`pack`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "pack": null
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
  'https://api.aim.alsoapp.com/sticker/pack/detail' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packID": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:293`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-updates"></a>

### POST `/sticker/updates` — updates

| 字段 | 内容 |
| --- | --- |
| 接口名称 | updates |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/updates` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.Updates` 处理「updates」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `knownVersions` | object | 未标注 | json:knownVersions；Go: `map[string]int` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/updates' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "knownVersions": {}
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`updates`、`generatedAt`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "updates": null,
    "generatedAt": null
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
  'https://api.aim.alsoapp.com/sticker/updates' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "knownVersions": {}
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:294`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-user-packs"></a>

### POST `/sticker/user/packs` — packs

| 字段 | 内容 |
| --- | --- |
| 接口名称 | packs |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/user/packs` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.UserPacks` 处理「packs」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/user/packs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`packs`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "packs": null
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
  'https://api.aim.alsoapp.com/sticker/user/packs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:295`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-user-add-pack"></a>

### POST `/sticker/user/add_pack` — add_pack

| 字段 | 内容 |
| --- | --- |
| 接口名称 | add_pack |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/user/add_pack` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.AddPack` 处理「add_pack」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `packID` | string | 未标注 | json:packID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/user/add_pack' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`packID`、`installed`、`pack`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "packID": null,
    "installed": null,
    "pack": null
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
  'https://api.aim.alsoapp.com/sticker/user/add_pack' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packID": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:296`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-user-remove-pack"></a>

### POST `/sticker/user/remove_pack` — remove_pack

| 字段 | 内容 |
| --- | --- |
| 接口名称 | remove_pack |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/user/remove_pack` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.RemovePack` 处理「remove_pack」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `packID` | string | 未标注 | json:packID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/user/remove_pack' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`packID`、`installed`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "packID": null,
    "installed": null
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
  'https://api.aim.alsoapp.com/sticker/user/remove_pack' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packID": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:297`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-user-reorder-packs"></a>

### POST `/sticker/user/reorder_packs` — reorder_packs

| 字段 | 内容 |
| --- | --- |
| 接口名称 | reorder_packs |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/user/reorder_packs` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.ReorderPacks` 处理「reorder_packs」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `packIDs` | string[] | 未标注 | json:packIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/user/reorder_packs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`packIDs`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "packIDs": null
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
  'https://api.aim.alsoapp.com/sticker/user/reorder_packs' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "packIDs": []
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:298`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-favorites"></a>

### POST `/sticker/favorites` — favorites

| 字段 | 内容 |
| --- | --- |
| 接口名称 | favorites |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/favorites` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.Favorites` 处理「favorites」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/favorites' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`favorites`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "favorites": null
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
  'https://api.aim.alsoapp.com/sticker/favorites' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:299`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-favorite-add"></a>

### POST `/sticker/favorite/add` — add

| 字段 | 内容 |
| --- | --- |
| 接口名称 | add |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/favorite/add` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.AddFavorite` 处理「add」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `assetID` | string | 未标注 | json:assetID；Go: `string` |
| `packID` | string | 未标注 | json:packID；Go: `string` |
| `stickerID` | string | 未标注 | json:stickerID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/favorite/add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": "",
  "packID": "",
  "stickerID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`favorited`、`asset`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "favorited": null,
    "asset": null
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
  'https://api.aim.alsoapp.com/sticker/favorite/add' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": "",
  "packID": "",
  "stickerID": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:300`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-favorite-remove"></a>

### POST `/sticker/favorite/remove` — remove

| 字段 | 内容 |
| --- | --- |
| 接口名称 | remove |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/favorite/remove` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.RemoveFavorite` 处理「remove」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `assetID` | string | 未标注 | json:assetID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/favorite/remove' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`assetID`、`favorited`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "assetID": null,
    "favorited": null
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
  'https://api.aim.alsoapp.com/sticker/favorite/remove' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:301`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-recent"></a>

### POST `/sticker/recent` — recent

| 字段 | 内容 |
| --- | --- |
| 接口名称 | recent |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/recent` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.Recent` 处理「recent」相关业务；具体业务规则见实现位置。

**请求参数**

未自动解析到标准请求结构；请以 Handler 源码（`internal/api/*.go:`）为准。

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/recent' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`recent`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "recent": null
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
  'https://api.aim.alsoapp.com/sticker/recent' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:302`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-recent-report"></a>

### POST `/sticker/recent/report` — report

| 字段 | 内容 |
| --- | --- |
| 接口名称 | report |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/recent/report` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.ReportRecent` 处理「report」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `assetID` | string | 未标注 | json:assetID；Go: `string` |
| `packID` | string | 未标注 | json:packID；Go: `string` |
| `stickerID` | string | 未标注 | json:stickerID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/recent/report' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": "",
  "packID": "",
  "stickerID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`recorded`、`asset`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "recorded": null,
    "asset": null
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
  'https://api.aim.alsoapp.com/sticker/recent/report' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": "",
  "packID": "",
  "stickerID": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:303`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-asset-url"></a>

### POST `/sticker/asset_url` — asset_url

| 字段 | 内容 |
| --- | --- |
| 接口名称 | asset_url |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/asset_url` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.AssetURL` 处理「asset_url」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `assetID` | string | 未标注 | json:assetID；Go: `string` |
| `thumbnail` | boolean | 未标注 | json:thumbnail；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/asset_url' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": "",
  "thumbnail": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`assetID`、`url`、`expiresIn`、`cacheKey`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "assetID": null,
    "url": null,
    "expiresIn": null,
    "cacheKey": null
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
  'https://api.aim.alsoapp.com/sticker/asset_url' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "assetID": "",
  "thumbnail": false
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:304`
- 测试：`internal/api/sticker_object_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-sticker-custom-create"></a>

### POST `/sticker/custom/create` — create

| 字段 | 内容 |
| --- | --- |
| 接口名称 | create |
| HTTP 方法 | `POST` |
| 请求路径 | `/sticker/custom/create` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `sticker.*`（按平台实际导出方法） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.CreateCustomAsset` 处理「create」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `req (匿名 struct)`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 未标注 | json:url；Go: `string` |
| `format` | string | 未标注 | json:format；Go: `string` |
| `altText` | string | 未标注 | json:altText；Go: `string` |
| `width` | number | 未标注 | json:width；Go: `int` |
| `height` | number | 未标注 | json:height；Go: `int` |
| `size` | number | 未标注 | json:size；Go: `int64` |
| `sha256` | string | 未标注 | json:sha256；Go: `string` |
| `sourceType` | string | 未标注 | json:sourceType；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/sticker/custom/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "",
  "format": "",
  "altText": "",
  "width": 0,
  "height": 0,
  "size": 0,
  "sha256": "",
  "sourceType": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`asset`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "asset": null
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
  'https://api.aim.alsoapp.com/sticker/custom/create' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "",
  "format": "",
  "altText": "",
  "width": 0,
  "height": 0,
  "size": 0,
  "sha256": "",
  "sourceType": ""
}'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:305`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-sticker-file-path"></a>

### GET `/sticker/file/*path` — *path

| 字段 | 内容 |
| --- | --- |
| 接口名称 | *path |
| HTTP 方法 | `GET` |
| 请求路径 | `/sticker/file/*path` |
| 业务模块 | 表情与贴纸 |
| 鉴权要求 | 无强制鉴权（GET 默认放行；带 token 仍会被尝试解析） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `stickerAPI.File` 处理「*path」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `path` | path | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/sticker/file/path'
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
  'https://api.aim.alsoapp.com/sticker/file/path'
```

**关联接口**

贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:306`
- 测试：`internal/api/msg_content_test.go`、`internal/api/sticker_object_it_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 路径包含通配符，curl 示例中以占位路径替换；实际路径必须保留业务对象名/文件路径。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

