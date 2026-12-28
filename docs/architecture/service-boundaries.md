---
title: "服务职责边界"
description: "责任铁律："
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/SERVICE_BOUNDARIES.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（依据 `internal/`、`config/`、`router.go` 真实实现）
> 适用范围：架构评审、故障定位、需求归属判断
> 最后更新时间：2026-12-28

## 1. 边界总表

| 服务/组件 | 负责 | 不负责 | 数据归属 | 失败影响 |
| --- | --- | --- | --- | --- |
| **Logto 账户中心** | 用户身份认证（OIDC/PKCE）、凭证管理、MFA、SSO | IM 用户、会话、消息、好友关系、推送 | 账户凭证、OIDC 元数据 | 全部登录失败；已登录用户可继续用 AIM Token 至过期（120 分钟） |
| **AIM Server / aim-api** | 校验账户中心凭证、映射 AIM 用户、AIM Token 签发与刷新、业务 API、对象存储签名、LiveKit Token 签发 | 可信身份判定（交给 Logto）、媒体转发、UI | `user`/`users`、业务表 | 全端不可用 |
| **aim-msggateway** | WebSocket 握手鉴权、在线状态、同端互踢、消息下行 | 消息落库（交给 msgtransfer/rpc-msg） | Redis 在线态 | 实时消息中断，REST 仍可用 |
| **aim-msgtransfer** | Kafka 消费、消息落库与投递编排 | 业务校验 | `messages`、`seq_*` | 消息延迟，客户端补拉可恢复 |
| **aim-rpc-msg / conversation / friend / group / user / auth / third / qr** | 领域逻辑与存储访问 | 对外暴露（仅内网） | 各自表 | 对应功能不可用 |
| **aim-crontask** | 广播 drain、定时发布、认证过期等周期任务 | 实时请求 | 任务相关表 | 定时能力停滞（不阻塞收发） |
| **aim-push** | 离线推送编排 | 平台推送通道本身 | 推送令牌 `devices` | 离线收不到通知，登录后补拉 |
| **LiveKit** | WebRTC 房间、媒体转发、TURN | IM 会话、消息、通话记录（业务态在 AIM） | 房间/参与者（临时） | 通话不可用，消息不受影响 |
| **RustFS** | S3 对象存储 | 业务权限判定（由 API 签名控制） | 对象与 bucket | 图片/文件/表情不可读写 |
| **PostgreSQL** | 全部持久业务数据 | 缓存、在线态 | — | 全站不可用 |
| **Redis** | 在线态、限流、Token 黑名单、缓存 | 持久业务数据 | — | 在线态异常、限流失效；业务可降级 |
| **Kafka** | 消息投递缓冲 | 长期存储 | — | 消息投递延迟 |
| **Nginx** | TLS 终止、统一入口、路径分流、静态资源 | 业务鉴权 | — | 全站不可达（内部服务仍可直连排查） |

## 2. 认证与授权责任划分（重点）

```
客户端 → Logto（OIDC 授权码 + PKCE）→ 得到 Logto access token（本部署为 opaque token）
客户端 → POST /auth/logto/exchange {logtoToken} → 服务端调 userinfo 校验
        → 服务端解析 sub 得到 account_id → 映射/创建 AIM 用户（autoProvision=true）
        → 返回 AIM accessToken(120min) + refreshToken(30d)
```

责任铁律：

- **account_id 只能由服务端在验证 Logto 凭证后取得**；任何客户端传入的 account_id 一律视为不可信，不得用于身份映射。
- AIM Server **不实现**密码、短信验证码、MFA 等账户能力；也不允许在 AIM 侧重造一套认证体系。
- `user_id`（UUIDv7）是 AIM 内部稳定标识，与 `account_id` 一对一绑定，永不因重新登录变化。
- 管理员能力：`ginAdminAuth` 只校验 token 有效，**不判管理员**；真正的管理员判定在各 handler 内的 `requireAdmin` → `authverify.CheckAdmin(c, imAdminIDs)`，名单来自 `share.imAdminUserID`。命名易误用，新增管理接口必须显式调用 `requireAdmin`。

## 3. 消息链路归属

| 阶段 | 归属 | 说明 |
| --- | --- | --- |
| 发送校验（会话权限、黑名单、禁言） | rpc-msg | 不通过直接返回业务错误码 |
| 幂等 | rpc-msg + `msg_idempotency` | 以 `client_msg_id` 去重 |
| 序号分配 | rpc-msg + `seq_conversations` | BIGINT，对外字符串 |
| 落库 | msgtransfer | `messages` 表 |
| 在线下行 | msggateway | 按 userID + platformID 找连接 |
| 离线推送 | push + `devices` | FCM/APNs |
| 客户端补拉 | 客户端调 `/msg/pull_msg_by_seq` | 断线重连后按 seq 补齐 |

## 4. 官方账号业务边界

- 官方账号是**独立业务主体**（`im_official_account`），不是好友关系；关注表 `im_official_account_follower` 只被 `official_account.go` / `official_content.go` 读取。
- AIM 团队系统通知（安全告警）**不读关注表**，因此用户取关官方账号不会丢失安全通知。
- 广播投递只记台账（`im_official_account_broadcast_delivery`），不保证"已读"。状态机：`PENDING → SENDING → DELIVERED/FAILED/SKIPPED`，10 分钟租约防重复投递。
- 详细设计见 [OFFICIAL_ACCOUNT_AND_EPHEMERAL_ARCHITECTURE.md](./ephemeral-message)。

## 5. 失败处理与降级原则

| 场景 | 行为 |
| --- | --- |
| Redis 不可用 | 在线态/限流失效，业务读写继续；不得把核心链路做成强依赖 Redis 的硬失败 |
| LiveKit 不可用 | RTC 接口报错，消息/会话不受影响；对账任务记录异常队列 |
| RustFS 不可用 | 上传/下载失败，文本消息不受影响 |
| Logto 不可用 | 新登录失败；已签发 AIM Token 在有效期内仍可用 |
| Kafka 积压 | 消息延迟，客户端靠 seq 补拉兜底 |

## 6. 相关文档

[SYSTEM_ARCHITECTURE.md](./system-overview) · [AUTHENTICATION_ARCHITECTURE.md](./authentication) · [../security/SECURITY_ARCHITECTURE.md](./security)