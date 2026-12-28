---
title: "AIM 官方账号平台实施报告"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_IMPLEMENTATION_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 版本：AIM v27.1.0-beta ｜ 日期：2026-12-27
> **最终状态：`AIM_OFFICIAL_ACCOUNT_P2_PARTIAL`**
> 理由：Server P1+P2 与 SDK Core 已完成并实测；Android 产物已换入且编译/单测通过但未做运行验证；
> iOS 未编译；Web 走 REST 偏差；Push 通知、定时发布、P3 未实现。按验收纪律不得判 COMPLETE。

---

## 1. 仓库、分支与 HEAD

| 仓库 | 路径 | 分支 | HEAD（本轮开始时） | 本轮改动 |
| --- | --- | --- | --- | --- |
| Server | `D:\temp\im\workspace\aim-server` | `feat/ephemeral-messages` | `ee8dafa` | 3 处修改 + 10 处新增（全部未提交） |
| SDK Core | `D:\temp\im\workspace\aim-core-sdk` | `feat/ephemeral-lifecycle` | `5c884c8` | 2 处修改 + 6 处新增（未提交） |
| Android | `D:\temp\im\chat` | `fix/audit-video-http-client` | `8e2d2e6` | 5 处修改 + 3 处新增 + AAR/校验清单替换（未提交） |
| iOS | `D:\temp\im\chat-ios` | `feat/v27-quality` | `8065090` | 5 处修改 + 2 处新增（未提交） |
| Web | `vm:/home/user/aim-web` | `fix/audit-web-seq-and-session` | `b50ffc4` | 2 处修改 + 6 处新增 + 1 测试（未提交） |

**没有执行**：`git add` / `commit` / `push` / `merge` / `tag` / `release` / `reset --hard` / `clean -fd`。
用户既有的未提交文件（`deploy/standalone/.env.bak-*`、`tmp-web-e2e.mjs`）未被触碰。

---

## 2. 改动文件清单

### 2.1 Server

新增：

- `pkg/common/storage/database/pg/migrations/0033_official_accounts.sql`（12 张表 + AIM Team 预置）
- `pkg/officialaccount/officialaccount.go`、`officialaccount_test.go`（权限矩阵、能力、认证状态机、用户名校验、通知策略）
- `third_party/aim-protocol/official/official.go`（DTO）
- `internal/api/official_account.go`（账号/发现/关注/私聊/认证/成员/审计）
- `internal/api/official_account_admin.go`（平台审核与账号动作、举报处理）
- `internal/api/official_content.go`（内容、Feed、广播）
- `internal/api/official_account_it_test.go`（2 条集成测试，`AIM_TEST_DSN` 门控）
- `internal/rpc/msg/official_verify.go`（60s 缓存的官方传输身份解析）

修改：

- `internal/api/router.go`：新增 `/official` 路由组（**39 个 POST**）
- `internal/rpc/msg/verify.go`：官方传输身份豁免好友校验；官方代发只认 `MsgFrom=SysMsgType`
- `internal/rpc/msg/server.go`：注入官方身份解析依赖

### 2.2 SDK Core

新增：`third_party/aim-protocol/official/official.go`、`pkg/api/official.go`（19 个 API 描述）、
`client/im_official.go`（`CodeOfficialInvalidArgument=1951`）、`client/im_official_test.go`、
`aim_sdk/official.go`（16 个 legacy 方法）、`aim_sdk/official_test.go`、`bindings/unified/official.go`（19 个统一方法分发）。

修改：`aim_sdk/zz_invoke_registry.go`（手写追加 16 条）、`bindings/unified/core.go`（dispatch 开头接入 `dispatchOfficial`）。

### 2.3 Android

新增：

- `core/model/.../OfficialAccountModels.kt`（模型 + JSON 解析）
- `core/aim-sdk/.../OfficialAccountRepository.kt`（唯一 SDK 入口，调 `core.callRaw("official.*")`）
- `feature/official/`（`build.gradle.kts` + 7 个 UI/VM 文件 + 1 个单测）
- `core/aim-sdk/libs/aim-sdk-release.aar` 与 `aim-sdk-release.SHA256SUMS`（**换入含官方账号的新内核**）

