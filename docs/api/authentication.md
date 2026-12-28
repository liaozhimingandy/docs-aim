---
title: "认证与鉴权"
description: "AIM 的三段式认证：Logto（账户中心）登录 → 交换 AIM Access/Refresh Token → 设备与会话管控；以及 Web 扫码登录"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/authn.go、internal/api/router.go、internal/rpc/auth"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 认证与鉴权

## 1. 三段式模型

```mermaid
sequenceDiagram
  participant U as 用户
  participant APP as 客户端
  participant LOGTO as Logto / OIDC
  participant AIM as aim-server
  U->>APP: 登录
  APP->>LOGTO: OIDC 授权码 / 密码流程
  LOGTO-->>APP: Logto Access Token（含 sub）
  APP->>AIM: POST /auth/logto/exchange（Logto Token）
  AIM->>LOGTO: 校验签名与有效期
  AIM->>AIM: account_id → user_id 映射（新建或复用）
  AIM-->>APP: AIM Access Token + Refresh Token + 设备信息
  APP->>AIM: 后续请求带 token 头
  AIM->>AIM: 校验签名 / 会话未撤销 / 账号未被禁用
```

关键约束：

1. **`account_id` 只由服务端用 Logto 凭证换取**，客户端传的 `account_id` 一律忽略。
2. `user_id` 是 AIM 内部 UUIDv7，永久稳定；改 `user_name` 不影响 `user_id`。
3. Token 校验是**四重**：签名 + 有效期 + 会话撤销黑名单（`AIM_SESSION_REVOKED:<sessionID>`）+ 账号状态（`AIM_ACCOUNT_GUARD`，最终以 PostgreSQL 为准）。

## 2. 接口清单

| 方法 | 路径 | 凭据 | 说明 |
| --- | --- | --- | --- |
| POST | `/auth/logto/exchange` | Logto Token | 换取 AIM Token，首次登录会创建用户与设备 |
| POST | `/auth/token/refresh` | Refresh Token | 续期，返回新 Access Token |
| POST | `/auth/qr/create` | 无 | Web 发起扫码登录，返回二维码与轮询凭据 |
| POST | `/auth/qr/poll` | poll_secret | 轮询扫码状态 |
| POST | `/auth/qr/cancel` | poll_secret | 取消扫码 |
| POST | `/auth/qr/scan` | AIM Token（移动端） | 移动端扫码 |
| POST | `/auth/qr/confirm` | AIM Token（移动端） | 移动端确认登录 |
| GET | `/auth/devices` | AIM Token | 当前账号的设备列表 |
| GET | `/auth/devices/events` | AIM Token | 设备变更事件（供客户端实时刷新） |
| POST | `/auth/devices/revoke-others` | AIM Token | 踢掉其他设备 |
| POST | `/auth/devices/:device_id/revoke` | AIM Token | 踢掉指定设备 |
| POST | `/auth/logout` | AIM Token | 当前设备登出 |
| POST | `/auth/logout-all` | AIM Token | 全部设备登出 |
| GET/POST | `/auth/settings` | AIM Token | 账号级设置 |
| POST | `/auth/get_user_token` | 管理员代发 | 运维/测试用，需管理员身份 |
| POST | `/auth/get_admin_token` | 管理员代发 | 管理端 Token |
| POST | `/auth/parse_token` | — | 解析 Token 内容（调试用） |
| POST | `/auth/force_logout` | 管理员 | 强制某用户下线 |

## 3. 单端在线策略

- 维度：**平台级**（移动端 / 电脑端 / Web 端各允许一台）。
- 落地：Redis `aim:{env}:UID_PID_TOKEN_STATUS:<userID>:<platformID>` 记录当前有效 Token；新登录覆盖旧值，旧 Token 在下次请求时被判失效。
- 被踢端通过 `devices/events` 或长连接断开事件感知，客户端应回到登录页而不是继续重试。

## 4. Web 扫码登录

```mermaid
sequenceDiagram
  participant W as Web
  participant S as aim-server
  participant M as 移动端 App
  W->>S: POST /auth/qr/create
  S-->>W: qr_id + poll_secret + 二维码载荷
  M->>S: POST /auth/qr/scan（携带 AIM Token）
  M->>S: POST /auth/qr/confirm
  W->>S: POST /auth/qr/poll（poll_secret）
  S-->>W: 状态 confirmed + AIM Token
```

要点：扫码只授权**登录**，不复制移动端 Token；Web 的 `base_url` 为 `/chat/`，见 [Web 集成](/clients/web/)。

## 5. 账号管控（管理员）

`/admin/users` 分组（双重管理员校验）支持：禁用/恢复用户、阻止被禁用用户登录、使已有 Token 失效、强制下线全部设备。被禁用用户即使 Token 未过期也会被 `AIM_ACCOUNT_GUARD` + 数据库状态拦下。

## 6. 客户端实现注意

| 端 | 注意点 |
| --- | --- |
| Android / iOS | Logto 登录在原生层完成，Token 交给 SDK Core 保管；SDK 负责刷新与 401 恢复（重建会话，不要向用户抛 SQL 错误） |
| Web | 通过 `/auth/qr/*` 扫码登录；不开放表情市场等移动端专属功能 |
| 全部 | 不要把 Refresh Token 落到明文日志；不要用 `account_id` 当业务主键 |