---
title: "Logto / OIDC"
description: "AIM 用 Logto 做账户中心：服务端只信任指定 Application 的令牌，account_id 只由服务端换取"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/config/config.go（authn）、internal/api/authn.go"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# Logto / OIDC

## 1. 角色划分

| 侧 | 持有 | 不持有 |
| --- | --- | --- |
| Logto | 用户凭证、MFA、OIDC 签发 | AIM 业务身份 |
| aim-server | Logto 校验配置（issuer / clientId / audiences）、account_id → user_id 映射 | 用户密码 |
| 客户端 | 自己那个 Logto Application 的 App ID 与回调地址 | 服务端 secret |

## 2. 服务端配置

```yaml
authn:
  autoProvision: true
  logto:
    issuer: https://<logto-issuer>
    clientId: <移动端 Application ID>
    audiences: [<API Resource indicator>]
    requireAudience: true
    allowOpaqueToken: false
  tokenPolicy:
    accessTokenMinutes: 120
    refreshTokenDays: 30
```

- `issuer` 必须来自真实部署的 Discovery 文档，不能猜。
- `clientId` 是**登录边界**：只允许该应用签发的令牌换 AIM Token。
- `allowOpaqueToken: true` 时改用 userinfo 校验（适用于 Logto 默认不可解析令牌）。

## 3. 交换流程

```mermaid
sequenceDiagram
  participant APP as 客户端
  participant LOGTO as Logto
  participant SRV as aim-server
  APP->>LOGTO: OIDC 授权
  LOGTO-->>APP: Access Token（sub）
  APP->>SRV: POST /auth/logto/exchange
  SRV->>LOGTO: JWKS 验签 / userinfo
  SRV->>SRV: sub(account_id) → user_id（autoProvision 可建号）
  SRV-->>APP: AIM Access + Refresh Token
```

## 4. 常见问题

| 现象 | 原因 |
| --- | --- |
| exchange 返回 400 | `clientId` 与令牌签发方不匹配（例如用了 Web 应用） |
| audience 校验失败 | `requireAudience: true` 但令牌无 `aud` |
| 新增用户在 AIM 侧不存在 | `autoProvision` 关闭且未做映射 |
| 换设备后 user_id 变了 | 错误地用 `account_id` 或昵称当主键 |