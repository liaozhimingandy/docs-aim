---
title: "AIM iOS 代码质量审计"
description: "仓库：D:\\temp\\im\\chat-ios ｜ 分支 feat/v27-quality @ 8065090 技术栈：Swift、SwiftUI、Swift Concurrency、AIMCore.xcframework（Go 内核）"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_IOS_CODE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\chat-ios` ｜ 分支 `feat/v27-quality` @ `8065090`
技术栈：Swift、SwiftUI、Swift Concurrency、AIMCore.xcframework（Go 内核）

---

## 1. 检查结果

| 项 | 结果 |
| --- | --- |
| `xcodebuild` / Swift 编译 | ❌ **阻塞（E5）**：本机 Windows，无 Xcode |
| SwiftLint | ❌ 同上 |
| 单元测试 | ❌ 同上 |
| 真机/模拟器运行 | ❌ 同上 |
| 静态走查（并发隔离 / Fake / 资源释放 / 契约） | ✅ 已做 |

> 结论口径：iOS 本轮**没有任何编译证据**。上一轮「XCFramework 可生成」也不等于「App 能编译并调用」，两者不能互相替代。

---

## 2. 走查所得（有证据的部分）

### 2.1 没有 Fake / 占位实现

全仓 `TODO|FIXME|Fake|placeholder` 共 11 处，分布在 4 个文件：

- `Components/UIComponents.swift`（3）
- `SDK/AIMBackend.swift`（1）
- `Features/Calls/LiveKitSurface.swift`（3）
- `Features/Chat/StickerViews.swift`（4）

均为局部标记（例如占位视图尺寸、未接完的通话视图），**不存在 `FakeMediaEngine` / `FakeRepository` 这类整套假实现**。

### 2.2 并发隔离

- 页面状态容器统一 `@MainActor final class ... : ObservableObject`（如 `Features/Official/OfficialStore.swift`），`await` 后回主线程更新 `@Published`，符合 SwiftUI 要求。
- SDK 调用集中在 `AIMSDKBackend` 的 `async` 方法里，通过 `callObject(...)` 统一出入口，没有散落的回调式线程切换。

### 2.3 SDK 契约（与 Android / SDK 双向核对）

| 方法 | iOS 传参/取值 | SDK 期望 | 结论 |
| --- | --- | --- | --- |
| `official.accounts` | `keyword/category/verified_only/page/page_size` | `ListAccountsReq`（同名 snake） | 一致 |
| `official.account.get` | `official_account_id` | `GetAccountReq` | 一致 |
| `official.follow/unfollow` | `officialAccountID` | 手写结构 camel | 一致 |
| `official.posts` | `official_account_id/include_drafts/page/page_size` | `ListPostsReq` | 一致 |
| `official.post.get` | `postID` | 分发层 `postID` | 一致 |
| `official.post.create` | 读 `postID` | 分发层返回 `{"postID": ...}` | 一致 |
| `official.chat.open` | 读 `conversation_id` | `OpenConversationResp.conversation_id` | 一致 |
| `official.broadcast.create/preview/start` | `broadcastID` / `total_targets` / `delivered` | 分发层 + 服务端返回体 | 一致 |

> 这一轮曾怀疑存在 snake/camel 错位（3 处），逐字段核对后确认**是误报**，未改任何客户端代码。这条记录保留，防止下一个人重复怀疑。

---

## 3. 风险点（未验证，需 macOS CI）

| 编号 | 风险 | 依据 | 级别 |
| --- | --- | --- | --- |
| I1 | 官方账号页面「加载/空/错误/断网/关注变化/账号禁用/内容下架」七种状态的实机表现未验证 | `Features/Official/OfficialStore.swift` 已实现 `loading/error/notice` 分支，但无运行证据 | P1（验证缺口） |
| I2 | 新 XCFramework 换入后 ABI 是否兼容（19/16 个方法、符号是否导出）未验证 | `chat-ios/sdk/AIMCore.xcframework` 当前仍是 `6333ea` 构建产物，对 `/official/accounts` **0 命中** | P1 |
| I3 | `LiveKitSurface.swift` 3 处标记对应的通话视图完整性未验证 | Grep | P2 |
| I4 | Swift 6 严格并发（Sendable/Actor）未开或未验证 | 工程配置未在本轮核对 | P2 |

---

## 4. 为什么本轮没有推进 iOS 构建

`ios-build.yml` 的触发条件是 `main/master/develop` + tag `v*` + PR + `workflow_dispatch`；当前分支 `feat/v27-quality` 直接 push **不会**触发。本机无 `gh` CLI、无 GitHub token（仅有 SSH key），`workflow_dispatch` 只能人工在网页点击。因此 iOS 的「可编译」证据必须等你在 GitHub 页面点一次 Run workflow。

---

## 5. 结论

iOS 端**结构性风险低**（无 Fake、并发模型统一、契约已核对），但**本轮零编译证据**，按验收标准必须标记 **PARTIAL / 环境阻塞**。任何把它写成「iOS 通过」的结论都是不成立的。