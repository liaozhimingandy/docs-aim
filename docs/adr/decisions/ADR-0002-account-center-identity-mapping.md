---
title: "ADR-0002：统一账户认证与 AIM 用户映射"
description: "状态：已接受 - 日期：2026-12-28（记录既有决策） - 决策归属：架构 / Server"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/adr/ADR-0002-account-center-identity-mapping.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：已接受
- 日期：2026-12-28（记录既有决策）
- 决策归属：架构 / Server

## 背景与问题

AIM 需要账号体系（注册、登录、MFA、第三方登录），但自建完整账户中心成本高且易出安全问题。同时 IM 侧必须有稳定的内部用户标识，且不能被客户端伪造。

## 决策

1. 认证交给 **Logto（OIDC）**：`issuer=https://account.alsoapp.com/oidc`，移动端 App `clientId=tgepy9wjp0tufuwnkl4o7`。
2. AIM Server 校验 Logto token 后映射 AIM 用户：
   - `allowOpaqueToken=true` → 用 **userinfo** 校验（Logto 原生应用默认不签发可解析 JWT）；
   - `autoProvision=true` → 首次登录自动创建 AIM 用户；
   - `sub` 落库为 `account_id`；AIM 内部 `user_id` 为 UUIDv7，永久稳定。
3. **account_id 只能由服务端在验证凭证后取得**，客户端传入的一律不可信。
4. AIM 侧再签发自己的 `accessToken(120min)` / `refreshToken(30d)`，业务 API 与 WS 都用 AIM token，不直接用 Logto token。
5. 不在 AIM 侧重造密码/MFA；账户能力以 Logto 为唯一权威。

## 选择原因

- 安全边界清晰：凭证由专业组件管理，AIM 只做映射与业务授权。
- 支持后续接入 MFA、SSO、第三方登录而不改 IM 数据模型。
- AIM token 短周期 + refresh，便于强制下线与设备撤销。

## 考虑过的替代方案

| 方案 | 否决原因 |
| --- | --- |
| AIM 自建账号密码体系 | 安全责任与改造成本高，重复实现 |
| 客户端直传 account_id | 可伪造，等于无认证 |
| 业务全程使用 Logto token | 无法做 IM 侧细粒度会话/设备治理；opaque token 每次校验成本高 |

## 优缺点

- 优点：认证与业务解耦；可强制下线；身份可追溯。
- 缺点：登录链多一跳（Logto → exchange），Logto 故障影响新登录；`issuer` 必须与 Discovery 完全一致（含 `/oidc`），配置错误即全端登录失败。

## 实施状态

IMPLEMENTED。证据：`config/aim-api.yml` 的 `authn` 段、`/auth/logto/exchange`、`/auth/token/refresh`、表 `user`/`users`/`auth_sessions`/`auth_refresh_tokens`/`devices`。

## 后续调整条件

若改用自建 OIDC 或更换 IdP，需同时评估 `account_id` 迁移策略与已签发 token 的失效方案，并新增 ADR。