修改：`feature/discovery/DiscoveryScreen.kt`（新增官方账号/官方动态入口）、`DiscoveryManageScreen.kt`（开关）、
`app/.../MainActivity.kt`（5 条路由）、`settings.gradle.kts`、`app/build.gradle.kts`。

### 2.4 iOS

新增：`ChatIOS/SDK/OfficialModels.swift`、`ChatIOS/Features/Official/OfficialStore.swift`、`OfficialViews.swift`。
修改：`AIMBackend.swift`（协议 9 方法）、`AIMSDKBackend.swift`（official 扩展）、`AIMUnavailableBackend.swift`（全部抛错）、
`DiscoveryView.swift`（官方 Section）、`PreferencesViews.swift`（`officialKey`）。

### 2.5 Web（vm）

新增：`src/utils/officialApi.ts`、`src/features/official/{OfficialDiscoverPage,OfficialAccountPage,OfficialPostPage,OfficialConsolePage,OfficialFeedPage}.tsx`、
`tests/unit/officialAccount.test.ts`。
修改：`src/app/router.tsx`（5 条 lazy 路由）、`src/components/layout/AppShell.tsx`（导航项）。

---

## 3. 数据库迁移

- 新增 `0033_official_accounts.sql`，历史 `0001`~`0032` **未改动**。
- 12 张表：`im_official_account`、`_member`、`_follower`、`_verification`、`_verification_record`、`_post`、
  `_broadcast`、`_broadcast_delivery`、`_audit_log`、`_report`、`_menu`（P3 预留）、`_auto_reply`（P3 预留）。
- 隔离库实测：空库初始化 `tables=60 migrations=33`（基线 48/32），升级 32→33 通过，重复执行幂等。
- 预置 `oa_aim_team`（复用 `u_aim_team`），**未新建第二个 AIM Team**。

---

## 4. 新增接口（39 个，全部 `POST /official/*`）

账号与发现 10：`/accounts`、`/account/{detail,resolve,create,update,follow,unfollow,notify,following,audit}`；
认证 4：`/account/verify/{apply,info,history}`、`/admin/verify/review`；
成员 6：`/account/{members,member/add,member/update,member/remove,member/transfer,open_chat}`；
内容 8：`/post/{create,update,publish,withdraw,delete,list,detail,report}`；
流与广播 6：`/feed`、`/broadcast/{create,preview,start,cancel,list}`；
消息 1：`/account/message/send`；
平台 4：`/admin/{verify/list,account/action,reports,report/handle}`。

SDK 侧对外 19 个统一方法（`official.*`），参数与返回见 `AIM_OFFICIAL_ACCOUNT_PROTOCOL.md`。

---

## 5. 已真实完成的能力

| 能力 | 证据 |
| --- | --- |
| 官方账号独立主体 + 隐藏传输身份（不占用可登录账号） | `official_account.go` 创建时自动建 `im_user`（`ex.official_transport`） |
| 类别与能力分离 | 集成测试：未开 `broadcast` 能力时创建广播被拒 |
| 认证状态机 | 单测 + 集成测试非法跃迁被拒 |
| 成员 RBAC（5 角色 15 权限） | 矩阵唯一真源；集成测试覆盖 EDITOR 不能加成员 |
| 关注/取关幂等，与好友无关 | 重复关注行数=1 |
| 搜索/发现/主页/关注列表 | `/accounts`、`/account/detail`、`/account/following` |
| 官方私聊复用 IM 基础设施 | `/account/open_chat` + `/account/message/send`；消息放行分支已改 |
| 内容发布/下架/软删/Feed | `/post/*`、`/feed` |
| 广播（台账、幂等、偏好过滤、公告豁免） | `broadcast/start` 重复调用 `idempotent:true`；`total_targets` 受 `notify_key` 过滤 |
| 审计（账号 + 实际操作人） | 集成测试断言 `actor_user_id` |
| 举报（API 级） | `/post/report` + `/admin/report/handle`，同内容限一次 |
| AIM Team 作为 PLATFORM 预置实例 | 迁移插入 `oa_aim_team`，未改动既有安全通知链路 |

