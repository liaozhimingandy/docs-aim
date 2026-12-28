---
title: "OpenAPI 规范"
description: "AIM 现有 OpenAPI 3.0.3 规范的范围、覆盖度说明、下载地址，以及如何用它对拍路由全表"
status: PARTIAL
source:
  repository: aim-docs-legacy
  path: "api/openapi/aim-openapi.yaml"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# OpenAPI 规范

## 1. 现状（重要）

| 项 | 值 |
| --- | --- |
| 规范文件 | [aim-openapi.yaml](/api/aim-openapi.yaml)（可下载） |
| OpenAPI 版本 | 3.0.3 |
| `info.version` | `27.1.0-beta` |
| 已声明 path 数 | **14** |
| 服务端实际路由数 | **257**（见 [路由全表](/api/rest/route-table)） |

> 因此：**OpenAPI 目前只覆盖很少一部分接口**，状态为 PARTIAL。它不是完整的契约来源，完整契约以 `internal/api/router.go` + DTO 为准。

## 2. 使用方式

```powershell
# 用任意 OpenAPI 工具打开
npx @redocly/cli preview-docs docs/public/api/aim-openapi.yaml
```

也可以直接导入 Postman / Apifox / Insomnia。

## 3. 与路由全表的差异

```mermaid
flowchart LR
  R[router.go 257 条] --> T[路由全表 route-table.md]
  O[aim-openapi.yaml 14 条] --> T
  T --> G[差异清单：哪些接口还没写 schema]
```

建议的推进方式（尚未执行，属 PLANNED）：

1. 以 [路由全表](/api/rest/route-table) 为基线，逐组补 `paths`；
2. schema 复用 `third_party/aim-protocol` 的 DTO 字段，不另建一套命名；
3. 在 CI 里加一步：OpenAPI 声明的 path 必须是 router.go 的子集，防止规范写了不存在的接口。

## 4. 为什么不做“自动生成”

服务端 DTO 走 protobuf（`aim-protocol`）+ gin binding 两套，直接反射生成会产出大量不可读的嵌套 schema，维护成本高于收益。当前选择：**手写关键接口的 schema，其余靠路由全表 + DTO 文档保证可读性**。

## 5. 相关文档

- [REST 接口](/api/rest/) / [REST 路由全表](/api/rest/route-table)
- [错误码](/api/errors)
- 原始接口文档：`server/reference/API_REFERENCE.md`