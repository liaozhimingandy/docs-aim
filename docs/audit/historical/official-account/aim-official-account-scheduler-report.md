---
title: "AIM 官方账号调度报告（SCHEDULER）"
description: "状态：**COMPLETE（服务端持久化调度）**：定时发布、认证过期两条任务已实现、注册、并有真实 PostgreSQL 测试 - 原则：不依赖进程内 Timer；不引入新服务（复用 PostgreSQL + 既有 cron 进程 + 既有 Redis）"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_SCHEDULER_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：**COMPLETE（服务端持久化调度）**：定时发布、认证过期两条任务已实现、注册、并有真实 PostgreSQL 测试
- 原则：不依赖进程内 Timer；不引入新服务（复用 PostgreSQL + 既有 cron 进程 + 既有 Redis）

---

## 1. 为什么是 PostgreSQL 持久化而不是内存 Timer

| 需求 | 内存 Timer | 本方案（status + publish_at + cron 领取） |
| --- | --- | --- |
| 服务重启后任务还在 | ✗ 丢 | ✓ 状态在库 |
| 多实例不重复执行 | ✗ | ✓ `for update skip locked` |
| 可观测/可排查 | ✗ | ✓ 直接查表 |
| 可取消/可改期 | 需额外维护 | ✓ 改一行 |

所以定时发布的**事实来源**是 `im_official_account_post(status='SCHEDULED', publish_at)`，
认证过期的**事实来源**是 `im_official_account(verification_status='VERIFIED', verification_expires_at)`。

---

## 2. 三条任务（`internal/tools/cron_task.go`）

| 任务 | 表达式（5 段，robfig 标准解析） | 作用 | 单次批量 |
| --- | --- | --- | --- |
| `drainOfficialBroadcasts` | `* * * * *` | 收敛广播投递台账（失败重试、停用即停） | 每次最多 20 条广播 |
| `publishOfficialScheduledPosts` | `* * * * *` | 到期定时内容发布 | 100 条 |
| `expireOfficialVerifications` | `*/5 * * * *` | 认证到期权威判定 | 200 条 |

> 踩坑记录：初版误写成 6 段（`*/10 * * * * *`）。`cron.New()` 默认是标准 5 段解析，`AddFunc` 会**返回错误**，导致整个 cron 服务启动失败。已改回 5 段，并加 `TestRegisterOfficialAccountTasks` 断言「3 条任务注册成功」防回归。

配置透传：`tools.CronTaskConfig` 新增 `Redis` / `Push` / `FcmConfigPath`；`pkg/common/cmd/cron_task.go` 注册 `RedisConfigFileName`、`AimPushCfgFileName`，并在 `runE()` 里注入 `FcmConfigPath`。

---

## 3. 定时发布

### 3.1 对外 API（本轮新增）

| 端点 | 请求 | 行为 |
| --- | --- | --- |
| `POST /official/post/schedule` | `{post_id, publish_at(ms)}` | 创建或修改排期 → `status='SCHEDULED'` |
| `POST /official/post/cancel_schedule` | `{post_id}` | 取消排期 → `status='DRAFT'`, `publish_at=null` |

`SchedulePost` 的校验链（顺序即代码顺序）：

1. 成员具备 `post.publish`（`loadPostForMember` → `Authorize`：角色 + 能力 + 账号状态）
2. 内容状态不是 `PUBLISHED` / `DELETED`
3. 限流 `post_publish`（账号+操作人维度）
4. `publish_at` 必须比当前时间晚 5 秒以上
5. **需要预审的账号只能排期已 `APPROVED` 的内容**（避免绕过审核闸门）
6. 审计 `POST_SCHEDULE` / `POST_CANCEL_SCHEDULE`

### 3.2 到期领取（`PublishScheduledPosts`）

对每条到期内容做**三重二次校验**，任一不满足则该轮不发布（保持 SCHEDULED，等下次或等人工处理）：

| 二次校验 | 目的 |
| --- | --- |
| 账号 `account_status='ACTIVE'` | 停用账号的排期不能照常发出 |
| 账号能力含 `post` | 撤权后不能继续发 |
| `moderation_status='APPROVED'`（需预审账号） | 审核未通过不能发 |

发布成功后：`status='PUBLISHED'`, `publish_at=now()`, 刷新 `post_count`。

