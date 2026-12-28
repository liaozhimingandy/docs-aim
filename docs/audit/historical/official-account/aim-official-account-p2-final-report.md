---
title: "AIM 官方账号 P2 最终报告（P2_FINAL）"
description: "日期：2026-12-27 - 基线：AIM_OFFICIAL_ACCOUNT_P2_PARTIAL - **最终状态：AIM_OFFICIAL_ACCOUNT_P2_PARTIAL（不放行为 COMPLETE）** - 变化：上一轮 P2 的**服务端功能缺口已全部补齐**（P"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_P2_FINAL_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 日期：2026-12-27
- 基线：`AIM_OFFICIAL_ACCOUNT_P2_PARTIAL`
- **最终状态：`AIM_OFFICIAL_ACCOUNT_P2_PARTIAL`（不放行为 COMPLETE）**
- 变化：上一轮 P2 的**服务端功能缺口已全部补齐**（Push 链路、持久化调度、认证过期、限流、人工审核、服务端 E2E A–G）；**仍是 PARTIAL 的唯一原因是三条环境/授权依赖项**：iOS 构建、真机推送到达、客户端三端联调。

一句话：这一轮把「能在这台机器上验证的 P2 缺口」做完了，并额外挖出 4 个真实 bug；但按你定的验收标准——**某一平台无法构建就不能写完成**——状态必须诚实地停在 PARTIAL。

---

## 1. 验收标准逐条对照

| # | 验收条件 | 状态 | 证据 |
| --- | --- | --- | --- |
| 1 | Server 核心功能通过测试 | **PASS** | `go build ./...` exit 0；`go vet` 5 包 exit 0；`go test ./internal/api ./pkg/officialaccount ./internal/officialpush ./internal/tools` 全 ok；7 个集成测试 PASS |
| 2 | SDK Core 构建与测试通过 | **PASS** | `CGO_ENABLED=0 go build ./...` exit 0；`go test ./client -run Official`、`./aim_sdk -run Official` 均 ok（19 个方法未改） |
| 3 | Android AAR 与 APK 构建通过 | **PASS（沿用上一轮产物，本轮未改 SDK 契约）** | AAR 26,374,795 B / SHA256 `ae98cf00…24762`；APK 182,669,289 B / SHA256 `03e3edfa…5ce737` |
| 4 | iOS XCFramework 与 Swift 工程构建通过 | **BLOCKED** | 现有 XCFramework（`6333ea`）`/official/accounts` 命中 0 → 产物不含官方账号能力；本机无 macOS/Xcode；禁止擅自 push |
| 5 | Web 构建与测试通过 | **PASS** | vm 实测：`npx tsc --noEmit` exit 0；`npm run build` 成功（33.7s，产出 dist + 404.html）；`vitest run tests/unit/officialAccount.test.ts` 4/4 PASS |
| 6 | Push 真实接入并验证 | **代码 PASS / 到达 BLOCKED** | 适配器 + 台账 + 收敛 + 幂等 + 停用即停 已实现并测（`TestOfficialBroadcastDrain` PASS）；`aim-push.yml` 为 `enable: none`，真机到达无凭据无法验证 |
| 7 | 定时发布具备持久化执行能力 | **PASS** | 3 条 cron 注册成功（`TestRegisterOfficialAccountTasks` PASS）；排期/改期/取消 5 条断言 PASS；到期发布 PASS |
| 8 | 认证到期由 Server 自动处理 | **PASS** | `ExpireVerifications` 事务内改状态 + 写 EXPIRE 记录 + 收 broadcast 能力；`TestOfficialSchedulerAndExpiry` PASS |
| 9 | 基础限流与人工审核闭环可用 | **限流 PARTIAL / 审核 PASS** | 审核：7 条断言 PASS（闸门、队列、通过、驳回、下架、审计）；限流：代码与接入点齐全，但本机无 Redis 接入测试进程，**没有 1952 实际命中证据** |
| 10 | E2E A–G 有真实测试证据 | **服务端 PASS（7/7），客户端 NOT EXECUTED** | `TestOfficialE2EScenarios` PASS；B 的投递段标注环境阻塞 |

**结论：10 条中 6 条 PASS、2 条 PARTIAL（Push 到达、限流）、1 条 BLOCKED（iOS）+ 客户端联调未执行 → 不能标 COMPLETE。**

---

## 2. 本轮实际改动（全部未提交）

### 2.1 服务端（`D:\temp\im\workspace\aim-server`，`feat/ephemeral-messages` @ `ee8dafa`）

