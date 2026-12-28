---
title: "AIM iOS 客户端质量审计报告（v27.1.0-beta）"
description: "仓库：D:\\temp\\im\\chat-ios - 分支 / HEAD：main / 2403f5b（审计开始时工作区干净，本轮改动为本地未提交） - 工程形态：XcodeGen（project.yml、project-sdk.yml），仓库内无 .xcodeproj - 技术栈："
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_IOS_QUALITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 仓库：`D:\temp\im\chat-ios`
- 分支 / HEAD：`main` / `2403f5b`（审计开始时工作区干净，本轮改动为本地未提交）
- 工程形态：XcodeGen（`project.yml`、`project-sdk.yml`），仓库内无 `.xcodeproj`
- 技术栈：Swift 5.9、SwiftUI、AIM SDK Core XCFramework、LiveKit（Native RTC）、CallKit、PushKit
- 审计环境：**Windows 无 Xcode / 无 swift 工具链**，因此本轮 iOS 全部为静态审计，未做任何本地编译
- 审计日期：2026-12-27

## 1. 基线

| 项目 | 结果 |
| --- | --- |
| Swift 文件 | 92（含 `Tests/AimIOSTests` 10 个、`sdk/Sources/AIMSDK` 6 个 vendored） |
| 目录分布 | `ChatIOS/Core` 14、`Features/QR` 10、`Features/Chat` 8、`Features/Me` 6、`SDK` 5、`Auth` 4 |
| CI | `.github/workflows/ios-build.yml`（macOS Runner） |
| 版本位 | `project.yml` → `MARKETING_VERSION` / `CURRENT_PROJECT_VERSION`；`Info.plist` 用 `$(MARKETING_VERSION)` 取值 |

## 2. 静态审计结果（分维度）

| 维度 | 检索式 | 结果 | 判定 |
| --- | --- | --- | --- |
| 强引用循环 | `[weak self]` | 32 处使用，闭包/回调普遍弱引用 | PASS |
| 游离任务 | `Task.detached` | 0 处 | PASS（无脱离结构化并发的任务） |
| 任务总量 | `Task {` | 201 处；长生命周期任务集中在 `AppEnvironment`（`eventTask`、`badgeTask`）与 `AuthRepository.refreshTask` | 可接受 |
| deinit | `deinit` | 仅 1 处（`sdk/Sources/AIMSDK/AIMClient.swift`，`task?.cancel()`） | 见 P1-02 |
| 崩溃风险 | `try!` / `fatalError` / `as!` | 各 1/0/1，**全部位于 Tests** | PASS |
| 调试输出 | `print(` | 0 处 | PASS |
| TLS | `InsecureSkipVerify` / `allowInsecure` | 0 处 | PASS |
| 服务端地址 | `https://` / `wss://` | 默认全 HTTPS/WSS；`ServerConfig.isSecure` 校验前缀 | PASS |
| 明文 http 使用点 | `http://` | 8 处，均为**判断/注释/测试**（历史对象地址识别、消息文本链接识别、QR 拒绝用例） | PASS |
| RTC Room 生命周期 | `Room(` / `disconnect` / `remove(delegate` | 连接/断开/解绑成对存在（`AIMMediaEngine`），但与客户端关闭流程不连贯 | 见 P1-02 |

## 3. 已确认并已修复的问题

### P1-02 关闭/退出登录未断开 LiveKit 房间，媒体资源残留（已修复，**未经编译验证**）

- 位置：`sdk/Sources/AIMSDK/AIMClient.swift` 的 `close()`（原 L96-105）、`sdk/Sources/AIMSDK/AIMMediaEngine.swift`
- 缺陷：`close()` 注释写着"结束进行中的通话并清理媒体"，实现只调用 `mediaEngine?.deactivateAudioSession()`，随后 `mediaEngine = nil`；**从未断开 LiveKit Room、未解除 delegate**。退出登录（`AIMSDKBackend.close()` → `client.close()`）或切换账号时，若正处于通话，Room 保持连接、采集轨道与渲染不释放。
- 修复：
  1. `AIMMediaEngine` 新增 `func shutdown() async`：有房间时 `await disconnect()`（内部 `room.disconnect()` + `remove(delegate:)` + `emit(kind: "disconnected")`），最后 `deactivateAudioSession()`。
  2. `AIMClient.close()` 改为 `await mediaEngine?.shutdown()`，去掉原来单独的 `deactivateAudioSession()` 调用（避免重复释放）。
