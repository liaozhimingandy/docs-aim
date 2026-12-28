---
title: "服务端认证与安全"
description: "服务端的安全执行点：Token 校验链、账号管控、管理员鉴权、密钥与 TLS、Webhook 验签"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go（中间件）、internal/api/authn.go、pkg/authverify、pkg/common/config/security.go"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 服务端认证与安全

## 1. 中间件链（每个请求都过）

```
gzip → prommetrics → Recovery → CORS → operationID → GinParseToken(auth)
```

- `GinParseToken` 解析请求头 `token`，得到 `user_id` 与设备上下文；失败直接 401。
- 管理员分组额外挂 `ginAdminAuth` + `ginRequireAdmin(IMAdminUserID)`。
- LiveKit Webhook 路径 `/rtc/webhook/*` 跳过 operationID，改用**独立 JWT 验签**（LiveKit 侧签名）。

## 2. Token 校验四重判定

| 判定 | 依据 |
| --- | --- |
| 签名与有效期 | AIM Token 签名密钥（`SHARE_SECRET`） |
| 会话未撤销 | Redis `AIM_SESSION_REVOKED:<sessionID>` |
| 账号状态 | Redis `AIM_ACCOUNT_GUARD:<userID>`，**最终回源 PostgreSQL** |
| 设备在线槽位 | Redis `UID_PID_TOKEN_STATUS:<userID>:<platformID>`，单端在线策略 |

任何一项不通过都拒绝请求；缓存缺失时回源数据库，不允许“缓存无记录就放行”。

## 3. 身份边界

| 规则 | 说明 |
| --- | --- |
| `account_id` 只能服务端换取 | 客户端传入的 `account_id` 一律忽略 |
| `user_id` 不可由客户端指定 | 服务端生成 UUIDv7，带 `u_` 前缀 |
| `user_name` 唯一性由数据库约束保证 | 改名不影响 `user_id` |
| 管理员身份来自配置 | `IM_ADMIN_USER_ID` + 管理员 Token，双重校验 |

## 4. 密钥与凭据

| 凭据 | 存放 | 泄漏影响 |
| --- | --- | --- |
| `SHARE_SECRET` | 环境变量 / Secrets | 可伪造任意用户 Token，**最高危** |
| `POSTGRES_PASSWORD` / `REDIS_PASSWORD` | 环境变量 | 直连数据 |
| `RTC_LIVEKITAPIKEY/SECRET` | 环境变量 | 可签发任意房间 Token |
| Logto `clientId` | YAML 配置 | 决定哪些应用能登录（非密钥，但影响登录边界） |
| 自签 CA 私钥 | 仅服务端 | 可签发任意内网证书 |

规则：密钥不进 Git、不进日志（日志只打 key 名）、不进错误响应体。

## 5. 传输安全

- 所有外部流量经 Nginx 的 HTTPS/WSS，**内部服务之间走 HTTP**（同宿主机/Compose 网络）。
- 证书为自签 CA 签发，各端 App 内置根证书；不替换为公网受信证书。
- `insecureSkipVerify` 默认关闭，只有在明确的内网调试场景才允许临时开启并记录原因。

## 6. 管理端能力（`/admin/users`、`/statistics`）

| 能力 | 效果 |
| --- | --- |
| 禁用 / 恢复用户 | 禁用后无法登录，已在线连接被踢 |
| 使 Token 失效 | 已签发 Token 立即不可用 |
| 强制下线全部设备 | 清空该用户所有平台槽位 |
| 阻止被禁用用户登录 | 登录接口直接拒绝 |

## 7. 审计与合规注意

1. 安全相关变更（Token 策略、单端在线、账号管控）必须在 [ADR](/adr/) 留记录。
2. 日志不得记录完整 Token、密码、证书私钥。
3. 客户端本地缓存不得明文存 Refresh Token。
4. 详细的安全策略与历史审计见 [安全架构](/architecture/security)。