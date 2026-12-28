---
title: "AIM 安全审计"
description: "审计取向：**按可利用路径定性**，不按扫描器告警定性。每条都写清「谁能触发、触发后能拿到什么」。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_SECURITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


审计取向：**按可利用路径定性**，不按扫描器告警定性。每条都写清「谁能触发、触发后能拿到什么」。

---

## 1. 本轮确认并修复

### SEC-1（P1）平台运营指标未授权访问

- 接口：`POST /statistics/user/register`、`/statistics/user/active`、`/statistics/group/create`、`/statistics/group/active`
- 利用路径：**无需 token、无需登录**，直接 POST 即可拿到全站注册量、活跃用户数、活跃群数。
- 影响：业务数据泄露（用户规模、增长曲线）；可用于竞品/黑产摸清体量，也可作为撞库前的目标确认。
- 根因：`internal/api/router.go` 里这 4 条路由直接透传 RPC，全局 `GinParseToken` 只解析不拦截，handler 内也没有 `requireAdmin`。
- 修复：分组级加 `ginAdminAuth`（校验 token 有效）+ `ginRequireAdmin`（校验属于 `Share.IMAdminUserID`）。
- 验证：`internal/api/admin_stats_authz_test.go` 三子用例通过（管理员放行 / 普通用户拒绝 / 匿名拒绝，且拒绝时必有错误响应体）。
- 遗留：**行为变更**——这 4 个接口不再是公开接口，运营后台账号必须加入 `IMAdminUserID`。

### SEC-2（P1）广播投递重复触发（滥用面）

- 虽然不是传统漏洞，但「一次点击 → 用户收到两条通知」在风控上等价于**放大骚扰能力**。
- 修复见 Server 审计 Q1（在途态 + 租约）。

---

## 2. 已核查未发现问题的点

| 项 | 核查方式 | 结论 |
| --- | --- | --- |
| SQL 注入 | 官方账号全部 SQL 走 `$1/$2` 参数化（`pkg/officialaccount/*.go`、`internal/api/official_*.go`） | 未发现字符串拼接 |
| 官方账号身份伪造 | 私聊发送者由服务端按成员关系与账号状态决定，客户端不能指定 `send_id`；`isAimTeamServerMsg` 只对配置的团队账号生效 | 未发现绕过路径（E2E 场景 F 有对应断言，但本轮未执行） |
| 越权访问官方内容 | `ListPosts` 的 `include_drafts` 仅对具备 `post.write` 的成员生效；草稿不出现在公开信息流 | 逻辑正确 |
| 路径穿越 / 任意文件 | `/object/*name`、`/sticker/file/*path` 这类 catch-all 沿用既有实现，本轮未改动 | 未复核（属既有代码，不在本轮改动面） |
| 敏感信息进日志 | 新增代码只记录账号 ID、投递条数、错误摘要（`truncate(err,300)`） | 未发现 token/手机号/正文入日志 |
| 认证过期绕过 | 服务端 cron 权威判定 `EXPIRED` 并收回 `broadcast` 能力，不依赖客户端展示 | 正确 |

---

## 3. 未完成的安全工作（明确记录，不假称完成）

| 编号 | 缺项 | 风险 | 建议 |
| --- | --- | --- | --- |
| SEC-3 | 依赖漏洞扫描（`govulncheck` / `npm audit` / Gradle dependency check）**全部未执行** | 中（未知） | 需外网与工具安装；建议进 CI 固定步骤 |
| SEC-4 | 限流 1952 的端到端命中未验证（需 Redis 运行实例） | 中 | 在测试环境跑一次超阈值请求 |
| SEC-5 | Web 端 CSP / XSS 专项未做 | 中 | 需结合构建产物与页面实际渲染评估 |
| SEC-6 | 群成员权限校验、多租户隔离本轮未逐接口复核 | 中 | 属既有模块，建议单独专项 |
| SEC-7 | TLS 自签 CA 校验逻辑未复核（客户端内置根证书方案） | 低-中 | 既有方案，回归时确认未被绕过 |

---

## 4. 结论

本轮**发现并修复 1 个真实 P1 未授权访问**（可通过匿名 HTTP 请求复现），并修掉 1 个会放大骚扰面的 P1 逻辑缺陷。其余安全项按「已验证 / 未验证」分开记录，未把未跑的扫描写成通过。