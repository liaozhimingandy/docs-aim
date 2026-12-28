---
title: "REST 接口"
description: "AIM 服务端 REST 的分组结构、统一响应格式、分页与幂等约定，以及路由全表入口"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go、pkg/apistruct"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# REST 接口

## 1. 分组结构

服务端路由**没有 `/api` 前缀**，客户端 base_url 指向域名根（`https://api.aim.alsoapp.com`）。共 18 个业务分组 + 2 个探针端点，合计 257 条路由：

| 分组 | 条数 | 用途 |
| --- | --- | --- |
| `/user` | 25 | 用户资料、`user_name` 设置、搜索、在线状态 |
| `/friend` | 22 | 好友申请与列表、黑名单 |
| `/group` | 32 | 群资料、成员、角色、申请 |
| `/auth` | 19 | Logto 交换、Token 刷新、扫码登录、设备管理、登出 |
| `/qr` | 8 | 个人 / 群二维码邀请的创建、解析、接受、撤销 |
| `/sticker` | 15 | 表情包目录、用户表情状态、签名素材地址 |
| `/official` | 43 | 官方账号：主体、运营、广播、订阅、审核 |
| `/msg` | 18 | 消息发送、拉取、撤回、已读、搜索 |
| `/msg/reaction` | 3 | 消息表情回应 |
| `/msg/ephemeral` | 6 | 阅后即焚（读取、销毁、状态） |
| `/conversation` | 11 | 会话列表、置顶、免打扰、已读位点 |
| `/privacy` | 4 | 隐私设置 |
| `/rtc` | 21 | 通话发起/接受/拒绝/结束、房间 Token、Webhook |
| `/third` | 6 | 对象存储凭证、日志上报 |
| `/object` | 10 | 对象读写（含 catch-all 路径） |
| `/admin/users` | 6 | 管理员：禁用/恢复用户、强制下线、失效 Token |
| `/statistics` | 4 | 管理层统计 |
| `/jssdk` | 2 | Web 端 JSSDK 相关 |
| `/healthz`、`/readyz` | 2 | 探针，不校验 token |

完整方法 + 路径见 **[REST 路由全表](./route-table)**（由 `scripts/extract-routes.ps1` 从 `router.go` 生成，勿手改）。

## 2. 鉴权

- 请求头：`token: <AIM Access Token>`（不是 `Authorization: Bearer`）。
- 无需 token 的接口：`/healthz`、`/readyz`、`/auth/logto/exchange`、`/auth/token/refresh`、`/auth/qr/create|poll|cancel`、`/auth/get_user_token`、`/auth/get_admin_token`、`/rtc/webhook/*`（Webhook 用 LiveKit 自己的 JWT 验签）。
- 管理员接口另有 `ginAdminAuth` + `ginRequireAdmin(IMAdminUserID)` 双重校验。

详见 [认证与鉴权](/api/authentication)。

## 3. 统一响应

```json
{ "errCode": 0, "errMsg": "", "errDlt": "", "data": { } }
```

- `errCode = 0` 表示成功；非 0 时 `errMsg` 为稳定英文码，`errDlt` 为细节。
- 错误码见 [错误码](/api/errors)。
- 大整数（`seq`、`conversation_seq`、时间戳以外的 ID 数值）**一律字符串**返回，避免 JS 精度丢失。

## 4. 通用约定

| 约定 | 说明 |
| --- | --- |
| 分页 | 请求体 `pagination: { pageNumber, showNumber }`；返回 `total` |
| 幂等 | 消息类接口带 `clientMsgID`；重复提交返回原 `serverMsgID` 与原 `seq` |
| 增量 | 会话/好友/群用 `version` 增量，不用时间戳 |
| 时间 | 毫秒时间戳（number），与时区无关 |
| 压缩 | 服务端启用 gzip，客户端按需带 `Accept-Encoding` |
| CORS | 由 `mw.CorsHandler()` 统一处理，Web 端不需要额外代理绕过 |

## 5. 相关文档

- 详细字段与示例：[REST 核心接口](./core)、[官方账号 / RTC / 表情](./official-rtc-sticker)
- 原始接口文档：`server/reference/API_REFERENCE.md`
- OpenAPI 规范：[OpenAPI](/api/openapi/)