新增文件：

| 文件 | 内容 |
| --- | --- |
| `pkg/common/storage/database/pg/migrations/0034_official_p2_completion.sql` | `require_content_review`；post 审核 4 列 + 约束 + 4 个部分索引（只加不改） |
| `pkg/officialaccount/dispatch.go` | Notifier 接口、台账生成/领取/收敛/重试、定时发布领取、认证过期、停用掐投递 |
| `pkg/officialaccount/ratelimit.go` | 7 个 scope 规则 + Redis 固定窗口 + env 覆盖 |
| `pkg/officialaccount/moderation.go` | 审核状态与 `PublishDecision` 闸门 |
| `internal/officialpush/officialpush.go` | OfflinePusher → oa.Notifier 适配（含 dummy 防伪报） |
| `internal/officialpush/officialpush_test.go` | dummy 拒收、扇出、空目标 |
| `internal/api/official_moderation.go` | `AdminListPosts`、`AdminReviewPost`、`adminTakedownPost` |
| `internal/api/official_p2_it_test.go` | 审核闸门 / 排期 API / 广播收敛 / 调度与过期（4 个测试） |
| `internal/api/official_e2e_it_test.go` | E2E A–G |
| `internal/tools/cron_official_test.go` | cron 注册防回归 |

修改文件：`internal/api/{init.go,router.go,official_account.go,official_content.go,official_account_admin.go}`、`internal/tools/cron_task.go`、`pkg/common/cmd/{api.go,cron_task.go}`、`pkg/common/servererrs/{code.go,predefine.go}`、`third_party/aim-protocol/official/official.go`。

接口数量：`/official` 组 `POST` 由 39 → **43**（新增 `/admin/posts`、`/admin/post/review`、`/post/schedule`、`/post/cancel_schedule`）。

### 2.2 其他仓库

| 仓库 | 本轮改动 |
| --- | --- |
| SDK Core | 无改动（契约不变，重新验证通过） |
| Android | 无改动（AAR/APK 沿用上一轮） |
| iOS | 无改动（等待授权） |
| Web | 无改动（重新验证通过） |

---

## 3. 本轮修掉的 4 个真实缺陷

| # | 缺陷 | 危害 | 修补 |
| --- | --- | --- | --- |
| 1 | `ListAccounts` count 查询带未使用的 `$1` | **官方账号搜索接口 500，功能不可用**（上一轮报告未发现） | 按起始占位符下标重渲染过滤条件 |
| 2 | cron 写成 6 段表达式 | **cron 服务启动失败**（`AddFunc` 返回错误直接 `return`） | 改 5 段 + 单测守护 |
| 3 | `officialpush.New` 接受 dummy pusher | **广播被标记 DELIVERED 但无人收到**（谎报成功） | 类型判定拒收 dummy + 单测 |
| 4 | `servererrs/code.go` 括号不平衡 | 全仓编译失败（本轮引入，已修） | 修正 |

第 1 条尤其值得注意：它说明上一轮「搜索已实现」的结论**没有被真正跑过**。这正是你要求"重新核实、不能盲信旧报告"的价值所在。

---

## 4. 测试与构建命令（可直接复跑）

```powershell
# 服务端
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
cd D:\temp\im\workspace\aim-server
go build ./...
go vet ./internal/api ./internal/rpc/msg ./pkg/officialaccount ./internal/tools ./internal/officialpush
go test ./internal/api ./pkg/officialaccount ./internal/officialpush ./internal/tools -count=1
$env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
go test ./internal/api -run TestOfficial -count=1 -v
go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase -count=1 -v

# SDK Core
cd D:\temp\im\workspace\aim-core-sdk
$env:CGO_ENABLED="0"; go build ./...
go test ./client -run Official -count=1; go test ./aim_sdk -run Official -count=1
```

实测汇总：

```
go build ./...                                     exit 0
go vet (5 packages)                                exit 0
go test api+officialaccount+officialpush+tools      ok
TestOfficialAccountLifecycle            PASS  (0.47s)
TestOfficialAccountVerificationStateMachine PASS (0.27s)
TestOfficialE2EScenarios                PASS  (0.45s)
TestOfficialModerationGate              PASS  (0.29s)
TestOfficialSchedulePostAPI             PASS  (0.30s)
TestOfficialBroadcastDrain              PASS  (0.29s)
TestOfficialSchedulerAndExpiry          PASS  (0.37s)
TestRegisterOfficialAccountTasks        PASS
TestNewRejectsDummyPusher / TestNotifyUsersFanout PASS
空库迁移                                 tables=60 migrations=34  PASS
```

