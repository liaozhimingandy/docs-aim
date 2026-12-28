---
title: "AIM 官方账号安全能力补齐报告（SECURITY_COMPLETION）"
description: "状态：**限流 COMPLETE（服务端）／人工审核闭环 COMPLETE（服务端 + 管理端 HTTP）／客户端审核 UI 未做** - 原则：不伪造自动审核能力；没有成熟审核服务就先做可用的人工闭环。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_SECURITY_COMPLETION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：**限流 COMPLETE（服务端）／人工审核闭环 COMPLETE（服务端 + 管理端 HTTP）／客户端审核 UI 未做**
- 原则：不伪造自动审核能力；没有成熟审核服务就先做可用的人工闭环。

---

## 1. 限流

### 1.1 设计

| 项 | 设计 |
| --- | --- |
| 存储 | 复用既有 Redis（`redisutil.NewRedisClient`），固定窗口计数 `oa:rl:<scope>:<subject>:<bucket>`，`INCR` + `EXPIRE` |
| 维度（subject） | 用户级（关注）、账号+操作人（发言/发内容）、账号级（广播） |
| 阈值来源 | `oa.DefaultRateLimits()` 只放默认值；`oa.RateLimitsFromEnv()` 支持 `AIM_OA_RL_<SCOPE>_LIMIT` / `_WINDOW` 覆盖 → **不写死在业务代码里** |
| 故障策略 | Redis 不可用 → `limiter = nil` → 放行（可用性优先），并打 warn |
| 超限响应 | 错误码 `1952 OfficialRateLimitedError`（SDK Core 侧同名映射） |

### 1.2 默认阈值

| scope | 默认 | 作用点 |
| --- | --- | --- |
| `follow` | 30 / 分钟 | `Follow`、`Unfollow`（用户维度，合并计数，防刷关注数） |
| `official_msg` | 60 / 分钟 | `SendOfficialMessage`（账号+操作人） |
| `post_create` | 30 / 小时 | `CreatePost` |
| `post_publish` | 60 / 小时 | `PublishPost`、`SchedulePost` |
| `broadcast_new` | 10 / 小时 | `CreateBroadcast` |
| `broadcast_send` | 10 / 小时 | `StartBroadcast` |
| `notify` | 20 / 小时 | drain 内的每用户通知预算（`filterByNotifyBudget`） |

### 1.3 接入位置（逐点在代码里可查）

`internal/api/official_account.go`：`Follow`、`Unfollow`、`SendOfficialMessage`
`internal/api/official_content.go`：`CreatePost`、`PublishPost`、`SchedulePost`、`CreateBroadcast`、`StartBroadcast`
`pkg/officialaccount/dispatch.go`：`filterByNotifyBudget`（每用户通知预算）

### 1.4 超限的实际表现

`checkRate` → 超限 → `respondDomainErr` / 直接 `ErrOfficialRateLimited` → HTTP 错误码 1952。
测试侧：本机未配 Redis 时 `limiter=nil`，因此**限流逻辑本身没有端到端命中证据**（见 §4）。

---

## 2. 内容审核（人工闭环）

### 2.1 状态模型

`im_official_account_post` 新增 4 列（迁移 `0034`）：

| 列 | 取值 | 语义 |
| --- | --- | --- |
| `moderation_status` | `NONE` / `PENDING` / `APPROVED` / `REJECTED` | 平台人工审核结论 |
| `moderation_note` | text | 审核意见（运营可见） |
| `moderated_by` | text | 审核人（平台管理员 ID） |
| `moderated_at` | timestamptz | 审核时间 |

约束：`ck_im_official_account_post_moderation`（DO 块条件创建，可重复迁移）。
`im_official_account` 新增 `require_content_review boolean default false`——**按账号开关，不按 category 硬编码**。

> 关键设计：`status`（内容生命周期）与 `moderation_status`（审核结论）解耦。
> 这样「下架」不会污染「发布过一次」的历史，也不会让审核结论随发布状态漂移。

### 2.2 闸门逻辑

`oa.PublishDecision(requireReview, currentModeration)`：

| 账号需预审 | 当前审核结论 | 结果 |
| --- | --- | --- |
| false | 任意 | `PUBLISHED`，moderation 保持 |
| true | `APPROVED` | `PUBLISHED` |
| true | 其他 | `DRAFT` + `PENDING`（`need_review=true`） |

调用点：`CreatePost(publish=true)`、`PublishPost`、`SchedulePost`（排期额外要求已 APPROVED）。

### 2.3 平台端点（本轮新增，路由 43 个）

