---
title: "AIM 官方账号平台测试报告"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_TEST_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 全部结论来自本机真实执行（Windows，2026-12-27）。**未连接生产库、未部署生产、未 push**。
> 判定口径：`已编码` / `已编译` / `自动化测试` / `真机或模拟器运行` / `跨账号 E2E` 分别独立标注。

---

## 1. 汇总

| 组件 | 已编码 | 已编译 | 自动化测试 | 运行验证 | 结论 |
| --- | --- | --- | --- | --- | --- |
| Server | ✅ | ✅ `go build ./...` exit 0 | ✅ 单测 + 2 条集成测试 PASS | 隔离库真实读写 | **P1/P2 服务端完成** |
| SDK Core（Go） | ✅ | ✅ `go build ./...`（CGO_ENABLED=0） exit 0 | ✅ client / aim_sdk / bindings/unified 全 PASS | 无（无 UI） | **完成** |
| Android | ✅ | ✅ `:app:assembleDebug` 成功，APK 182,669,289 B | ✅ `:feature:official:testDebugUnitTest` 4/4 PASS | ❌ 未在模拟器/真机登录跑业务流程 | **PARTIAL** |
| iOS | ✅ | ❌ 本机无 Xcode，任务禁止 push 无法触发 CI | ❌ | ❌ | **PARTIAL（未编译验证）** |
| Web | ✅ | ✅ `npm run build` 成功 | ✅ vitest 4/4 PASS | ❌ 未做浏览器端到端 | **PARTIAL** |

---

## 2. Server 证据

### 2.1 编译与静态检查

```
go build ./...                                        → exit 0
go vet ./internal/api ./internal/rpc/msg ./pkg/officialaccount → exit 0
```

### 2.2 领域单测

```
go test ./pkg/officialaccount/ -count=1
ok  aim/aim-server/pkg/officialaccount  0.550s
```

覆盖：角色权限矩阵、`Authorize` 状态/能力/角色组合、认证状态机合法与非法跃迁、
`ValidateUsername`（长度、字符集、保留名、`u_/g_/oa_/si_/sn_/n_/sg_` 前缀拒绝）、
`ShouldNotify`（announcement 不受 marketing 影响）、`NormalizePagination`。

### 2.3 数据库迁移（隔离库 `aim-team-test-pg`）

```
AIM_TEST_DSN=postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable
go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase -count=1 -v
    migrate_empty_test.go:192: empty-database migrate OK: tables=60 migrations=33
--- PASS: TestMigrateEmptyDatabase (0.71s)
```

该测试内部对同一空库**连续执行两次**迁移，验证幂等；同时覆盖「从 32 版本升级到 33」。

### 2.4 API 集成测试（真实 PostgreSQL）

```
AIM_TEST_DSN=... go test ./internal/api -run TestOfficialAccount -count=1 -v
=== RUN   TestOfficialAccountLifecycle
--- PASS: TestOfficialAccountLifecycle (0.73s)
=== RUN   TestOfficialAccountVerificationStateMachine
--- PASS: TestOfficialAccountVerificationStateMachine (0.35s)
PASS
ok  aim/aim-server/internal/api  1.283s
```

`TestOfficialAccountLifecycle` 断言的真实行为：

1. 创建账号 → 创建者自动成为 OWNER（`my_role=OWNER`）。
2. 关注 → `follower_count=1`；**重复关注后行数仍为 1**（幂等）。
3. 非成员发帖 → 拒绝。
4. 添加 EDITOR 成员 → EDITOR 可发帖。
5. EDITOR 添加成员 → 拒绝（无 `member.manage`）。
6. 发布 `ANNOUNCEMENT` 内容。
7. 账号未开通 `broadcast` 能力时创建广播 → 拒绝（证明 **category ≠ 权限**）。
8. 关注者关闭 `marketing` 通知后，公告类广播 `preview.total_targets = 1`（公告不被营销开关屏蔽）。
9. `broadcast/start` → `delivered=1`；**重复 start → `idempotent:true` 且不重复投递**。
10. 撤销成员 → 该成员立即无法发帖（`member_revoked`）。
11. 非 Owner 尝试转让所有权 → 拒绝。
12. 账号 `DISABLE` 后禁止一切运营动作（`account_disabled`）。
13. 审计日志 `actor_user_id` = 实际操作人（不是官方账号 ID）。

`TestOfficialAccountVerificationStateMachine` 断言：`PENDING → PENDING` 等非法跃迁被拒绝
（`illegal_verification_transition`），合法链路 `UNVERIFIED → PENDING → VERIFIED` 通过。

### 2.5 已知的既有失败（与本功能无关，未修）

`go test ./aim_sdk/` 全量运行会在 `TestP7BRDelegateBusinessDispatch`（`p7br_delegate_test.go:228`）panic 失败：
这是本轮之前就存在的问题，**本次未修改也未掩盖**；本功能的 SDK 测试用 `-run` 精确执行并通过。

---

## 3. SDK Core 证据

```
CGO_ENABLED=0 go build ./...                 → exit 0
go test ./client -run TestOfficial -count=1   → ok  aim/aim-sdk-core/client  0.205s
go test ./aim_sdk -run TestOfficialAccountMethodsRegistered -count=1
                                              → ok  aim/aim-sdk-core/aim_sdk  1.743s
go test ./bindings/unified -count=1           → ok  aim/aim-sdk-core/bindings/unified  125.254s
```