运行环境：Windows 本机；隔离测试库容器 `aim-team-test-pg`（127.0.0.1:55433）；**未连接生产库、未部署生产**。

---

## 5. 仍然阻塞的三件事（需要你决策）

| 阻塞项 | 需要什么 | 我的建议 |
| --- | --- | --- |
| iOS 构建与接入 | 授权在 `aim-core-sdk` 指定分支 push + `workflow_dispatch`，产物换入 `chat-ios/sdk/`，再对 `chat-ios` 指定分支 dispatch | 采 IOS_BUILD 报告里的**方案 A**：SDK 新建 `feat/official-account`、chat-ios 沿用 `feat/v27-quality`，全部用 `workflow_dispatch`，不碰 `main`/`develop` |
| 真机推送到达 | `aim-push.yml` 配厂商凭据（getui/fcm/jpush 任一）+ 一台设备上报 token | 若你能提供测试凭据与一台可登录设备，我可以跑「广播 → PENDING → cron drain → DELIVERED → 通知栏出现」全链路 |
| 客户端三端联调 | 可登录的测试账号 + 允许在 AVD/模拟器运行；服务端需起 api+msg+conversation+redis 编排 | 建议在**隔离测试库 + 本地编排**下做，绝不用生产 |

限流端到端命中（返回 1952）也需要一个接上 Redis 的进程，可与上面第二项合并做。

---

## 6. 我没有做什么（明确声明）

- 没有扩展 P3（未做静默时段、限时禁言、推荐算法、数据看板等）。
- 没有重写已完成的官方账号核心功能（12 张表、39 个原端点保持原语义，只加能力）。
- 没有 commit / push / merge / tag / release。
- 没有连生产库、没有生产部署、没有动 `prod-aim-*` 容器。
- 没有伪造 iOS 构建结果、没有伪造真机推送到达、没有伪造客户端 E2E。
- 没有为「统一」而强行给 Web 引入 WASM（仍 REST，契约一致，偏差已记录）。
- 没有用 `git reset --hard` / `git clean -fd` 处理任何工作区。

---

## 7. 下一轮的唯一收敛路径

1. 你回复 IOS_BUILD 报告的三个问题（方案 A/B、是否授权指定分支 commit+push、是否允许换入新 XCFramework）。
2. 我跑通 iOS 构建 → 补 `OfficialAccountTests` → 出真机构建证据。
3. 你提供推送凭据 + 一台测试设备 → 我补真机到达证据。
4. 三端联调（Android AVD / iOS 模拟器 / Web dev server）跑 A–G。
5. 全部通过后再把状态改为 `AIM_OFFICIAL_ACCOUNT_P2_COMPLETE`。

在此之前，`AIM_OFFICIAL_ACCOUNT_P2_PARTIAL` 是唯一准确的表述。

---

## 8. 追加轮次（2026-12-27 下午，用户授权方案 A 后）

### 8.1 本轮新增的服务端工作

1. **迁移 `0035_official_builtin_accounts.sql`**：幂等预置 3 个内置官方账号
   - `oa_aim_security`（AIM 安全中心，`u_aim_security`，能力 post/broadcast/direct_message/analytics，权重 900）
   - `oa_aim_product`（AIM 产品公告，`u_aim_product`，能力同安全中心，权重 800）
   - `oa_aim_help`（AIM 帮助中心，`u_aim_help`，能力 post/direct_message/auto_reply/menu/analytics，**无 broadcast**，权重 700）
   每个账号都建了对应系统 `im_user`（`is_system:true`、`app_manager_level=3`、不设 `account_id`）+ 官方账号主体（`PLATFORM`/`VERIFIED`/`ACTIVE`、`recommended=true`）+ OWNER 成员行。加上 `0033` 的 `oa_aim_team`，内置账号共 4 个。
2. **修「取关即停」缺口**：`Unfollow` 现在会把该账号下该用户所有 `PENDING` 投递置为 `SKIPPED`（`last_error='unfollowed'`）。之前只影响后续新广播，已排队未推送的仍会发出，属体验与合规缺口。
3. **新增测试**：`TestOfficialBuiltinAccounts` 断言 4 个内置账号的 username/im_user_id/ACTIVE 状态、传输身份是系统用户、有 OWNER，并通过 `ResolveIdentity`（按 `im_user_id`）与 `AccountDetail`（按 `username`）双路径验证可访问。
4. **E2E 场景 D 增补断言 D/5b**：取关后该用户在已排队广播中的 `PENDING` 投递数必须为 0。