- 验证状态：**未编译验证**。本机无 Xcode / swift（`Get-Command swift` 无结果），`chat-ios` 未获授权推送触发 macOS CI。改动为 3 行级、仅调用同类型已有方法，风险低但仍需 CI 编译确认。

### P3-03 退出登录后角标任务未取消（已修复）

- 位置：`ChatIOS/App/AppEnvironment.swift` → `didSignOut()`
- 缺陷：只取消 `eventTask`，未取消 `badgeTask`；登录态切换后可能残留一次定时器触发的刷新任务。
- 修复：`didSignOut()` 内补 `badgeTask?.cancel(); badgeTask = nil`。

### P1-03 版本号长期错位（已修复本端）

- 位置：`project.yml`
- 原值：`MARKETING_VERSION: "0.1.0"`、`CURRENT_PROJECT_VERSION: "1"`
- 现值：`MARKETING_VERSION: "27.1.0"`、`CURRENT_PROJECT_VERSION: "2"`
- 说明：`Info.plist` 使用 `$(MARKETING_VERSION)`，故修正后 App 内"关于"页与系统一致；iOS 的 `CFBundleShortVersionString` 只允许数字段落，因此取 `27.1.0`（`-beta` 由渠道/构建元数据表达），与 Android 的 `27.1.0-beta` 属同一产品版本的不同表达口径。

## 4. 未修复但已确认的问题

### P2-08 `AIMMediaEngine` 中 `room` / `lkRoom` 双引用冗余（未改）

- 位置：`AIMMediaEngine.swift:15`（`public private(set) var room: AnyObject?`）与 `:21`（`private var lkRoom: Room?`），`connect()` 中 `lkRoom = room; self.room = room`。
- 影响：同一对象两条持有路径，容易在后续修改漏释放其一；当前 `disconnect()` 已同时清空，无实际泄漏。
- 建议：`room` 改为只读计算属性 `var room: AnyObject? { lkRoom }`。
- 未改原因：改动触碰 SDK 对外可见属性（`AIMSDKBackend.mediaRoom` 使用），本轮无编译验证条件，**不做盲改**。

### P2-09 iOS 无本地构建能力（BLOCKED）

- 需 macOS Runner 执行 `swift build`/`xcodebuild`/XCTest；本轮任务书只授权"已授权的 SDK 专用分支"触发 SDK CI，`chat-ios` 的 CI 未获授权推送 → 标记 **BLOCKED**，不伪造构建结果。

## 5. 未执行项（诚实标注）

| 项目 | 状态 | 原因 |
| --- | --- | --- |
| Swift 编译 / Xcode Build | **BLOCKED** | 无 macOS/Xcode |
| XCTest | **BLOCKED** | 依赖本地或 CI 构建 |
| SwiftLint | 未执行 | 未在本机安装，且需 Xcode 侧 target 集成 |
| XCFramework 真实集成验证 | **BLOCKED** | 依赖 27.1.0-beta 版本 XCFramework 先由 CI 产出 |
| 真机核心流程（登录/消息/通话/推送） | 未执行 | 无真机与测试账号授权 |

## 6. 结论

iOS 侧静态审计**未发现 P0**：无 `try!`/`as!`/`fatalError` 生产用法、无 TLS 跳过、无 `Task.detached`、弱引用使用普遍规范。发现并修复了 1 个真实资源泄漏（RTC Room 未断开）与 1 个角标任务泄漏，但**均未经编译验证**，因此 iOS 端整体状态为 **PARTIAL / BLOCKED（构建未验证）**。