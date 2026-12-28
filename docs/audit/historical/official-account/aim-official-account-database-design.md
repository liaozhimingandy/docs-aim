---
title: "AIM 官方账号平台数据库设计"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_DATABASE_DESIGN.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 迁移文件：`pkg/common/storage/database/pg/migrations/0033_official_accounts.sql`（新增，**未修改任何历史迁移**）
> 实测：空库初始化 `tables=60 migrations=33`（基线 48/32 → 新增 12 张表）；升级路径 32→33 通过；重复执行通过。

---

## 0. 命名与 ID 规范（沿用 AIM ID Standard 1.1）

| 实体 | 主键格式 | 说明 |
| --- | --- | --- |
| 官方账号 | `oa_<UUIDv7>` | 对外业务标识；AIM Team 例外固定 `oa_aim_team` |
| 成员 | `(official_account_id, user_id)` | 复合主键，天然去重 |
| 关注 | `(official_account_id, user_id)` | 复合主键，关注/取关幂等 |
| 认证申请 | `vf_<UUIDv7>` | 一次申请一行，`attempt_no` 递增 |
| 认证记录 | `vr_<UUIDv7>` | 状态机流水，只追加 |
| 内容 | `po_<UUIDv7>` | 动态/文章统一表 |
| 广播 | `bc_<UUIDv7>` | 任务 |
| 投递 | `(broadcast_id, user_id)` | 复合主键，重试幂等兜底 |
| 审计 | `al_<UUIDv7>` | 只追加 |
| 举报 | `rp_<UUIDv7>` | — |

`username` 写入侧统一转小写，唯一性用 `lower(username)` 表达式索引兜底；
禁止 `u_ / g_ / oa_ / si_ / sn_ / n_ / sg_` 前缀（`pkg/officialaccount.ValidateUsername`），避免与 ID 命名空间冲突。

---

## 1. `im_official_account`（业务主体）

| 列 | 类型 | 说明 |
| --- | --- | --- |
| official_account_id | text PK | `oa_<UUIDv7>` |
| username | text NN | 3~32，公开唯一（`lower()`） |
| name / avatar_url / description | text | 展示信息 |
| category | text | `PLATFORM/BUSINESS/BRAND/MEDIA/ORGANIZATION/CREATOR`（check） |
| verification_status | text | `UNVERIFIED/PENDING/VERIFIED/REJECTED/EXPIRED/REVOKED`（check） |
| account_status | text | `ACTIVE/DISABLED/ARCHIVED`（check） |
| owner_type / owner_id / owner_name | text | `PLATFORM/BUSINESS/ORGANIZATION/BRAND` + 主体标识（最小组织模型） |
| im_user_id | text | 隐藏传输身份（`im_user.user_id`），唯一（部分索引，空串不受约束） |
| capabilities | jsonb | 能力开关 `post/broadcast/direct_message/auto_reply/menu/service_team/open_api/analytics` |
| verified_at / verification_expires_at | timestamptz | 认证时间与有效期 |
| follower_count / post_count | bigint | 冗余计数（只在必要处维护） |
| recommended / sort_weight | bool / int | 平台推荐与排序权重 |
| created_by / created_at / updated_at | — | — |

索引：

- `uk_im_official_account_username (lower(username))` — 唯一
- `uk_im_official_account_im_user (im_user_id) where im_user_id <> ''` — 消息 sendID → 官方身份反查
- `idx_im_official_account_discover (account_status, verification_status, sort_weight desc, follower_count desc)` — 发现页
- `idx_im_official_account_category (account_status, category, follower_count desc)` — 分类筛选
- `idx_im_official_account_name_trgm (lower(name))` — 名称搜索
- `idx_im_official_account_owner (owner_type, owner_id)` — 主体维度（企业隔离的入口条件）

> 设计取舍：**`capabilities` 与 `category` 分离**。category 只用于展示与筛选，任何权限判断都不得读 category。

---

## 2. `im_official_account_member`（成员 RBAC）

`(official_account_id, user_id)` PK；`role ∈ {OWNER, ADMIN, EDITOR, OPERATOR, ANALYST}`；`status ∈ {ACTIVE, REVOKED}`。

