---
title: "AIM Server 代码质量审计"
description: "仓库：D:\\temp\\im\\workspace\\aim-server ｜ 分支 feat/ephemeral-messages @ ee8dafa 技术栈：Go 1.27.5、Gin、gRPC、PostgreSQL(pgx)、Redis、Kafka、LiveKit、RustFS("
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_SERVER_CODE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\workspace\aim-server` ｜ 分支 `feat/ephemeral-messages` @ `ee8dafa`
技术栈：Go 1.27.5、Gin、gRPC、PostgreSQL(pgx)、Redis、Kafka、LiveKit、RustFS(S3)

---

## 1. 检查结果

| 项 | 结果 |
| --- | --- |
| `go build ./...` | ✅（需 `-p=2` 抑制内存峰值，见基线 E2） |
| `go vet ./...` | ✅ 无输出 |
| 单测/集成测试 | 非 DB 包全绿；DB 相关包被 Docker 故障阻塞（E1） |
| Race | 未执行（Windows 需 64 位 cgo，E3） |
| 模块分层 | `cmd/` → `internal/<domain>` 服务 + `pkg/` 公共库 + `third_party/`（aim-tools/aim-protocol），依赖方向基本单向 |

---

## 2. 架构层结论

**做得对的**：

- `pkg/officialaccount`、`internal/officialpush`、`pkg/accountnotify` 这类新业务都按「纯逻辑包 + API 层薄壳」拆分，业务规则可单测（`pkg/officialaccount` 无需 HTTP 即可测 SQL 语义）。
- 迁移文件统一 `NNNN_xxx.sql` 递增且不可改历史，符合约束。
- 错误码集中在 `pkg/common/servererrs`，新业务没有自造裸 `errors.New` 返回给客户端。

**问题**：

| 编号 | 问题 | 证据 | 级别 |
| --- | --- | --- | --- |
| S1 | Handler 级鉴权不统一：全局 `GinParseToken` 只解析不拦截，「是否要求登录/管理员」散落在每个 handler 里自行判断 | `internal/api/router.go` L122 全局中间件；仅 `/auth` 与 `/admin/users` 挂了额外中间件 | P2（架构风险，已导致 Q2 真实漏洞） |
| S2 | `ginAdminAuth` 命名与语义不符（只校验 token 有效，不校验管理员） | `internal/api/admin_user.go` L79-109 | P2（易误用，本轮已补 `ginRequireAdmin`） |
| S3 | 请求链路中仍有 `context.Background()`：全仓 333 处，多数在 `cmd/` 初始化与测试中属正常；`internal/rtc/{group_record,callrecord_dispatch}.go`、`internal/msggateway/online.go` 等处于服务运行时路径 | `Grep context\.Background\(\)` 统计 | P2（需逐点确认是否丢失 trace/超时） |
| S4 | 官方账号能力与「系统通知账号」双身份耦合（`u_aim_team` 既是通知账号又是 `oa_aim_team` 传输身份） | 见 `AIM_OFFICIAL_ACCOUNT_VS_AIM_TEAM_AUDIT.md` | P2（已在文档中给出 P3 拆分裂法） |

---

## 3. 缺陷修复（本轮已改）

### Q1（P1）广播投递并发重复推送

- 位置：`pkg/officialaccount/dispatch.go` `claimDeliveryBatch`
- 机理：原实现领取时只 `attempts+1`，`status` 仍为 `PENDING`。API 内联投递与每 1 分钟 cron（或多实例 cron）并发时，两个 worker 会领到**同一批用户**并各推一次 → 用户收到两条相同通知。这直接违反官方账号验收里「不能因广播任务重试产生重复通知」。
- 修复：新增迁移 `0036_official_broadcast_delivery_inflight.sql`
  - 加 `updated_at`，check 约束扩展为 `PENDING/SENDING/DELIVERED/FAILED/SKIPPED`
  - 领取即 `status='SENDING', attempts+1, updated_at=now()`
  - `SENDING` 超过 10 分钟租约视为进程崩溃，可被重新领取（避免永久卡死）
  - 成功/失败/限流跳过都改为只更新 `status='SENDING'` 的行
  - `readDispatchResult` 把 `SENDING` 计入 `Pending`，避免在途时被误判 DONE
  - 收敛扫描、账号停用取消条件同步改为看 `('PENDING','SENDING')`
- 回归测试：`pkg/officialaccount/dispatch_concurrency_test.go` `TestClaimDeliveryBatchNoDoubleClaim`（40 条待投递、两次领取必须互不相交、领取后 PENDING 必须剩 20）
- **状态：已编码 + 已编译；测试已写但被 E1（Docker）阻塞未执行** —— 不标 PASS。

### Q2（P1）`/statistics/*` 零鉴权

- 位置：`internal/api/router.go` statistics 分组
- 机理：4 个接口（`/statistics/user/register`、`/statistics/user/active`、`/statistics/group/create`、`/statistics/group/active`）直接透传 RPC，既不要求 token 也不判管理员 → **匿名即可拉取全站注册量与活跃用户/群数**。
- 修复：`statisticsGroup.Use(ginAdminAuth(...), ginRequireAdmin(config.Share.IMAdminUserID))`，新增 `ginRequireAdmin` 中间件。
- 回归测试：`internal/api/admin_stats_authz_test.go` `TestGinRequireAdmin` —— 管理员放行、普通用户拒绝、匿名拒绝，且拒绝时必须写出错误响应体。
- **状态：已编码 + 已编译 + 已测试 PASS（3/3 子用例）**。
- 兼容性影响：这 4 个接口从「公开」变为「管理员 token 才可调」。若运营后台是普通账号，需要把该账号加进 `Share.IMAdminUserID`。

### Q4（P2）`CancelAccountDeliveries` 计数错误

- 位置：`pkg/officialaccount/dispatch.go`
- 机理：`skipped_count = skipped_count + 1` —— 一条广播取消掉 N 条投递，计数只 +1，运营看到的数字失真。
- 修复：改为按投递台账重算 `skipped_count = (select count(*) ... status='SKIPPED')`。

### Q3（P1，本轮早前）取关即停

`internal/api/official_account.go` 的 `Unfollow` 现在会把该账号下该用户所有 `PENDING` 投递置 `SKIPPED`，并记录跳过条数；E2E 场景 D 增加断言 `D/5b`。

---

## 4. 未修复但已确认的问题

| 编号 | 描述 | 为什么本轮不改 |
| --- | --- | --- |
| S1 | 把鉴权从「handler 内自判」收敛为「路由级中间件」 | 涉及全部 43 个 `/official` 端点与 300+ 路由的语义重排，属架构迁移，需独立专项 + 全量回归，不能在质量治理轮里强行改 |
| S2 | `ginAdminAuth` 重命名为 `ginAuthOnly` | 与 S1 同批处理更安全；现在补 `ginRequireAdmin` 已消除危害 |
| S3 | 333 处 `context.Background()` 逐点治理 | 大部分是正确的（进程级/初始化/测试）；逐点判断需要 trace 语义确认，批量替换风险大于收益 |
| S5 | `pkg/officialaccount/dispatch.go` 中 `DrainBroadcast` 主循环较长（~90 行） | 可读性问题，拆函数会改动发放路径，收益低于风险，记为 P3 |

---

## 5. 数据库与性能

- 本轮新增迁移只做加列 + 换 check 约束 + 两个部分索引，属向前兼容；**未改任何已执行的历史迁移**。
- 投递台账新索引：
  - `idx_..._inflight (updated_at) where status='SENDING'`
  - `idx_..._outstanding (broadcast_id) where status in ('PENDING','SENDING')`
  两条都是部分索引，只覆盖少量行，不增加主表写入成本。
- 已知性能债（未改）：`DrainBroadcast` 每批领取 200 条后逐用户调用限流器（`filterByNotifyBudget`），大批量广播是 N 次 Redis 往返；当前 10/h 的创建限流下不构成瓶颈，记为 P3。

---

## 6. 结论

Server 侧本轮**发现 4 个真实缺陷（2 个 P1）并全部修复**，其中 1 个 P1 的回归测试因 Docker 故障未能执行，如实标记为「已编译、未验证」。架构层面的鉴权收敛与 context 治理属于专项工作，本轮只记录了可执行方案，没有为了「看起来完成」而做高风险重写。