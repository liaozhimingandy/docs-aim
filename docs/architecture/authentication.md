---
title: "认证架构"
description: "user_id（UUIDv7）是 AIM 内部稳定主键，user_name 是可选的公开唯一用户名（/user/set_user_name、/user/check_user_name）。数字 aim_id 已废弃，不再用于对外身份。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/AUTHENTICATION_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（配置与端点在 `config/aim-api.yml`、`internal/api/router.go` 中可直接核对）
> 适用范围：接入新客户端、排查登录问题、安全评审
> 最后更新时间：2026-12-28

## 1. 三段式身份模型

| 层 | 标识 | 签发方 | 有效期 | 用途 |
| --- | --- | --- | --- | --- |
| 身份认证 | Logto access token（opaque） | Logto（`account.alsoapp.com/oidc`） | 由 Logto 控制 | 仅用于 `/auth/logto/exchange` |
| 账户映射 | `account_id` | AIM Server（校验 userinfo 后写入 `user.account_id`） | 永久 | 服务端唯一可信外部身份 |
| IM 会话 | AIM `accessToken` / `refreshToken` | AIM Server（`/auth/token/refresh`） | 120 分钟 / 30 天 | 所有业务 API 与 WS 握手 |

`user_id`（UUIDv7）是 AIM 内部稳定主键，`user_name` 是可选的公开唯一用户名（`/user/set_user_name`、`/user/check_user_name`）。数字 `aim_id` 已废弃，不再用于对外身份。

## 2. 关键配置（真实值）

```yaml
# config/aim-api.yml
authn:
  autoProvision: true                 # 首次 Logto 登录自动建 AIM 用户
  logto:
    issuer: "https://account.alsoapp.com/oidc"   # 必须与 Discovery 完全一致（含 /oidc）
    clientId: "tgepy9wjp0tufuwnkl4o7"            # 仅此移动端 App 的令牌可换 AIM Token
    audiences: []
    requireAudience: false
    allowOpaqueToken: true            # Logto 原生应用默认不签发可解析 JWT，改用 userinfo 校验
  tokenPolicy:
    accessTokenMinutes: 120
    refreshTokenDays: 30
  qrLogin:
    expireSeconds: 120
    pollIntervalMillis: 2000
    ticketPrefix: "aim://login"
```

## 3. 端点清单

| 端点 | 说明 | 认证 |
| --- | --- | --- |
| `POST /auth/logto/exchange` | Logto token → AIM token | 携带 Logto token |
| `POST /auth/token/refresh` | 刷新 AIM access token | refreshToken |
| `POST /auth/get_user_token` | 兼容旧链路取 token | 内部/受限 |
| `POST /auth/get_admin_token` | 管理员 token | 管理员 |
| `POST /auth/parse_token` | 解析 token | token |
| `POST /auth/force_logout` | 强制下线 | 管理员/本人 |
| `POST /auth/qr/create`、`/auth/qr/poll`、`/auth/qr/cancel` | Web 扫码登录票据 | 匿名可 create/poll |
| `POST /qr/scan`、`POST /qr/confirm` | 移动端扫码与确认 | 已登录移动端 |
| `POST /logout`、`POST /logout-all` | 登出 / 全设备登出 | token |
| `GET /devices`、`POST /devices/:device_id/revoke`、`POST /devices/revoke-others` | 设备管理 | token |

## 4. 扫码登录时序

```mermaid
sequenceDiagram
  participant W as Web
  participant A as aim-api
  participant P as PostgreSQL
  participant M as 移动端
  W->>A: /auth/qr/create → {ticket, qrPayload=aim://login?ticket=...}
  loop 每 2000ms，最长 120s
    W->>A: /auth/qr/poll {ticket}
    A-->>W: pending / scanned / confirmed(+tokens) / expired
  end
  M->>A: /qr/scan {ticket}（已登录）
  M->>A: /qr/confirm {ticket, approve}
  A->>P: 写 auth_qr_logins 状态
```

票据表 `auth_qr_logins`；`qr/*` 组另有 `healthz`/`readyz` 供探活。

## 5. Token 与设备策略

- `share.multiLogin.policy = 1`：Android / iOS / Windows / Mac / Web 每类端仅允许 1 个实例在线；`maxNumOneEnd = 30`。
- 同端重复登录：msggateway 踢掉旧连接并 `authClient.KickTokens`；若 token 完全相同则不踢（避免误杀同 token 重连）。
- 强制下线：`/admin/users/:user_id/force-logout`、`/logout-all` 会使既有 token 失效（Redis 黑名单 + `auth_sessions`）。
- Token 刷新不改变 `user_id`。

## 6. 安全边界（必须遵守）

1. 客户端不得自行把 `account_id` 传给服务端作为身份依据。
2. `ginAdminAuth` 仅校验 token 有效性，**不是**管理员判定；管理接口必须调用 `requireAdmin`。
3. `/statistics/*` 已在本轮修复中挂载 `ginAdminAuth + ginRequireAdmin`（此前匿名可拉全站运营数据，属已修复缺陷）。
4. 明文密码、密钥、私钥禁止出现在仓库、镜像与日志中；`object-storage.secretAccessKey`、`rtc.livekitAPISecret` 只走环境变量。
5. 外部连接 PostgreSQL 必须 `sslmode=require`（含证书校验），仓库默认 `disable` 仅供本机开发。

## 7. 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `logto/exchange` 返回鉴权错误 | issuer 不匹配（缺 `/oidc`）或 clientId 非移动端 App | 对照 Logto Discovery 文档 |
| 换 token 报 aud 校验失败 | `requireAudience` 与 Logto 配置不一致 | 本部署为 `false` |
| 扫码一直 pending | Web 轮询超过 120s 或移动端未确认 | 重新 create |
| 旧 token 仍可访问 | 黑名单写入失败 / Redis 不可用 | 检查 Redis 与 `auth_sessions` |

## 8. 相关文档

[architecture/SERVICE_BOUNDARIES.md](./service-boundaries) · [../security/SECURITY_ARCHITECTURE.md](./security) · [../api/REST_API_CORE.md](../api/rest/core)