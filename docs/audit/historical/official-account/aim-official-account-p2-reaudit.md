---
title: "AIM 官方账号 P2 复核审计（REAUDIT）"
description: "复核时间：2026-12-27 - 复核环境：Windows 本机（Go 1.27.5）、隔离测试库容器 aim-team-test-pg（127.0.0.1:55433/aim_team_test） - 未使用：生产库 aim-postgres、生产容器 prod-aim-se"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_P2_REAUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 本文件的作用：在动手补 P2 之前，把上一轮交付报告里的每一条结论重新对照代码与可执行证据核实一遍。
> 结论原则：只承认「本机可复现的构建 / 测试 / SQL」为证据，不继承旧报告的自我声明。

- 复核时间：2026-12-27
- 复核环境：Windows 本机（Go 1.27.5）、隔离测试库容器 `aim-team-test-pg`（127.0.0.1:55433/aim_team_test）
- 未使用：生产库 `aim-postgres`、生产容器 `prod-aim-server-api-01 / prod-aim-nginx-01 / prod-aim-server-livekit-01`、远端库

---

## 1. 仓库基线（复核时实测）

| 仓库 | 路径 | 分支 | HEAD | 工作区 |
| --- | --- | --- | --- | --- |
| Server | `D:\temp\im\workspace\aim-server` | `feat/ephemeral-messages` | `ee8dafa` | dirty：9 改 + 官方账号新增文件；另有 3 个 `.env.bak-*` 未跟踪（用户数据，未动） |
| SDK Core | `D:\temp\im\workspace\aim-core-sdk` | `feat/ephemeral-lifecycle` | `5c884c8` | dirty：2 改 + 官方账号新增文件（未提交） |
| Android | `D:\temp\im\chat` | `fix/audit-video-http-client` | `8e2d2e6` | dirty 8（含换入的 AAR） |
| iOS | `D:\temp\im\chat-ios` | `feat/v27-quality` | `8065090` | dirty：4 改 + 官方账号新增文件（未提交、未编译） |
| Web | vm `/home/user/aim-web` | `fix/audit-web-seq-and-session` | `b50ffc4` | 未跟踪 `tmp-web-e2e.mjs`（测试脚本，未提交） |

本轮**没有**执行 commit / push / merge / tag / release / 生产部署 / 生产库迁移 / 生产库连接。
本轮**没有**执行 `git reset --hard`、`git clean -fd`、覆盖未提交文件、删除用户文件。

---

## 2. 逐条复核上一轮结论

| 上一轮声明 | 复核方式 | 结论 |
| --- | --- | --- |
| Server P1+P2：12 张表、39 个端点 | `0033_official_accounts.sql` 逐表核对；`router.go` 中 `og.POST` 计数 | **可信**（当时 39 个；本轮新增 4 个 → 43） |
| RBAC + 能力 + 账号状态三重判权 | 读 `pkg/officialaccount.Authorize` 与其调用点 | **可信**，且 `requirePermission` 是唯一入口，未从请求体采信角色 |
| 关注关系幂等 | 集成测试 `TestOfficialAccountLifecycle` 重复 follow 断言 + SQL 计数 | **可信** |
| 广播写投递台账、不写普通 IM 消息 | 读 `im_official_account_broadcast_delivery` 的读写在 `official_content.go` | **可信**，但当时语义是「写台账 + 立即投递」，缺少收敛/重试 |
| 审计记录实际操作人 | 读 `writeAudit` 双主体，及 `TestOfficialAccountLifecycle` 的 actor 断言 | **可信** |
| AIM Team 作为 PLATFORM 预置 | `0033` 第 287–307 行，复用 `u_aim_team` | **可信** |
| SDK Core 19 个统一方法 | `client/im_official.go`、`aim_sdk/official.go`、`bindings/unified/official.go` 个数核对 | **可信**（19 个导出方法） |
| Android Go 内核三 ABI、AAR、APK 有证据 | 上一轮产物 + 本次仅核对文件存在与 SHA256SUMS 记录 | **可信**（本轮未重建，也无需重建：服务端改动不涉及 SDK 契约） |
| Web REST 契约一致、未走 WASM | 读 `src/utils/officialApi.ts` 路径与 DTO | **可信**，属于已声明偏差，不是缺陷 |
| **iOS 待验证** | 检查 `chat-ios/sdk/AIMCore.xcframework` 是否含官方账号符号 | **比"待验证"更严重**：当前 XCFramework 构建于 `6333ea`（2026-12-26），`libaim_sdk.a` 内 `strings` 对 `/official/accounts` **0 命中** → 该产物根本不含官方账号能力，即使编译 iOS 工程也链不上 |
| Push 未接入 | 读 `offlinepush` 与 `aim-push.yml` | **可信**，且发现更危险的一点：`enable: none` 时 `NewOfflinePusher` 返回 dummy，dummy 的 `Push` **返回 nil**，若直接接上会把广播标成 DELIVERED 而实际没人收到（本轮已加守卫） |
| 定时发布缺可靠调度 | 全仓 grep `SCHEDULED` | **可信**，且没有任何对外 API 能写入 `SCHEDULED` |
| 认证过期缺自动处理 | grep `verification_expires_at` | **可信**，字段存在但无任务推进 |
| 限流未实现 | grep `ratelimit` | **当时确实没有**；本轮已补 |
| 内容审核未实现 | 表结构无审核字段 | **可信**；本轮已补 |
| E2E A–G 未执行 | 无对应测试文件 | **可信**；本轮补了服务端级 A–G |

