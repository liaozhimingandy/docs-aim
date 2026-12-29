---
title: "API 总览与通用约定"
description: "AIM REST API 的统一响应、认证、分页、ID/时间规则与路由分组统计"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go、third_party/aim-tools/apiresp/resp.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# API 总览与通用约定

> 适用范围：客户端开发、联调、OpenAPI 维护。路由与响应结构于 2026-12-29 重新按代码核对。

## 1. 事实基线

| 项 | 值 |
| --- | --- |
| 路由全表总数 | **257** 条（去重后 255 条方法与路径组合；包含重载/兼容路由） |
| 一级业务前缀 | **16 个**（`/user`、`/friend`、`/group`、`/auth`、`/qr`、`/sticker`、`/official`、`/msg`、`/conversation`、`/privacy`、`/rtc`、`/object`、`/third`、`/admin`、`/statistics`、`/jssdk`）+ 2 个探针 `/healthz`、`/readyz` |
| `/msg` 口径 | 按一级前缀共 **27** 条 = 纯 `/msg` **18** + `/msg/reaction` **3** + `/msg/ephemeral` **6** |
| HTTP 方法 | 多数为 `POST`；`GET` 用于 `/user/user_name`、`/user/check_user_name`、`/user/search_by_user_name`、`/auth/devices*`、`/object/*name`、`/sticker/file/*path`、`/third/prometheus`、`/statistics/*` 及探针等 |
| 路径风格 | 无尾斜杠（gin 默认 `RedirectTrailingSlash`）；catch-all 路由带尾斜杠会异常 |
| 传输编码 | JSON（`Content-Type: application/json`）；文件上传按接口使用 multipart/分片 |

完整方法与路径见 [REST 路由全表](./rest/route-table)，分组说明见 [REST 接口](./rest/)。

## 2. 统一响应封装

真实结构体：`aim-server/third_party/aim-tools/apiresp/resp.go` 的 `ApiResponse`。

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

| 字段 | 说明 |
| --- | --- |
| `errCode` | `0` 成功；非 0 为业务错误码（见 [错误码](./errors)） |
| `errMsg` | 稳定错误名/摘要，仅用于排查，客户端不得据此做分支 |
| `errDlt` | 错误细节字符串，可为空；**不是** `errDlgID` 或 `reqID` |
| `data` | 业务负载，结构随接口而定；`json:"data,omitempty"`，无数据时可能省略 |

> 历史文档中的 `errDlgID`、`reqID` 均不在当前 `ApiResponse` 结构中，已移除。请求追踪使用 `operationID` 等中间件字段，不通过响应体 `reqID` 传递。

HTTP 状态码多数情况为 200，业务成败看 `errCode`；鉴权失败可能返回 401/403（由中间件决定）。

## 3. 认证

| 方式 | 说明 |
| --- | --- |
| `token` 请求头 | AIM accessToken；WS 走子协议（见 [WebSocket 协议详解](./websocket/protocol)） |
| 全局中间件 | `GinParseToken` 只解析不拦截；仅 `/auth` 的受保护子组与 `/admin/users` 强制 |
| 管理接口 | `ginAdminAuth`（校验 token 有效）+ handler 内 `requireAdmin`（校验管理员身份，名单 `share.imAdminUserID`） |

**重要**：`ginAdminAuth` 名字有误导性，它**不判管理员**。新增管理接口必须显式 `requireAdmin`。

## 4. 分页约定

请求常见字段：`pageNumber`（1 起）、`showNumber`（每页条数）；响应常见 `total` 与列表字段。各接口 DTO 命名略有差异，以 `third_party/aim-protocol` 与 handler 绑定结构为准。增量同步接口使用 `version`/时间游标，不用分页。

## 5. ID 与时间

| 项 | 规则 |
| --- | --- |
| `user_id` | UUIDv7，带 `u_` 前缀 |
| `group_id` | UUIDv7，带 `g_` 前缀 |
| 单聊会话 ID | `si_<a>$<b>` 确定性复合键，可本地推导 |
| 消息 seq | 数据库 BIGINT，**JSON 中为字符串** |
| 时间 | 毫秒时间戳（int64），除非字段名显式标注 |
| `aim_id` | 已废弃，禁止新增使用 |

## 6. 模块文档索引

| 分组 | 文档 |
| --- | --- |
| `/auth` `/qr` `/devices`（实际为 `/auth/devices*`） `/logout` `/settings` | [REST 核心接口](./rest/core) §1 |
| `/user`（25） | 同上 §2 |
| `/friend`（22） | 同上 §3 |
| `/group`（32） | 同上 §4 |
| `/conversation`（11） | 同上 §5 |
| `/msg`（纯 `/msg` 18；含子路由共 27） | 同上 §6 |
| `/object`（10） `/third`（6，含 `/third/logs/*` 3） `/privacy`（4） `/statistics`（4） `/jssdk`（2） `/admin`（6） | 同上 §7–§13 |
| `/official`（43） | [官方账号 / RTC / 表情 / Reaction / 阅后即焚](./rest/official-rtc-sticker) §1 |
| `/rtc`（21） | 同上 §2 |
| `/sticker`（15） | 同上 §3 |
| `/msg/reaction`（3） | 同上 §4 |
| `/msg/ephemeral`（6） | 同上 §5 |
| WebSocket | [协议速查](./websocket/) / [协议详解](./websocket/protocol) / [事件目录](./events) |
| OpenAPI | [OpenAPI 规范与覆盖说明](./openapi/) |

## 7. 调用示例（真实路径、假数据）

```bash
curl -sS -X POST https://api.aim.alsoapp.com/auth/logto/exchange \
  -H 'Content-Type: application/json' \
  -d '{"logtoToken":"<LOGTO_ACCESS_TOKEN>"}'
```

```powershell
Invoke-RestMethod -Method Post -Uri 'https://api.aim.alsoapp.com/msg/newest_seq' `
  -Headers @{ token = '<ACCESS_TOKEN>' } -ContentType 'application/json' `
  -Body '{"conversationIDs":["si_u_00000000-0000-7000-8000-000000000001$u_00000000-0000-7000-8000-000000000002"]}'
```

## 8. 注意事项

1. DTO 以 `third_party/aim-protocol/**` 与 handler 绑定结构为唯一权威；未核对字段不要猜。
2. 历史拼写 `delete_msg_phsical_by_seq` 仍在用，不改名。
3. 客户端调用一律经 SDK Core，不直连后端（管理后台/调试例外）。
4. 新增/修改接口必须同步更新路由全表与校验脚本结果。
