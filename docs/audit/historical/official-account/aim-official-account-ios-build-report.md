---
title: "AIM 官方账号 iOS 构建报告（IOS_BUILD）"
description: "状态：**BLOCKED（环境阻塞，不属于编码未完成）** - 阻塞点：本机为 Windows，无 macOS / Xcode；任务规则禁止为触发 CI 擅自 push。按用户要求，先完成所有可准备项，再输出精确授权请求并停手。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_IOS_BUILD_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：**BLOCKED（环境阻塞，不属于编码未完成）**
- 阻塞点：本机为 Windows，无 macOS / Xcode；任务规则禁止为触发 CI 擅自 push。按用户要求，先完成所有可准备项，再输出精确授权请求并停手。

---

## 1. 已完成的准备工作（可交付的部分）

### 1.1 定位了真实根因：现有 XCFramework 不含官方账号能力

不是「iOS 代码没写」，而是「iOS 链接的二进制里没有这批接口」。

检查对象：`D:\temp\im\chat-ios\sdk\AIMCore.xcframework`

| 切片 | 文件 | 大小 |
| --- | --- | --- |
| `ios-arm64`（真机） | `libaim_sdk.a` | 28,654,520 B |
| `ios-arm64_x86_64-simulator` | `libaim_sdk.a` | 55,529,144 B |

对两个 `.a` 检索 REST 路径字面量 `/official/accounts`：

```
ios-arm64/libaim_sdk.a                     official_path_hits=0
ios-arm64_x86_64-simulator/libaim_sdk.a    official_path_hits=0
```

`build-info.json`：

```json
{
  "version": "sha-6333ea",
  "git_commit": "6333ea789eae1ae50f5b52cd93cbe8c71174f8cb",
  "branch": "main",
  "slices": ["ios-arm64", "ios-arm64_x86_64-simulator"],
  "minos": "16.0",
  "build_time": "2026-12-26T08:38:42Z",
  "workflow_run_id": "51922820707"
}
```

结论：这个产物构建于官方账号 SDK 代码（`client/im_official.go` 等 9 个文件，当前仍在 `feat/ephemeral-lifecycle` 未提交）之前，**必须由 macOS CI 重新产出**，本机无法替代。

> 说明：Go 会把 ≤32 字节字符串字面量内联成指令立即数，因此 `strings` 查方法名（如 `official.accounts`）查不到属正常；判断依据必须是 REST 路径字面量或实际调用。这里用的是路径字面量，判定有效。

### 1.2 盘点了两条 CI 链路与触发条件（决定授权范围）

**SDK Core**：`.github/workflows/build.yml`

| 项 | 内容 |
| --- | --- |
| 触发 | `push` 到 `main` / `develop`、tag `v*`、PR 到 `main` / `develop`、`workflow_dispatch` |
| iOS job | `ios:`，`runs-on: macos-latest` |
| 产物 | `AIMCore.xcframework`（`ios-arm64` + `ios-arm64_x86_64-simulator`），并跑 `scripts/ci/verify-apple-staticlib.py` 校验架构/平台/最低版本，再做 dist 包的 `xcodebuild` 编译检查 |

**客户端 iOS**：`.github/workflows/ios-build.yml`

| 项 | 内容 |
| --- | --- |
| 触发 | `push` 到 `main` / `master` / `develop`、tag `v*`、PR 到 `main` / `master` / `develop`、`workflow_dispatch` |
| 注意 | **当前分支 `feat/v27-quality` 不在触发分支列表里**，直接 push 该分支不会跑 CI |
| gate job | 先做触发优先级仲裁 + `scripts/inspect-sdk.py` 判定 SDK 状态（`full`/`device`/`none`/`invalid`） |
| build job | `macos-15-intel`，Debug 编译 + 模拟器单测，产物含 `build-debug.log` / `test.log` / `.xcresult` |
| archive job | 无签名 `xcarchive`（不能直接装机） |

### 1.3 iOS 侧代码就绪度自查（静态）

| 检查项 | 结果 |
| --- | --- |
| `ChatIOS/SDK/OfficialModels.swift` | 已存在（未提交） |
| `ChatIOS/Features/Official/OfficialStore.swift`、`OfficialViews.swift` | 已存在（未提交） |
| backend 协议三实现（`AIMBackend` / `AIMSDKBackend` / `AIMUnavailableBackend`） | 均已改，官方账号方法在「未接入 SDK」时走 unavailable 分支而非静态假数据 |
| `DiscoveryView` / `PreferencesViews` 入口 | 已改 |
| Swift 语法/类型检查 | **无法执行**：本机无 `swiftc`，云主机（vm）也没有 Swift 工具链。`scripts/local-check.sh` 的 3/4 步依赖 `swiftc`，只能等 macOS runner |

