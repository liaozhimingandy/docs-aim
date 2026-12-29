---
title: "文件与对象存储 API"
description: "文件与对象存储模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 文件与对象存储 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**10**。

上传会话/授权、对象访问重定向、头像上传与文件下载。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/object/part_limit` | part_limit（PartLimit） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-part-limit) |
| POST | `/object/part_size` | part_size（PartSize） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-part-size) |
| POST | `/object/initiate_multipart_upload` | initiate_multipart_upload（InitiateMultipartUpload） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-initiate-multipart-upload) |
| POST | `/object/auth_sign` | auth_sign（AuthSign） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-auth-sign) |
| POST | `/object/complete_multipart_upload` | complete_multipart_upload（CompleteMultipartUpload） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-complete-multipart-upload) |
| POST | `/object/access_url` | access_url（AccessURL） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-access-url) |
| POST | `/object/initiate_form_data` | initiate_form_data（InitiateFormData） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-initiate-form-data) |
| POST | `/object/complete_form_data` | complete_form_data（CompleteFormData） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-complete-form-data) |
| POST | `/object/avatar_upload` | avatar_upload | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-object-avatar-upload) |
| GET | `/object/*name` | 对象访问重定向（预签名/对象读取） | 无强制鉴权 | [详情](#route-get-object-name) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-object-part-limit"></a>

### POST `/object/part_limit` — part_limit（PartLimit）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | part_limit（PartLimit） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/part_limit` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.PartLimit`，完成「part_limit（PartLimit）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `PartLimitReq`。

无请求体字段（或请求体为空）。
**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/part_limit' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `PartLimitResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `minPartSize` | number | 未标注 | json:minPartSize；Go: `int64` |
| `maxPartSize` | number | 未标注 | json:maxPartSize；Go: `int64` |
| `maxNumSize` | number | 未标注 | json:maxNumSize；Go: `int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "minPartSize": 0,
    "maxPartSize": 0,
    "maxNumSize": 0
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
  'https://api.aim.alsoapp.com/object/part_limit' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:395`
- gRPC：`third_party/aim-protocol/third`（`third.PartLimit`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-part-size"></a>

### POST `/object/part_size` — part_size（PartSize）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | part_size（PartSize） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/part_size` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.PartSize`，完成「part_size（PartSize）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `PartSizeReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `size` | number | 未标注 | json:size；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/part_size' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "size": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `PartSizeResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `size` | number | 未标注 | json:size；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "size": 0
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
  'https://api.aim.alsoapp.com/object/part_size' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "size": 0
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:396`
- gRPC：`third_party/aim-protocol/third`（`third.PartSize`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-initiate-multipart-upload"></a>

### POST `/object/initiate_multipart_upload` — initiate_multipart_upload（InitiateMultipartUpload）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | initiate_multipart_upload（InitiateMultipartUpload） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/initiate_multipart_upload` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.InitiateMultipartUpload`，完成「initiate_multipart_upload（InitiateMultipartUpload）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `InitiateMultipartUploadReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `hash` | string | 未标注 | json:hash；Go: `string` |
| `size` | number | 未标注 | json:size；Go: `int64` |
| `partSize` | number | 未标注 | json:partSize；Go: `int64` |
| `maxParts` | number | 未标注 | json:maxParts；Go: `int32` |
| `cause` | string | 未标注 | json:cause；Go: `string` |
| `name` | string | 未标注 | json:name；Go: `string` |
| `contentType` | string | 未标注 | json:contentType；Go: `string` |
| `urlPrefix` | string | 未标注 | json:urlPrefix；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/initiate_multipart_upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "hash": "",
  "size": 0,
  "partSize": 0,
  "maxParts": 0,
  "cause": "",
  "name": "",
  "contentType": "",
  "urlPrefix": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `InitiateMultipartUploadResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 未标注 | json:url；Go: `string` |
| `upload` | object | 未标注 | json:upload；Go: `*UploadInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "url": "",
    "upload": {
      "uploadID": "",
      "partSize": 0,
      "sign": {
        "url": "",
        "query": [],
        "header": [],
        "parts": []
      },
      "expireTime": 0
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
  'https://api.aim.alsoapp.com/object/initiate_multipart_upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "hash": "",
  "size": 0,
  "partSize": 0,
  "maxParts": 0,
  "cause": "",
  "name": "",
  "contentType": "",
  "urlPrefix": ""
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:397`
- gRPC：`third_party/aim-protocol/third`（`third.InitiateMultipartUpload`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-auth-sign"></a>

### POST `/object/auth_sign` — auth_sign（AuthSign）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | auth_sign（AuthSign） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/auth_sign` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.AuthSign`，完成「auth_sign（AuthSign）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `AuthSignReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `uploadID` | string | 未标注 | json:uploadID；Go: `string` |
| `partNumbers` | number[] | 未标注 | json:partNumbers；Go: `[]int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/auth_sign' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "uploadID": "",
  "partNumbers": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `AuthSignResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 未标注 | json:url；Go: `string` |
| `query` | object[] | 未标注 | json:query；Go: `[]*KeyValues` |
| `header` | object[] | 未标注 | json:header；Go: `[]*KeyValues` |
| `parts` | object[] | 未标注 | json:parts；Go: `[]*SignPart` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "url": "",
    "query": [],
    "header": [],
    "parts": []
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
  'https://api.aim.alsoapp.com/object/auth_sign' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "uploadID": "",
  "partNumbers": []
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:398`
- gRPC：`third_party/aim-protocol/third`（`third.AuthSign`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-complete-multipart-upload"></a>

### POST `/object/complete_multipart_upload` — complete_multipart_upload（CompleteMultipartUpload）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | complete_multipart_upload（CompleteMultipartUpload） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/complete_multipart_upload` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.CompleteMultipartUpload`，完成「complete_multipart_upload（CompleteMultipartUpload）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `CompleteMultipartUploadReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `uploadID` | string | 未标注 | json:uploadID；Go: `string` |
| `parts` | string[] | 未标注 | json:parts；Go: `[]string` |
| `name` | string | 未标注 | json:name；Go: `string` |
| `contentType` | string | 未标注 | json:contentType；Go: `string` |
| `cause` | string | 未标注 | json:cause；Go: `string` |
| `urlPrefix` | string | 未标注 | json:urlPrefix；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/complete_multipart_upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "uploadID": "",
  "parts": [],
  "name": "",
  "contentType": "",
  "cause": "",
  "urlPrefix": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `CompleteMultipartUploadResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 未标注 | json:url；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "url": ""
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
  'https://api.aim.alsoapp.com/object/complete_multipart_upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "uploadID": "",
  "parts": [],
  "name": "",
  "contentType": "",
  "cause": "",
  "urlPrefix": ""
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:399`
- gRPC：`third_party/aim-protocol/third`（`third.CompleteMultipartUpload`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-access-url"></a>

### POST `/object/access_url` — access_url（AccessURL）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | access_url（AccessURL） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/access_url` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.AccessURL`，完成「access_url（AccessURL）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `AccessURLReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `name` | string | 未标注 | json:name；Go: `string` |
| `query` | object | 未标注 | json:query；Go: `map[string]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/access_url' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "name": "",
  "query": {}
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `AccessURLResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 未标注 | json:url；Go: `string` |
| `expireTime` | number | 未标注 | json:expireTime；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "url": "",
    "expireTime": 0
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
  'https://api.aim.alsoapp.com/object/access_url' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "name": "",
  "query": {}
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:400`
- gRPC：`third_party/aim-protocol/third`（`third.AccessURL`）
- 测试：`internal/api/third_object_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-initiate-form-data"></a>

### POST `/object/initiate_form_data` — initiate_form_data（InitiateFormData）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | initiate_form_data（InitiateFormData） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/initiate_form_data` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.InitiateFormData`，完成「initiate_form_data（InitiateFormData）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `InitiateFormDataReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `name` | string | 未标注 | json:name；Go: `string` |
| `size` | number | 未标注 | json:size；Go: `int64` |
| `contentType` | string | 未标注 | json:contentType；Go: `string` |
| `group` | string | 未标注 | json:group；Go: `string` |
| `millisecond` | number | 未标注 | json:millisecond；Go: `int64` |
| `absolute` | boolean | 未标注 | json:absolute；Go: `bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/initiate_form_data' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "name": "",
  "size": 0,
  "contentType": "",
  "group": "",
  "millisecond": 0,
  "absolute": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `InitiateFormDataResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 未标注 | json:id；Go: `string` |
| `url` | string | 未标注 | json:url；Go: `string` |
| `file` | string | 未标注 | json:file；Go: `string` |
| `header` | object[] | 未标注 | json:header；Go: `[]*KeyValues` |
| `formData` | object | 未标注 | json:formData；Go: `map[string]string` |
| `expires` | number | 未标注 | json:expires；Go: `int64` |
| `successCodes` | number[] | 未标注 | json:successCodes；Go: `[]int32` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "id": "",
    "url": "",
    "file": "",
    "header": [],
    "formData": {},
    "expires": 0,
    "successCodes": []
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
  'https://api.aim.alsoapp.com/object/initiate_form_data' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "name": "",
  "size": 0,
  "contentType": "",
  "group": "",
  "millisecond": 0,
  "absolute": false
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:401`
- gRPC：`third_party/aim-protocol/third`（`third.InitiateFormData`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-complete-form-data"></a>

### POST `/object/complete_form_data` — complete_form_data（CompleteFormData）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | complete_form_data（CompleteFormData） |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/complete_form_data` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `third.CompleteFormData`，完成「complete_form_data（CompleteFormData）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `CompleteFormDataReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 未标注 | json:id；Go: `string` |
| `urlPrefix` | string | 未标注 | json:urlPrefix；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/complete_form_data' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": "",
  "urlPrefix": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `CompleteFormDataResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `url` | string | 未标注 | json:url；Go: `string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "url": ""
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
  'https://api.aim.alsoapp.com/object/complete_form_data' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "id": "",
  "urlPrefix": ""
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:402`
- gRPC：`third_party/aim-protocol/third`（`third.CompleteFormData`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-object-avatar-upload"></a>

### POST `/object/avatar_upload` — avatar_upload

| 字段 | 内容 |
| --- | --- |
| 接口名称 | avatar_upload |
| HTTP 方法 | `POST` |
| 请求路径 | `/object/avatar_upload` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `avatarAPI.Upload` 处理「avatar_upload」相关业务；具体业务规则见实现位置。

**请求参数**

数据来源：`custom`，请求类型 `avatarUploadReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `contentType` | string | 未标注 | json:contentType；Go: `string` |
| `data` | string | 未标注 | json:data；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/object/avatar_upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "contentType": "",
  "data": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

响应 `data` 由 Handler 以 `gin.H` 构造，顶层字段：`url`、`name`、`size`、`contentType`；嵌套结构见 Handler 源码。

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "url": null,
    "name": null,
    "size": null,
    "contentType": null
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
  'https://api.aim.alsoapp.com/object/avatar_upload' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "contentType": "",
  "data": ""
}'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:407`
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-get-object-name"></a>

### GET `/object/*name` — 对象访问重定向（预签名/对象读取）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 对象访问重定向（预签名/对象读取） |
| HTTP 方法 | `GET` |
| 请求路径 | `/object/*name` |
| 业务模块 | 文件与对象存储 |
| 鉴权要求 | 无强制鉴权（GET 默认放行；带 token 仍会被尝试解析） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：由 Handler `t.ObjectRedirect` 处理「对象访问重定向（预签名/对象读取）」相关业务；具体业务规则见实现位置。

**请求参数**

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| `name` | path | string | 是（路径参数） / 见实现 | 查询参数 |
| `operationID` | query | string | 是（路径参数） / 见实现 | 查询参数 |

**请求示例**

```bash
curl -X GET \
  'https://api.aim.alsoapp.com/object/name'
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
  'https://api.aim.alsoapp.com/object/name'
```

**关联接口**

文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。

**实现位置**

- Router：`internal/api/router.go:408`
- 测试：`internal/api/third_object_test.go`
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。 路径包含通配符，curl 示例中以占位路径替换；实际路径必须保留业务对象名/文件路径。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