| 端点 | 作用 |
| --- | --- |
| `POST /official/admin/posts` | 按 `moderation_status` 分页查待审/已驳回队列（平台管理员） |
| `POST /official/admin/post/review` | `APPROVE` / `REJECT` / `TAKEDOWN` |
| `POST /official/admin/account/action` | 新增 `SET_REVIEW_POLICY`（开关预审）、`DISABLE`/`REVOKE_VERIFICATION` 后掐投递 |
| `POST /official/admin/report/handle` | 举报处理新增 `TAKEDOWN` 动作，直接下架被举报内容 |

审核动作语义：

| 动作 | status | moderation | 说明 |
| --- | --- | --- | --- |
| `APPROVE` | `DRAFT→PUBLISHED`（原 PUBLISHED 不变） | `APPROVED` | 通过后立即可见 |
| `REJECT` | `→DRAFT` | `REJECTED` | 退回修改，可重新提交 |
| `TAKEDOWN` | `→WITHDRAWN` | `REJECTED` | 下架，公开列表不再返回 |

全部动作写审计（`ADMIN_POST_APPROVE` / `ADMIN_POST_REJECT` / `ADMIN_POST_TAKEDOWN`，actor = 实际操作的管理员）。

### 2.4 举报链路

`ReportPost`（用户举报）→ `AdminListReports` → `AdminHandleReport`：
- `RESOLVE` / `REJECT` 仅关闭工单
- `TAKEDOWN` 关闭工单 **并**调用 `adminTakedownPost` 下架内容（写 `via=report` 审计字段）

### 2.5 测试证据

`TestOfficialModerationGate`：

| 断言 | 结果 |
| --- | --- |
| 默认不预审 → 发布即 `PUBLISHED` | PASS |
| 开预审 → 发布落 `DRAFT`+`PENDING`+`need_review=true` | PASS |
| 待审内容**不出现在公开 feed** | PASS |
| 管理员 `APPROVE` → `PUBLISHED`+`APPROVED` | PASS |
| 待审队列可按状态查询 | PASS |
| `TAKEDOWN` → `WITHDRAWN`+`REJECTED` | PASS |
| 审核审计 actor 为管理员 | PASS |

---

## 3. 其余安全项复核

| 项 | 状态 | 说明 |
| --- | --- | --- |
| 身份伪造（普通用户当官方发消息） | 已防 + 有测试 | `requirePermission(PermMessageReply)`；即使通过，消息由服务端以 `MsgFrom=SysMsgType` 代发，客户端无法伪造；E2E F/1 断言被拒 |
| 权限撤销即时生效 | 已防 + 有测试 | `memberOf` 每次实时查成员表，不缓存；E2E E/2 断言撤权后发布被拒 |
| 停用账号 / 撤认证后阻断待执行广播 | 已实现 + 有测试 | `CancelAccountDeliveries` + drain 前置检查 |
| IDOR（越权读他人账号后台数据） | 已防 | 所有账号维度读取都先 `requirePermission`；`ListPosts(include_drafts)` 仅对有 `post.write` 者生效 |
| 审计双主体 | 已实现 | `(official_account_id, actor_user_id)` + source/ip/ua |
| 内容发布频率限制 | 已实现 | `post_create` / `post_publish` |
| 广播频率限制 | 已实现 | `broadcast_new` / `broadcast_send` |
| 关注/取关频率限制 | 已实现 | `follow` |
| 同一用户接收通知频率 | 已实现 | `notify` 预算 |
| 内容举报与审核 | 已实现 | §2 |
| 账号限制发布 | 部分 | 现有手段：`DISABLE` 账号、收回 `post`/`broadcast` 能力、强制预审。未做「限时禁言」这种更细的运营惩罚（P3） |
| 企业成员撤权即时失效 | 已实现 | 与 E 场景一致 |

---

## 4. 明确未验证的部分（不允许写成通过）

| 项 | 原因 |
| --- | --- |
| 限流真实触发（返回 1952） | 本机无 Redis 接入 API 测试进程；`limiter=nil` 时按设计放行。要在有 Redis 的环境跑一次「刷 N+1 次断言 1952」才算端到端验证 |
| 自动审核（OCR/NLP/词库） | 未做，也不伪造。当前是纯人工闭环 |
| 审核 UI（平台后台页面） | 未做。仅有服务端 + HTTP 端点；管理动作需要 Postman/脚本调用 |
| 客户端审核状态展示（Android/iOS/Web） | 未做。`Post.moderation_status` 已进协议，客户端可展示但 UI 未接 |
| 渗透测试 / 越权扫描 | 未做 |

---

## 5. 结论

「基础限流」「人工审核闭环」两条验收项**成立**（服务端）。限流因为本机无 Redis 接入测试进程，**只有代码与接入点证据，没有 1952 的实际命中证据**，按规则标注为 `PARTIAL`。