### 3.3 测试证据

`TestOfficialSchedulePostAPI`（真实 DB + 真实 handler）：

| 断言 | 结果 |
| --- | --- |
| 过去时间 → 拒绝 | PASS |
| 未来时间 → `SCHEDULED` 且 `publish_at` 落库一致 | PASS |
| 改期覆盖 | PASS |
| 取消 → `DRAFT` 且 `publish_at` 清空 | PASS |
| 重复取消 → 报错（无排期可取消） | PASS |

`TestOfficialSchedulerAndExpiry`：直接插入一条已到期的 `SCHEDULED` → `PublishScheduledPosts` → `status='PUBLISHED'`。PASS

---

## 4. 认证过期

### 4.1 权威判定（`ExpireVerifications`）

事务内：

1. `select ... from im_official_account where verification_status='VERIFIED' and verification_expires_at <= now() for update skip locked limit N`
2. 逐条 `verification_status='EXPIRED'`
3. 写 `im_official_account_verification_record`（action=`EXPIRE`, from=VERIFIED, to=EXPIRED）
4. 收回 `capabilities.broadcast`

事务提交后：对每个到期账号调用 `CancelAccountDeliveries(..., "verification_expired")`，把待执行广播掐掉。

### 4.2 为什么必须是 Server 权威

- 客户端显示「已过期」只是 UI，不能阻止它继续调接口；
- 判权入口 `Authorize` 读的是服务端状态，因此到期后**发布 / 广播 / 私聊回复立即失效**；
- 已排队的广播在 drain 时还会再判一次账号状态（双保险）。

### 4.3 重新认证恢复

`AdminReviewVerification(approve=true, valid_days=N)` 会把状态改回 `VERIFIED` 并写新的 `verification_expires_at`；能力需按既有流程重新授予（`SET_CAPABILITIES`）。**不会自动恢复 `broadcast`**——这是有意的：撤销的能力不应被时间自动复原。

### 4.4 测试证据

`TestOfficialSchedulerAndExpiry`：

- seed `VERIFIED` + 过期 + `broadcast=true`
- `ExpireVerifications` 返回包含该账号
- 断言 `verification_status='EXPIRED'` 且 `capabilities->>'broadcast'` 为 false

PASS

---

## 5. 幂等 / 恢复语义汇总

| 场景 | 行为 |
| --- | --- |
| cron 崩了 30 分钟 | 台账/排期仍在库，恢复后下一轮继续领取 |
| 同一广播被两个 cron 实例同时拿到 | `for update skip locked` + `attempts+1` 领取，只有一个推进 |
| 广播重复 start | 终态回读 + `on conflict do nothing`，不重复投递 |
| 排期内容改了又改 | 每次 `POST /post/schedule` 覆盖同一行，只有最后一次生效 |
| 待执行时账号被停用 | drain 前置检查 + `CancelAccountDeliveries` 双路径拦截 |
| 待执行时内容被下架（`WITHDRAWN`） | drain 前置检查：内容非 PUBLISHED → 剩余 SKIPPED，广播 CANCELED |

---

## 6. 未完成 / 边界

| 项 | 状态 | 说明 |
| --- | --- | --- |
| cron 与 API 共用同一 OfflinePusher 实例 | 未做（各自构造） | 两者都从同一份 `aim-push.yml` + 同一 Redis 缓存构造，行为一致；共用实例属于优化，不影响正确性。若后续要省内存可下沉到共享单例 |
| 秒级精度的定时发布 | 未做 | 最小粒度 1 分钟（cron 5 段限制）。对「官方内容发布」场景足够；若需秒级需改 `cron.New(cron.WithSeconds())` 并同时调整既有 4 条任务表达式 |
| 排期失败的告警 | 未做 | 目前是 `log.ZWarn` 级；未接入告警系统（避免扩范围） |
| 客户端排期 UI | 未做 | Android/iOS/Web 均未加「定时发布」入口；服务端能力已就绪，属 P3/客户端迭代 |

## 7. 结论

「定时发布具备持久化执行能力」「认证到期由 Server 自动处理」两条验收项**成立**，依据是：代码 + 三条 cron 注册成功 + 5 个 API 断言 + 真实 DB 的到期发布/到期失效测试。