覆盖：`client/im_official.go` 的 19 个方法 REST 映射与错误码（`1951`）、legacy 方法注册表存在性、
unified 分发在未知方法时正确回落（`handled=false`）且不破坏既有方法表。

### 3.1 Android 内核产物（关键验证）

问题：Gradle 不编译 Go。`platforms/android/aim-sdk/build.gradle.kts` 只做 `abiFilters` + CMake 链接
`jniLibs/<abi>/libaim_sdk.so`，因此必须先用 `scripts/build-android-abi.ps1` 生成 `.so`，再 `assembleRelease`。

本轮发现并修复的构建坑：NDK 路径含空格（`D:\Program Files\...`）会让 `CC` 被 go 按空格拆开
（`cgo: C compiler "D:\\Program" not found`）。改用 8.3 短路径 `D:\PROGRA~1\Android\SDK` 后构建成功。

验证链（三步都做了，缺一不可）：

| 步骤 | 证据 |
| --- | --- |
| 1. 重编 `.so` | `arm64-v8a / armeabi-v7a / x86_64` 三个 ABI 构建成功；arm64 `.so` 23,633,216 B（13:44） |
| 2. 重打包 AAR | `aim-sdk-release.aar` 26,374,795 B（13:47:47，旧版 26,284,243 B） |
| 3. APK 内含新内核 | `app-debug.apk` 内 `lib/arm64-v8a/libaim_sdk.so` = 23,633,208 B，且字符串包含 `/official/accounts` |

对照证据（证明「换入生效」）：旧 AAR 的 arm64 `.so` **不含** `/official/accounts`，新版**包含**；
两者都含 `im.sendText`（说明差异来自本次改动，而非探测方法问题）。

> 说明：`official.accounts` 这类 **≤32 字节的方法名字面量**会被 Go 编译器内联成指令立即数，
> 不出现在 rodata 字符串池里，因此「grep 方法名」不能作为判断依据；判断依据应是稳定的业务字符串
> （如 REST 路径 `/official/accounts`）或实际调用。

---

## 4. Android 证据

```
gradle --no-daemon -q :feature:official:testDebugUnitTest :app:assembleDebug
→ exit 0
→ app/build/outputs/apk/debug/app-debug.apk  182,669,289 B  2026-12-27 13:50
```

单测结果（`feature/official/build/test-results/testDebugUnitTest/TEST-...OfficialAccountModelTest.xml`）：

```
tests="4" skipped="0" failures="0" errors="0"
```

4 条覆盖：认证徽标与能力标签映射、编辑角色「可发内容不可广播」、企业账号无 `broadcast` 能力、
普通用户无运营权限（`isOperator=false`）。

未做：**模拟器/真机登录后走完整业务流**（需要真实账号与服务端登录态），因此 Android 只能判 `PARTIAL`。

---

## 5. iOS 证据

已交付代码：`OfficialModels.swift`（DTO + `convertFromSnakeCase` 解码）、`AIMSDKBackend` 的 official 扩展
（9 个方法，广播走 create→preview→start）、`OfficialStore`（@MainActor 状态机）、7 个 SwiftUI 视图、发现页入口与偏好开关、
`AIMUnavailableBackend` 全部抛错（不造假数据）。

**未编译**：本机 Windows 无 Xcode；任务明确禁止 push，因此无法触发 GitHub Actions macOS Runner。
按验收纪律，iOS 必须记为 **未验证**，不得声称已完成。

---

## 6. Web 证据（云主机 `vm:/home/user/aim-web`）

```
npx tsc --noEmit      → 无错误
npm run build         → 成功（含 postbuild pages-fallback）
npx vitest run tests/unit/officialAccount.test.ts → 4 passed
```

4 条覆盖：编辑角色可发布内容但不能广播、企业账号无 broadcast 能力、普通用户无写权限、中文能力标签口径。

已知偏差：Web 未使用 wasm SDK（`public/sdk/aim.wasm` 早于官方账号，无 `official.*` 导出），
改为 REST 直连 `/official/*`，DTO/错误码与 SDK 一致。未做浏览器端到端点击流验证。

---

## 7. 跨端 E2E（场景 A–G）：未执行

| 场景 | 状态 | 阻塞原因 |
| --- | --- | --- |
| A 搜索 AIM Team → 关注 → 收动态 | ❌ | 需登录态 + 真实客户端运行；未做 |
| B 企业账号 → 关注 → 私聊 → 运营回复 | ❌ | 同上；服务端侧能力已由集成测试覆盖 |
| C 企业建号 → 认证 → 加成员 → 发内容 | ⚠️ 部分 | 服务端全链路已被集成测试覆盖；客户端 UI 未跑 |
| D 广播 → 通知 → 取关后不再触达 | ⚠️ 部分 | 服务端 `notify_policy` 过滤已测；Push 未接 |
| E 移除运营人员 → 权限立即失效 | ✅(服务端) | 集成测试断言通过 |
| F 普通用户伪造官方身份 → 拒绝 | ✅(服务端) | `verify.go` 分支 + 发送者由服务端决定；无自动化用例 |
| G 三端关注状态一致 | ❌ | 未跑三端 |

---

## 8. 结论

- **可验证为完成**：Server P1+P2（含迁移、权限、认证、关注、内容、广播、审计）、SDK Core 全部方法、
  Android 编译级 + 单测级完成且产物已换入、Web 构建级完成。
- **不得声明完成**：iOS（未编译）、跨端 E2E（未跑）、P3（未实现）、Push 通知（未接）。