- 撤销成员 = `status → REVOKED`（不删行），保证审计可追溯，且 `Authorize(status, role, memberActive, ...)` 立即失效。
- 索引 `idx_im_official_account_member_user (user_id, status)` 支持「我运营的账号」列表。

角色 → 权限矩阵（唯一真源：`pkg/officialaccount`）：

| 权限 | OWNER | ADMIN | EDITOR | OPERATOR | ANALYST |
| --- | --- | --- | --- | --- | --- |
| account.read | ✓ | ✓ | ✓ | ✓ | ✓ |
| account.update | ✓ | ✓ | | | |
| account.verify.submit | ✓ | ✓ | | | |
| member.read | ✓ | ✓ | | | |
| member.manage | ✓ | ✓ | | | |
| member.owner_transfer | ✓ | | | | |
| post.read | ✓ | ✓ | ✓ | ✓ | ✓ |
| post.write | ✓ | ✓ | ✓ | | |
| post.publish | ✓ | ✓ | ✓ | | |
| broadcast.write | ✓ | ✓ | | ✓ | |
| broadcast.publish | ✓ | ✓ | | ✓ | |
| message.reply | ✓ | ✓ | | ✓ | |
| analytics.read | ✓ | ✓ | ✓ | ✓ | ✓ |
| report.moderate | ✓ | | | | |
| verification.review | ✓ | | | | |

> `report.moderate` / `verification.review` 只授予官方账号自己的 OWNER，**平台审核走独立的 `CheckAdmin` 通道**，
> 平台权限与运营权限彻底隔离。

能力映射（`capabilityKey`）：`post.write/post.publish → post`；`broadcast.write/broadcast.publish → broadcast`；
`message.reply → direct_message`；`analytics.read → analytics`。即：**角色有权限 + 账号有能力** 才放行。

---

## 3. `im_official_account_follower`（关注关系）

`(official_account_id, user_id)` PK；`source` 记录来源（discover/search/detail/share）；
`notify_policy` 默认 `{"post":true,"activity":true,"marketing":false,"announcement":true}`；
`idx_im_official_account_follower_user (user_id, followed_at desc)` 支持「我关注的账号」。

- 与 `im_friend` **完全无关**，不加好友、不改好友数、不触发 `FriendVerify`。
- 关注/取关用 `insert ... on conflict do nothing` / `delete`，天然幂等。
- `marketing` 默认 false；`announcement` 不受营销开关影响（`ShouldNotify` 中特判），避免安全/重要公告被营销开关屏蔽。

---

## 4. `im_official_account_verification` / `_verification_record`

申请：`verification_id` PK、`status ∈ {PENDING, VERIFIED, REJECTED, EXPIRED, REVOKED}`、`attempt_no`、`legal_name`、
联系人四项、`documents jsonb`（**只存对象存储 key/asset_id，不存签名 URL**）、`submitted_by/submitted_at`、
`reviewed_by/reviewed_at`、`valid_until`。

流水：`record_id` PK、`action ∈ {SUBMIT, APPROVE, REJECT, REVOKE, EXPIRE}`、`from_status/to_status`、`operator_id`、`reason`。

状态机（`verifyTransitions`，代码内唯一真源）：

```
UNVERIFIED ─┐
REJECTED   ─┼→ PENDING ─→ VERIFIED ─→ EXPIRED
EXPIRED    ─┘              └───────→ REVOKED
REVOKED    ─┘
```
非法跃迁返回 `illegal_verification_transition`（集成测试覆盖 PENDING→PENDING 被拒）。

---

## 5. `im_official_account_post`（内容）

`post_id` PK；`author_user_id`（实际操作人，**不是**官方账号 ID）；`content_type ∈ {TEXT, IMAGE, VIDEO, ARTICLE, ANNOUNCEMENT, ACTIVITY}`；
`status ∈ {DRAFT, PUBLISHED, SCHEDULED, WITHDRAWN, DELETED}`；`visibility ∈ {PUBLIC, FOLLOWERS}`；
`media jsonb`（`{assetID, objectKey, type, width, height}` 数组，稳定引用）；
`is_broadcast_source`、`publish_at`。

