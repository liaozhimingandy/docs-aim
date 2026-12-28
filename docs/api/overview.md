---
title: "API 总览与通用约定"
description: "HTTP 状态码多数情况为 200，业务成败看 errCode；鉴权失败可能返回 401/403（由中间件决定）。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "api/API_OVERVIEW.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（路由清单来自 `internal/api/router.go` 实际注册）
> 适用范围：客户端开发、联调、OpenAPI 维护
> 最后更新时间：2026-12-28

## 1. 事实基线

| 项 | 值 |
| --- | --- |
| 路由分组 | 20 个（`/user` `/friend` `/group` `/auth` `/qr` `/sticker` `/official` `/msg` `/msg/reaction` `/msg/ephemeral` `/conversation` `/privacy` `/rtc` `/object` `/third` `/logs` `/admin/users` `/statistics` `/jssdk` 及根级） |
| 方法注册总数 | **257** 处（`\.(POST\|GET\|PUT\|DELETE)\(` 计数） |
| HTTP 方法 | 除少量 GET（`/user/user_name`、`/user/check_user_name`、`/user/search_by_user_name`、`/devices*`、`/statistics` 部分、`/object/*name`、`/sticker/file/*path`、`/third/prometheus`、`/qr/healthz|readyz`）外，几乎全部为 **POST** |
| 路径风格 | **无尾斜杠**（gin 默认 `RedirectTrailingSlash`）；catch-all 路由不能带尾斜杠 |
| 传输编码 | JSON（`Content-Type: application/json`） |

## 2. 统一响应封装

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlgID": "",
  "reqID": "",
  "data": { }
}
```

| 字段 | 说明 |
| --- | --- |
| `errCode` | `0` 成功；非 0 为业务错误码（见 [ERROR_CODES.md](./errors)） |
| `errMsg` | 错误描述，仅用于排查，客户端不得据此做分支 |
| `errDlgID` | 需要弹窗提示时的对话框标识 |
| `reqID` | 请求追踪 ID，日志检索用 |
| `data` | 业务负载，结构随接口而定 |

HTTP 状态码多数情况为 200，业务成败看 `errCode`；鉴权失败可能返回 401/403（由中间件决定）。

## 3. 认证

| 方式 | 说明 |
| --- | --- |
| `token` 请求头 | AIM accessToken；WS 走子协议（见 [WEBSOCKET_PROTOCOL.md](./websocket/protocol)） |
| 全局中间件 | `GinParseToken` 只解析不拦截；仅 `/auth` 的 authed 子组与 `/admin/users` 强制 |
| 管理接口 | `ginAdminAuth`（校验 token 有效）+ handler 内 `requireAdmin`（校验管理员身份，名单 `share.imAdminUserID`） |

**重要**：`ginAdminAuth` 名字有误导性，它**不判管理员**。新增管理接口必须显式 `requireAdmin`。

## 4. 分页约定

请求：`pageNumber`（1 起）、`showNumber`（每页条数）。
响应：`total`、`showNumber`、`pageNumber` 与列表字段（各接口命名略有差异，以 DTO 为准）。
增量同步接口（`get_incremental_*`）用时间戳游标而非分页。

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
| `/auth` `/qr` `/devices` `/logout` `/settings` | [REST_API_CORE.md](./rest/core) §2 |
| `/user` | 同上 §3 |
| `/friend` | 同上 §4 |
| `/group` | 同上 §5 |
| `/conversation` | 同上 §6 |
| `/msg` | 同上 §7 |
| `/object` `/logs` `/third` `/privacy` `/statistics` `/jssdk` | 同上 §8–§13 |
| `/official`（43） | [REST_API_OFFICIAL_RTC_STICKER.md](./rest/official-rtc-sticker) §1 |
| `/rtc`（21） | 同上 §2 |
| `/sticker`（15） | 同上 §3 |
| `/msg/reaction`（3） | 同上 §4 |
| `/msg/ephemeral`（7） | 同上 §5 |
| WebSocket | [WEBSOCKET_PROTOCOL.md](./websocket/protocol) |
| OpenAPI | [openapi/aim-openapi.yaml](/api/aim-openapi.yaml)（核心子集，见文件头覆盖声明） |

## 7. 调用示例（真实路径、假数据）

```bash
curl -sS -X POST https://api.aim.alsoapp.com/auth/logto/exchange \
  -H 'Content-Type: application/json' \
  -d '{"logtoToken":"<LOGTO_ACCESS_TOKEN>"}'
```

```powershell
Invoke-RestMethod -Method Post -Uri 'https://api.aim.alsoapp.com/msg/newest_seq' `
  -Headers @{ token = '<ACCESS_TOKEN>' } -ContentType 'application/json' `
  -Body '{"conversationID":"si_u_00000000-0000-7000-8000-000000000001$u_00000000-0000-7000-8000-000000000002"}'
```

## 8. 注意事项

1. 字段级 DTO 以 `third_party/aim-protocol/**` 与 handler 绑定结构为唯一权威；本文档只列经核对字段，**未列字段不要猜**。
2. 服务端存在历史拼写 `delete_msg_phsical_by_seq`（少一个 y），仍在用，不改名。
3. 客户端调用一律经 SDK Core，不直连后端（Web 端同理，除管理后台场景）。
4. 新增/修改接口必须同步更新本文档与 OpenAPI（见 [../DOCUMENTATION_STANDARDS.md](../development/coding-standards) §7）。