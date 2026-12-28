---
title: "AIM 代码质量修复报告"
description: "本文件只写**本轮真的改了代码**的部分。每条给出：文件、机理、验证状态。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_CODE_QUALITY_FIX_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


本文件只写**本轮真的改了代码**的部分。每条给出：文件、机理、验证状态。

---

## 1. 修改清单

| 仓库 | 文件 | 类型 |
| --- | --- | --- |
| Server | `pkg/common/storage/database/pg/migrations/0036_official_broadcast_delivery_inflight.sql` | 新增迁移 |
| Server | `pkg/officialaccount/dispatch.go` | 修改（投递在途态、计数修正） |
| Server | `pkg/officialaccount/dispatch_concurrency_test.go` | 新增测试 |
| Server | `internal/api/router.go` | 修改（`/statistics` 鉴权） |
| Server | `internal/api/admin_user.go` | 新增 `ginRequireAdmin` |
| Server | `internal/api/admin_stats_authz_test.go` | 新增测试 |
| SDK Core | `aim_sdk/p7b_compat_test.go` + `aim_sdk/testdata/p7b_*.golden.txt` | 修改（契约快照） |

未修改：Android、iOS、Web 三个仓库的业务代码（原因见各自审计文档，主因是编译环境不可用，改了无法证明有效）。

---

## 2. 逐条修复

### FIX-1（P1）广播投递并发重复推送

**改前**（`claimDeliveryBatch`）：

```sql
update ... set attempts = d.attempts + 1 ...   -- status 仍为 PENDING
```

**问题**：worker A 领取 200 条后，状态仍 `PENDING`，worker B（cron 每分钟 / API 内联投递 / 多实例）会再次领到同一批人并各推一次。

**改后**：

```sql
set status = 'SENDING', attempts = d.attempts + 1, updated_at = now()
where ... and (status = 'PENDING'
               or (status = 'SENDING' and updated_at < now() - interval '10 minutes'))
```

- 新增 `0036` 迁移：加 `updated_at`、check 约束加 `SENDING`、两个部分索引。
- 推送成功/失败/限流跳过都只更新 `status='SENDING'` 的行。
- `readDispatchResult` 把 `SENDING` 计入 `Pending`，避免在途被误判 DONE。
- 收敛扫描与账号停用取消条件同步改为 `('PENDING','SENDING')`。
- 租约 10 分钟：进程崩溃遗留的 `SENDING` 可被回收，不会永久卡死。

**验证**：`go build ./...` ✅、`go vet` ✅；回归测试已写，**因 Docker 引擎故障未执行** → 标记「已编译，未验证」。

### FIX-2（P1）`/statistics/*` 未授权访问

**改前**：

```go
statisticsGroup := r.Group("/statistics")
statisticsGroup.POST("/user/register", u.UserRegisterCount)   // 无 token、无管理员校验
```

**改后**：

```go
statisticsGroup.Use(ginAdminAuth(rpcli.NewAuthClient(authConn)),
                    ginRequireAdmin(config.Share.IMAdminUserID))
```

`ginRequireAdmin` 为本轮新增：`authverify.CheckAdmin` 失败即 `Abort` 并写出错误响应。

**验证**：`TestGinRequireAdmin` **3/3 PASS**（管理员放行、普通用户拒绝、匿名拒绝且拒绝时有响应体）。

### FIX-3（P2）`CancelAccountDeliveries` 计数错误

`skipped_count = skipped_count + 1` → 按台账重算 `(select count(*) ... status='SKIPPED')`。无独立测试，属记账语句修正（可由后续集成测试覆盖）。

### FIX-4（P2）SDK 契约快照硬编码计数

`145→161`、`136→152`，并提为具名常量；golden 重建。**验证：`go test ./aim_sdk -run TestP7B` 全绿**。

### FIX-5（P2，环境）构建缓存撑爆 C 盘

`go clean -cache`（释放 4.3 GB）+ 本轮 `GOCACHE=D:\temp\im\.cache\go-build`。未改全局 `go env`，未迁移 Docker data-root（高风险，留给你决定）。

---

## 3. 验证矩阵（诚实版）

| 修复 | 已编码 | 已编译 | 已测试 | 已验证行为 |
| --- | --- | --- | --- | --- |
| FIX-1 投递在途态 | ✅ | ✅ | ❌ 被 Docker 阻塞 | ❌ |
| FIX-2 statistics 鉴权 | ✅ | ✅ | ✅ 3/3 | ✅（中间件层） |
| FIX-3 计数重算 | ✅ | ✅ | ❌ | ❌ |
| FIX-4 契约快照 | ✅ | ✅ | ✅ | ✅ |
| FIX-5 磁盘/缓存 | ✅（操作） | — | — | ✅（C: 1.33 GB → 5.94 GB，构建恢复通过） |

> FIX-1 和 FIX-3 的「未验证」不是疏忽：Docker 引擎需要管理员权限才能恢复（`com.docker.service` Stopped），本机无权限启动。恢复后执行：
>
> ```powershell
> $env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
> cd D:\temp\im\workspace\aim-server
> go test ./pkg/officialaccount -run TestClaimDeliveryBatchNoDoubleClaim -count=1 -v
> go test ./internal/api -run TestOfficial -count=1
> ```
>
> 注意：`0036` 迁移会让空库迁移数从 35 变 36，`TestMigrateEmptyDatabase` 的断言需要跑一次确认（该测试是读实际迁移文件数的，预期自动适配）。

---

## 4. 明确没有做的事

- 没有为了让报告好看而修改任何测试预期。
- 没有用 mock 替掉真实数据库断言。
- 没有批量删除「看起来没用到」的代码（本轮没有确认过调用方的删除动作）。
- 没有批量修 Web 的 75 条 lint warning（hooks 依赖需逐个验证）。
- 没有重构 `dispatch.go` 的长函数、没有动鉴权中间件的整体架构。
- 没有 commit / push / 部署。