因此 iOS 侧「能做什么」已经做完：代码在位、CI 路径已澄清、SDK 缺口已定位到具体提交。剩下的必须由 macOS 执行。

---

## 2. 为什么本机无法完成 iOS 构建（技术原因）

1. `bindings/` 是 cgo 产物，iOS 需要 `CGO_ENABLED=1` + Apple SDK + `xcrun -sdk iphoneos clang`，Windows 上不存在 Apple 工具链。
2. `AIMCore.xcframework` 是 `go -buildmode=c-archive` 的静态库再 `xcodebuild -create-xcframework` 打包，后者是 Apple 专属工具。
3. 客户端 App 编译、模拟器单测、`xcarchive` 都依赖 Xcode 与 iOS 模拟器运行时。

这三项都无法用「交叉编译」「容器」或「mock」替代；声称在 Windows 上构建成功即为伪造。

---

## 3. 授权请求（请确认后我再执行）

> 原则：**只授权必要分支的 CI，不做全仓库 push 授权**（与你的建议一致）。

### 方案 A（推荐，最小面）

| 步骤 | 仓库 | 分支 | 提交范围 | 触发方式 |
| --- | --- | --- | --- | --- |
| 1 | `aim-core-sdk` | 新建 `feat/official-account`（基于 `feat/ephemeral-lifecycle@5c884c8`） | 仅 9 个官方账号文件：`pkg/api/official.go`、`client/im_official.go(+test)`、`aim_sdk/official.go(+test)`、`bindings/unified/official.go`、`third_party/aim-protocol/official/`，以及 `aim_sdk/zz_invoke_registry.go`、`bindings/unified/core.go` 的注册改动 | push 后 `workflow_dispatch` 选该分支跑 `build.yml` |
| 2 | `chat-ios` | 沿用 `feat/v27-quality` | 仅 7 个官方账号相关文件 + `sdk/AIMCore.xcframework`、`sdk/build-info.json`、`sdk/SHA256SUMS`（换入步骤 1 的产物） | push 后 `workflow_dispatch` 选该分支跑 `ios-build.yml` |

说明：`workflow_dispatch` 允许指定 ref，因此无需把代码合进 `develop`，也不必给 `main` 任何权限。

### 方案 B（更快拿到结果，但落到共用分支）

直接把 SDK 提交推到 `develop`、客户端提交推到 `develop`，由 push 自动触发。省掉手动 dispatch，但会在共用分支留下提交。

### 我需要你回复的最小信息

1. 选 A 还是 B；
2. 是否允许我在上述两个仓库的**指定分支**执行 `git add <上述文件清单> && git commit && git push`（我会逐文件列名 add，绝不 `git add -A`）；
3. SDK 产物出来后，是否允许我把新 `AIMCore.xcframework` 换入 `chat-ios/sdk/` 并重算 `SHA256SUMS`（这一步会改动 `sdk/` 下的二进制文件）。

在你确认之前，我不会执行任何 push。

---

## 4. 授权后我会做的验证（对照你的验收清单）

| 项 | 验证方式 | 通过判据 |
| --- | --- | --- |
| Go 内核 iOS 构建 | `ci` 的 `ios` job 日志 | `build iOS xcframework + dist package` 步骤成功，且 `verify-apple-staticlib.py` 输出 device=arm64、sim=arm64,x86_64 |
| XCFramework 重建真实性 | 对新 `.a` 做 `strings` 检索 `/official/accounts` | 命中 ≥1（作为「不是复制旧产物」的独立证据） |
| Swift 工程接入 | `build` job 的 `xcodegen generate --spec project-sdk.yml` + `xcodebuild build` | `BUILD SUCCEEDED` |
| 19 个方法实际可用 | 客户端单测（需新增 `OfficialAccountTests`，走 `AIMSDKBackend`） | `TEST SUCCEEDED`，且用例覆盖分页/错误码/关注/详情/动态 |
| 页面不只是静态 UI | 模拟器起 App → 进入官方账号页 → 观察加载/空态/错误态 | 有网络请求日志 + 三态截图 |
| 多端状态同步 | Android/Web 关注 → iOS 刷新详情 `followed=true` | 三端一致 |

其中「页面实机/模拟器验证」需要登录态，我会复用现有测试账号；若拿不到登录态，会如实记为 `BLOCKED` 而不是写「已通过」。

---

## 5. 当前 iOS 判定

`BLOCKED`（环境 + 授权）。不存在「已编码未验证」以外的虚报：代码在位、缺口已定位、CI 路径已澄清、验证方案已列。

补充事实（避免误判）：`chat-ios/sdk/AIMCore.xcframework` 当前**不含**官方账号符号，即使现在强行编译 iOS 工程，官方账号功能也会走 unavailable 分支——这一点必须靠 SDK CI 重出产物解决，不能靠改客户端绕过。