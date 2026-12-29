---
title: "REST 接口"
description: "AIM 服务端 REST 的分组结构、统一响应、认证、分页与路由全表入口"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# REST 接口

## 1. 分组结构

服务端路由**没有 `/api` 前缀**，客户端 base_url 指向域名根（`https://api.aim.alsoapp.com`）。共 **16 个一级业务前缀 + 2 个探针端点 = 18 个路由分组**，路由全表共 **257** 条：

| 分组 | 条数 | 口径/用途 |
| --- | --- | --- |
| `/user` | 25 | 用户资料、`user_name` 设置/搜索、在线状态、通知账号 |
| `/friend` | 22 | 好友申请与列表、黑名单 |
| `/group` | 32 | 群资料、成员、角色、禁言、申请 |
| `/auth` | 19 | Logto 交换、Token 刷新、扫码登录、设备管理、登出、设置 |
| `/qr` | 8 | 二维码邀请相关（个人/群二维码业务） |
| `/sticker` | 15 | 表情包目录、用户表情状态、收藏/最近、素材地址与文件读取 |
| `/official` | 43 | 官方账号主体、运营、内容、广播、关注、审核 |
| `/msg` | **27** | **按一级前缀统计**：纯 `/msg` 18 + `/msg/reaction` 3 + `/msg/ephemeral` 6 |
| `/msg/reaction` | 3 | 消息表情回应（属于 `/msg` 的 27 之内） |
| `/msg/ephemeral` | 6 | 阅后即焚/一次性查看（属于 `/msg` 的 27 之内） |
| `/conversation` | 11 | 会话列表、置顶、免打扰、已读位点、增量同步 |
| `/privacy` | 4 | 陌生人消息隐私策略与请求处理 |
| `/rtc` | 21 | 单聊/群聊通话、Token、Webhook、状态查询 |
| `/third` | 6 | 推送 Token、角标、Prometheus、日志上报（`/third/logs/*` 3） |
| `/object` | 10 | 对象存储签名、分片/表单上传、头像上传、`GET /object/*name` |
| `/admin` | 6 | 管理端：禁用/恢复用户、强制下线、会话与封禁记录 |
| `/statistics` | 4 | 管理层统计（已要求管理员） |
| `/jssdk` | 2 | Web 嵌入场景会话查询 |
| `/healthz`、`/readyz` | 2 | 探针，不校验 token |

> 不要再把 `/msg` 写成 18 与外层子模块相加后又把总数写成 18；正确口径见上表：**去重后的唯一一级前缀统计为 16 业务 + 2 探针，二级子路由并入 `/msg` 的 27**。与 `router.go` 的一致性由 `node scripts/validate-consistency.mjs` 校验，逐条清单见 [REST 路由全表](./route-table)。

## 2. 鉴权

- 请求头：`token: <AIM Access Token>`（不是 `Authorization: Bearer`）。
- 无需 token 的接口：`/healthz`、`/readyz`、`/auth/logto/exchange`、`/auth/token/refresh`、`/auth/qr/create|poll|cancel`、`/auth/get_user_token`、`/auth/get_admin_token`、`/rtc/webhook/*`（LiveKit 自身 JWT 验签）。
- 管理员接口另有 `ginAdminAuth` + `requireAdmin(IMAdminUserID)` 双重校验。

详见 [认证与鉴权](/api/authentication)。

## 3. 统一响应

真实结构体（`third_party/aim-tools/apiresp/resp.go`）：

```json
{ "errCode": 0, "errMsg": "", "errDlt": "", "data": {} }
```

- `errCode = 0` 表示成功；非 0 时 `errMsg` 为稳定错误名，`errDlt` 为错误细节；`data` 可省略。
- 错误码见 [错误码](/api/errors)。
- 大整数（`seq`、`conversation_seq` 等）**一律字符串**返回，避免 JS 精度丢失。

## 4. 通用约定

| 约定 | 说明 |
| --- | --- |
| 分页 | 请求常见 `pageNumber`/`showNumber`；返回含 `total` |
| 幂等 | 消息类接口带 `clientMsgID`；重复提交返回首次结果 |
| 增量 | 会话/好友/群用 `version` 等增量游标，不用分页 |
| 时间 | 毫秒时间戳（number），与时区无关 |
| 压缩 | 服务端启用 gzip，客户端按需带 `Accept-Encoding` |
| CORS | 由 `mw.CorsHandler()` 统一处理 |

## 5. 相关文档

- 核心模块：[REST 核心接口](./core)
- 官方账号 / RTC / 表情 / Reaction / 阅后即焚：[专项接口](./official-rtc-sticker)
- 原始自动同步资料：`server/reference/`（历史快照，不代表当前）
- OpenAPI：[OpenAPI 规范](/api/openapi/)
