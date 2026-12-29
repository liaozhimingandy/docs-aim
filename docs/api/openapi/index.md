---
title: "OpenAPI 规范"
description: "AIM OpenAPI 3.0.3：257/257 REST 路由操作全量收录，区分人工维护的完整 Schema 与路径级生成操作"
status: PARTIAL
source:
  repository: aim-server
  path: "docs/public/api/aim-openapi.yaml；internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# OpenAPI 规范

## 1. 现状（2026-12-29）

| 项 | 值 |
| --- | --- |
| 规范文件 | [aim-openapi.yaml](/api/aim-openapi.yaml)（可下载；源文件 `docs/public/api/aim-openapi.yaml`） |
| OpenAPI 版本 | 3.0.3 |
| 服务端实际路由数 | **257** 条 method+path（见 [路由全表](/api/rest/route-table)，唯一 path 256 个：`/auth/settings` 同时有 GET/POST） |
| 已收录 path 数 | **256** |
| 已收录 operation 数 | **257 / 257 = 100%**（18 条人工维护 + 239 条路径级生成操作） |
| 人工维护的完整 Schema | 18 条：`/auth/logto/exchange`、`/auth/token/refresh`、`/auth/logout`、`/auth/logout-all`、`/msg/send_msg`、`/msg/newest_seq`、`/msg/pull_msg_by_seq`、`/conversation/get_sorted_conversation_list`、`/friend/get_friend_list`、`/group/create_group`、`/object/avatar_upload`、`/official/accounts`、`/official/account/follow`、`/official/broadcast/preview`、`/rtc/start_call`、`/sticker/packs`、`/healthz`、`/readyz` |
| 路径级生成操作 | 239 条，带 `x-aim-generated: true`、`x-aim-doc`、`x-aim-route-path`；只声明路径、方法、鉴权、请求/响应包装与业务语义入口，**不虚构字段 Schema** |
| 响应结构 | 统一 `ApiResponse`：`errCode`、`errMsg`、`errDlt`、`data`；不含 `errDlgID`、`reqID` |
| 规范文件状态 | PARTIAL（路径 100% 覆盖，但 239 条生成操作的字段 Schema 仍需按模块补全为完整契约） |

路径参数采用标准 OpenAPI `{param}` 写法（如 `/auth/devices/{device_id}/revoke`）；原始 Express 路径保存在每个生成操作的 `x-aim-route-path`，与 `route-table.md` 一一对应。生成操作的字段与业务说明链接到对应 REST 模块页锚点（`x-aim-doc`）。

## 2. 生成方式与人工维护边界

```bash
node scripts/generate-openapi.mjs          # 从 route-table.md 补充缺失 path/operation，保留人工维护内容
node scripts/generate-openapi.mjs --check  # 校验 257 条路由操作是否全部收录
```

- 已有 path/operation（18 条人工维护项）原样保留，脚本不覆盖其 schema 与示例。
- 其余 239 条操作由 route-table 自动生成，仅表达“路由存在 + 鉴权 + 统一响应包装”；完整请求字段、响应字段与错误码以 [REST 分组文档](/api/rest/) 对应接口小节与 Handler 源码为准。
- 生成操作不包含具体 `requestBody` 字段，避免把未知结构伪装成权威契约。

## 3. 使用方式

```powershell
npx @redocly/cli preview-docs docs/public/api/aim-openapi.yaml
```

也可导入 Postman / Apifox / Insomnia。

## 4. CI 约束

`node scripts/validate-consistency.mjs` 与 `node scripts/validate-api-coverage.mjs` 校验：
1. OpenAPI 中所有 path 必须存在于 `router.go` 路由集合，且 257 条 method+path 操作全部覆盖（100%）；
2. OpenAPI 响应 schema 不得出现 `errDlgID` / `reqID`，必须含 `errDlt`；
3. 文档中路由数量与 `router.go` 一致；
4. `node scripts/generate-openapi.mjs --check` 可独立阻断新增路由未同步到 OpenAPI。

## 5. 相关文档

[REST 接口](/api/rest/) · [REST 路由全表](/api/rest/route-table) · [错误码](/api/errors)