---

## 3. 复核中发现的真实缺陷（不是新需求，是既有 bug）

| # | 位置 | 问题 | 影响 | 处置 |
| --- | --- | --- | --- | --- |
| 1 | `ListAccounts`（账号搜索） | count 查询把 `uid` 作为 `$1` 传入，但 count 的 SQL 里没有 `$1` | PostgreSQL 直接报 `could not determine data type of parameter $1`(42P18) → **搜索接口 500，功能实际不可用** | 已重写为「按起始占位符下标渲染过滤条件」：count 从 `$1` 起、列表查询把 `$1` 留给关注态 exists、过滤从 `$2` 起。E2E A/1 现通过 |
| 2 | `internal/tools/cron_task.go`（本轮新增） | 初次写成 6 段 cron 表达式（带秒） | `cron.New()` 是标准 5 段解析，`AddFunc` 会返回错误 → **cron 服务起不来** | 改回 5 段，并新增 `TestRegisterOfficialAccountTasks` 守住 |
| 3 | `internal/officialpush.New` | 只判 `pusher == nil` | `enable: none` 时 pusher 是 dummy，`Push` 返回 nil → 广播被标记 DELIVERED 但无人收到（谎报） | 增加 dummy 类型判定：dummy → 返回 nil notifier，投递保持 PENDING；新增单测守住 |
| 4 | `pkg/common/servererrs/code.go` | 本轮编辑时多出一个 `)` 造成语法错误 | 全仓编译失败 | 已修（`go build ./...` 通过） |

---

## 4. 复核后的缺口清单（本轮要补的东西）

1. 广播：只剩「写台账 + 一次同步投递」，缺**收敛任务 / 重试 / 幂等 / 账号停用即掐投递**。
2. 定时发布：表有 `SCHEDULED`，但**没有写入 API、没有领取任务**。
3. 认证过期：**没有 Server 权威判定**。
4. 限流：完全没有。
5. 审核：没有状态机、没有审核端点、没有举报联动下架。
6. iOS：产物不含官方账号符号 → 必须由 macOS CI 重新产出 XCFramework，本机无法替代。
7. Push：本机 `aim-push.yml` 是 `enable: none`，**真机收推送不可能在本机验证**。

以上 1–5 本轮已实现并有测试证据（详见各专题报告）；6–7 属环境阻塞，按用户规则输出授权请求后停手。

---

## 5. 复跑命令（复核用）

```powershell
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
cd D:\temp\im\workspace\aim-server
go build ./...
go vet ./internal/api ./internal/rpc/msg ./pkg/officialaccount ./internal/tools ./internal/officialpush
go test ./internal/api ./pkg/officialaccount ./internal/officialpush ./internal/tools -count=1
$env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
go test ./internal/api -run TestOfficial -count=1 -v
go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase -count=1 -v
```

实测结果：全部通过；空库迁移 `tables=60 migrations=34`。