索引：`idx_..._timeline (official_account_id, status, publish_at desc)`、`idx_..._published (status, publish_at desc, post_id)`（Feed 全局流）。

> `SCHEDULED` 有状态但**本轮没有调度器**，写入 `SCHEDULED` 后不会自动发布（见实施报告 P2 未完成项）。

---

## 6. `im_official_account_broadcast` / `_broadcast_delivery`

任务：`broadcast_id` PK、`post_id` FK（on delete cascade）、`audience_filter jsonb`（`notify_key`、`include_unverified`）、
`status ∈ {DRAFT, RUNNING, DONE, CANCELED, FAILED}`、`total_targets / delivered_count / failed_count / skipped_count`、
`last_error`、`started_at / finished_at`。

投递：`(broadcast_id, user_id)` PK、`status ∈ {PENDING, DELIVERED, FAILED, SKIPPED}`、`attempts`、`last_error`、`delivered_at`。

**核心约束：广播不写 `im_message`。** 投递通过单条 SQL 落台账：

```sql
insert into im_official_account_broadcast_delivery (broadcast_id, official_account_id, user_id, status)
select $1, f.official_account_id, f.user_id, 'DELIVERED'
from im_official_account_follower f
where f.official_account_id = $2
  and coalesce((f.notify_policy ->> $3)::boolean, true) = true
on conflict (broadcast_id, user_id) do nothing;
```

`on conflict do nothing` + 事务内 `update ... set status='DONE' where status='DRAFT'` 保证「重复 start 不重复投递」，
重复 start 返回 `{status:"DONE", idempotent:true}`（集成测试已验证）。

---

## 7. `im_official_account_audit_log`（只追加）

`log_id` PK；`official_account_id`、`actor_user_id`（**实际操作人**）、`actor_role`、`action`、`target_type`、`target_id`、
`detail jsonb`、`source`、`ip`、`user_agent`、`created_at`。
索引 `(official_account_id, created_at desc)`、`(actor_user_id, created_at desc)`。
没有 update/delete 接口；运营人员只能读自己账号的日志（`account.read`），平台管理员可查全部。

---

## 8. `im_official_account_report`（举报）

`report_id` PK；`official_account_id`、`post_id`、`reporter_user_id`、`reason`、`detail`、
`status ∈ {PENDING, REVIEWING, RESOLVED, REJECTED}`、`handled_by/handled_at/handle_note`。
部分唯一索引 `uk_..._report_once (reporter_user_id, post_id) where post_id <> ''` → 同一用户对同一内容只能举报一次。

---

## 9. P3 结构预留（无 API）

- `im_official_account_menu`：`areas jsonb`（点击区域）、`status ∈ {DRAFT, ACTIVE, INACTIVE}`、生效时间窗。
- `im_official_account_auto_reply`：`kind ∈ {WELCOME, KEYWORD, DEFAULT, OFF_HOURS}`、`priority`、`enabled`。

两张表本轮**不提供任何读写 API**，仅为后续免改表结构预留；不得声称已实现 Rich Menu / 自动回复。

---

## 10. AIM Team 预置

```sql
insert into im_official_account (...) values ('oa_aim_team','aim_team','AIM 团队',...)
on conflict (official_account_id) do update set im_user_id=excluded.im_user_id, ...;
insert into im_official_account_member values ('oa_aim_team','u_aim_team','OWNER','ACTIVE','system')
on conflict do nothing;
```

复用 `0031` 已创建的 `u_aim_team`，**没有创建第二个 AIM Team**；`on conflict do update` 保证重复迁移把字段纠回基线。

---

## 11. 迁移安全

- 只新增 `0033`，历史 `0001`~`0032` 未改动。
- 跨域关联（`user_id`、`im_user_id`）**不建物理外键**，避免删用户时级联误删官方数据；账号内部关联（member/follower/post/broadcast）建 FK + cascade。
- 全部 `if not exists`；预置数据 `on conflict`；`TestMigrateEmptyDatabase` 内部连跑两次验证幂等。
- 只在隔离库 `aim-team-test-pg`（`127.0.0.1:55433/aim_team_test`）执行，未连接生产库。