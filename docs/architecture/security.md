---
title: "安全架构"
description: "**铁律**：ginAdminAuth 不判管理员；任何管理接口漏掉 requireAdmin 即为越权缺陷。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "security/SECURITY_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（机制来自代码与配置）；威胁模型为分析结论，非渗透测试报告
> 适用范围：安全评审、上线前检查
> 最后更新时间：2026-12-28

## 1. 认证与授权分层

| 层 | 机制 | 校验点 |
| --- | --- | --- |
| 身份 | Logto OIDC（userinfo 校验 opaque token） | `/auth/logto/exchange` |
| 会话 | AIM accessToken 120min + refreshToken 30d | 中间件 + 各 handler |
| 管理 | `ginAdminAuth`（token 有效）+ `requireAdmin`（`authverify.CheckAdmin`，名单 `share.imAdminUserID`） | 管理接口 |
| 设备 | `devices` 表 + `policy=1` 单端在线 | msggateway 踢线 |
| 内容权限 | 能力位 `capabilities` + 成员角色（官方账号） | 官方账号 handler |

**铁律**：`ginAdminAuth` 不判管理员；任何管理接口漏掉 `requireAdmin` 即为越权缺陷。

## 2. 身份与 Token 安全

| 项 | 要求 |
| --- | --- |
| account_id | 只能服务端取得，禁止信任客户端 |
| refreshToken | 30 天；与设备绑定；可被 `/logout-all` 失效 |
| 强制下线 | Redis 黑名单 + `auth_sessions`；`/admin/users/:id/force-logout` |
| 禁用账号 | 阻止登录 + 失效既有 token（`1103`） |
| 受保护账号 | `imAdmin`/系统账号不可被禁用（`1105`） |
| Token 泄漏 | 短有效期 + 可踢线；不支持"永生 token" |

## 3. 传输与证书

- 全链路 HTTPS/WSS；内部服务 HTTP 不出网。
- 自签 CA + 客户端内置根证书；Android/iOS/Go 均需校验证书，**禁止关闭校验**。
- Web 端无法靠网页建立系统信任（已知限制，需系统导入 CA）。
- PostgreSQL 外部连接 `sslmode=require`。
- Nginx 不代理 WebRTC 媒体；媒体端口单独放行。

## 4. 数据保护

| 数据 | 措施 |
| --- | --- |
| 密钥/口令 | 仅环境变量/Secret，仓库零明文（默认开发值需在生产替换） |
| 消息正文 | 传输加密；阅后即焚支持服务端销毁（`content_purged`） |
| 一次性查看 | `im_view_once_payload` 单次读取即失效 |
| 对象存储 | `publicRead=false`，全部预签名；URL 由固定 publicEndpoint 生成 |
| 审计 | `im_official_account_audit_log` 只追加 |
| 日志 | 禁止打印 token、密码、私钥；SDK 日志上报前脱敏 |

## 5. 已修复的高危问题（本轮代码质量审计）

| 编号 | 问题 | 修复 | 证据 |
| --- | --- | --- | --- |
| SEC-1 | `/statistics/*` 四个接口零鉴权，匿名可拉全站运营数据 | 挂 `ginAdminAuth` + `ginRequireAdmin` | `TestGinRequireAdmin` 3/3 PASS |
| SEC-2 | 官方账号广播并发重复投递（非安全但影响一致性） | 迁移 `0036` 在途态 + 租约 | 测试已写、执行 BLOCKED（Docker） |

## 6. 威胁模型（简版 STRIDE）

| 威胁 | 场景 | 缓解 |
| --- | --- | --- |
| 身份伪造 | 客户端传 account_id | 服务端只信 Logto 校验结果 |
| Token 重放 | 旧 token 继续用 | 短 TTL + 黑名单 + 踢线 |
| 越权访问 | 普通用户调管理接口 | `requireAdmin` + 测试覆盖 |
| 信息泄露 | 预签名 URL 外泄 | 短有效期签名；桶不公开 |
| 拒绝服务 | WS 连接耗尽 | 10 万连接上限 + 单端策略 |
| 内容滥用 | 官方账号刷屏 | 多作用域限流（follow 30/min 等） |
| 数据残留 | 阅后即焚后仍可读 | 服务端销毁 + 客户端缓存清理 |
| 供应链 | 上游依赖 | 不使用 OpenIM 上游依赖；依赖审计（`govulncheck` 未执行，BLOCKED） |

## 7. 未完成 / 未验证

| 项 | 状态 | 说明 |
| --- | --- | --- |
| 依赖漏洞扫描 | BLOCKED | `govulncheck`、`npm audit`、Gradle check 均未执行 |
| 渗透测试 | NOT_VERIFIED | 无 |
| 客户端 token 存储（Keychain/Keystore） | NOT_VERIFIED | 需按端核对 |
| `u_aim_team` 双身份拆分 | PLANNED（P3） | 系统账号与官方账号主体耦合 |
| 日志脱敏审计 | NOT_VERIFIED | 未逐条核对 |

## 8. 上线前安全检查清单

- [ ] 生产无默认口令（`aim123`、`aim12345`、`secret: aim123`）
- [ ] 所有管理接口都有 `requireAdmin`
- [ ] PG/Redis 不暴露公网，`sslmode=require`
- [ ] 对象存储桶非公开
- [ ] 客户端证书校验未被关闭
- [ ] 10001 归属正确
- [ ] LiveKit secret 仅在服务端
- [ ] 日志无敏感信息

## 9. 相关文档

[../architecture/AUTHENTICATION_ARCHITECTURE.md](./authentication) · [../api/ERROR_CODES.md](../api/errors) · [../deployment/PORTS_DOMAINS_TLS.md](../deployment/domains)