---

## 6. 尚未完成 / 只是预留（不得计入完成）

1. **Push 通知未接**：广播只写投递台账 + `notify_key`，没有调用通知层下发。
2. **定时发布无调度器**：`SCHEDULED` 状态可写，不会自动发布。
3. **P3 全未实现**：Rich Menu、自动回复、客服工作台、开放 API/Webhook、运营统计报表（仅表结构与能力键）。
4. **限流、内容审核、垃圾/恶意链接防护、静默时段、用户拉黑**：未实现。
5. **认证到期自动过期任务**：未实现。
6. **举报的用户端入口**：只有 API，客户端无页面。
7. **官方账号事件推送**（关注数变化、新内容）：无 WebSocket 事件。
8. **管理后台页面**：评估结论是「当前无独立后台工程」，平台管理能力以 API 形式提供，Web 端只有运营入口，**没有平台管理界面**。
9. **跨端 E2E 场景 A–G**：除服务端可断言的部分外未执行。
10. **iOS 编译与运行**：未验证。
11. **Web 未走 SDK**：REST 直连（wasm 未重建）。
12. **`zz_invoke_registry.go` 为手写追加**：代码生成器未重跑。

---

## 7. 构建与测试结果（摘要，详见 `AIM_OFFICIAL_ACCOUNT_TEST_REPORT.md`）

| 项 | 结果 |
| --- | --- |
| Server `go build ./...` / `go vet` | exit 0 / exit 0 |
| Server 领域单测 | PASS（0.550s） |
| Server 集成测试 | 2/2 PASS |
| 空库迁移 | `tables=60 migrations=33` PASS |
| SDK `go build ./...`（CGO off） | exit 0 |
| SDK client / aim_sdk / bindings.unified | 全部 PASS |
| Android `:feature:official:testDebugUnitTest` | 4/4 PASS |
| Android `:app:assembleDebug` | 成功，APK 182,669,289 B，内含新内核 |
| iOS | **未编译** |
| Web `tsc --noEmit` / `build` / `vitest` | 通过 / 成功 / 4 PASS |

---

## 8. 关键实施决策（可复核）

1. **隐藏 `im_user` 传输身份**：让官方账号复用会话/未读/多端同步/Push 链路，而不必改造 `im_message` 的 `send_id` 语义。
2. **广播不写聊天消息**：只写 `_broadcast_delivery`，避免关注者规模放大消息表；`notify_key` 交给通知层消费。
3. **判权只在服务端**：客户端 `my_permissions` 只用于隐藏入口，所有接口二次校验。
4. **AIM Team 复用而非重建**：预置 `oa_aim_team` 指向既有 `u_aim_team`，既有安全通知代码零改动。
5. **Android 产物必须由 Go 侧预编译**：Gradle 不编译 Go；换入时校验「旧 AAR 无 `/official/accounts`、新 AAR 有」。

---

## 9. 后续建议（按优先级）

1. 在 macOS Runner 上编译 iOS 并跑通官方账号页面（需要授权 push 或提供 runner 环境）。
2. 接 Push：`broadcast/start` 后按 `notify_key` 走通知层下发，只发提醒不落消息。
3. 补限流（消息/广播/关注）与内容审核、举报客户端入口。
4. 重建 `aim.wasm` 并把 Web 切回 `aimClient`。
5. 调度器：`SCHEDULED` → `PUBLISHED`；`verification_expires_at` → `EXPIRED`。
6. 平台管理界面（在现有 Web 工程加 `/app/admin/official`，不另建系统）。
7. 跑通 E2E 场景 A–G 并把结果补进测试报告。