### 8.2 本轮新增的 SDK Core 工作（已提交、已推送）

分支 `feat/official-account`（基于 `feat/ephemeral-lifecycle` @ `5c884c8`），提交 `975f9d7`，已 push 到 `origin`：

- 新增 `aim_sdk/official.go`（16 个导出 API）、`pkg/api/official.go`、`client/im_official.go`、`bindings/unified/official.go`、`third_party/aim-protocol/official/`。
- 修改 `aim_sdk/zz_invoke_registry.go`（手写注册 16 个方法）、`bindings/unified/core.go`（前置拦截 `dispatchOfficial`）。
- **修构建红灯**：P7-B 契约快照两处硬编码计数未随官方账号方法更新，导致 `go test ./aim_sdk` 失败——导出 API 145→161、invoke registry 136→152，同步重建 `testdata/p7b_*.golden.txt`。
- 本地验证：`CGO_ENABLED=0 go build ./...` exit 0；`go test ./aim_sdk/... ./client/...` 全绿。

### 8.3 契约核对结论（本轮实测，非推断）

逐一比对 iOS/Android 客户端实际传参与 SDK `bindings/unified/official.go`、`pkg/api/official.go` 的解析：

| 方法 | 客户端 | SDK 期望 | 结论 |
| --- | --- | --- | --- |
| `official.accounts` | `keyword/category/verified_only/page/page_size` | `pbofficial.ListAccountsReq`（同名 snake） | 一致 |
| `official.account.get` | `official_account_id` | `GetAccountReq.official_account_id` | 一致 |
| `official.follow/unfollow/chat.open` | `officialAccountID` | 手写结构 `officialAccountID` | 一致 |
| `official.post.get` / `post.create` | `postID` / 读 `postID` | 分发层返回 `{"postID": ...}` | 一致 |
| `official.broadcast.create` | 读 `broadcastID` | 分发层返回 `{"broadcastID": ...}` | 一致 |
| `official.broadcast.start` | 读 `delivered` | 服务端返回 `delivered/queued/failed/skipped` | 一致 |
| `official.broadcast.preview` | 读 `total_targets` | `PreviewBroadcastResp.total_targets` | 一致 |

结论：**不存在 snake/camel 契约错位**。ABI 分发层对「单值结果」统一用 camelCase 包裹（`postID`/`broadcastID`），对「协议结构」直接透出协议 tag（snake），两套并存但客户端与 SDK 自洽。此前怀疑的 3 处「键名 bug」经核对为误报，未改代码。

### 8.4 新增交付文档

`AIM_OFFICIAL_ACCOUNT_VS_AIM_TEAM_AUDIT.md`——官方账号与 AIM 团队的差异与复用审计。要点：共用 IM 身份/会话/Push/幂等台账；受众模型、审核、限流、可屏蔽性必须分离；`u_aim_team` 的双重身份（系统通知账号 + `oa_aim_team` 传输身份）是唯一需长期盯住的耦合点，已在代码层确认 `im_official_account_follower` 不出现在团队通知链路中。

### 8.5 当前测试基线（本轮实测）

- `go build ./...` exit 0，`go vet ./internal/api ./pkg/officialaccount ./internal/officialpush ./internal/tools` exit 0。
- `go test ./internal/api -run TestOfficial -count=1`：**8/8 PASS**（Lifecycle、VerificationStateMachine、E2EScenarios、ModerationGate、SchedulePostAPI、BroadcastDrain、SchedulerAndExpiry、BuiltinAccounts）。
- `go test ./pkg/officialaccount ./internal/officialpush ./internal/tools` 全 ok。
- 空库迁移：`tables=60 migrations=35` PASS。

### 8.6 仍未完成（阻塞点未变）

- iOS：SDK 分支已 push，但 `workflow_dispatch` 需要有人在 GitHub 页面点一次「Run workflow」（本机无 gh CLI、无 GitHub token，仅 SSH key）。未点击前 XCFramework 不会重建，chat-ios 也就无法换入新产物。
- 真机推送到达、限流 1952 端到端命中、三端 E2E 联调：仍缺凭据/设备/登录态。

状态判定维持 **`AIM_OFFICIAL_ACCOUNT_P2_PARTIAL`**。