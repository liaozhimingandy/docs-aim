---
title: "iOS 集成与开发指南"
description: "仓库内**未发现** .xcodeproj / .xcworkspace / Package.swift / Podfile（本轮审计范围内）→ 无法确认工程结构是否入库。 - 因此\"本机打开工程构建\"这一路径为 **NOT_VERIFIED**，可执行的构建路径只有 CI。 -"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "clients/ios/IOS_GUIDE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：PARTIAL（源码与 CI 配置为 IMPLEMENTED；工程文件与本机构建为 NOT_VERIFIED/BLOCKED）
> 适用范围：iOS 开发、构建、发布
> 最后更新时间：2026-12-28

## 1. 工程基线

| 项 | 值 |
| --- | --- |
| 路径 | `D:\temp\im\chat-ios`（分支 `feat/v27-quality` @ `8065090`） |
| 语言/UI | Swift + SwiftUI |
| SDK 集成 | `sdk/AIMCore.xcframework`（Embed & Sign） |
| 构建环境 | **必须 macOS + Xcode**；Windows 本地无法编译 |
| CI | `.github/workflows/ios-build.yml`（`macos-latest`） |

### 1.1 已知工程现状（重要）

- 仓库内**未发现** `.xcodeproj` / `.xcworkspace` / `Package.swift` / `Podfile`（本轮审计范围内）→ 无法确认工程结构是否入库。
- 因此"本机打开工程构建"这一路径为 **NOT_VERIFIED**，可执行的构建路径只有 CI。
- 现有 `docs/` 有 `bundle-id.md`、`icons.md`、`migration-matrix.md`、`sdk-gaps.md` 等既有说明，可参考但不作为本文件的真源。

## 2. 版本要求

| 项 | 要求 |
| --- | --- |
| Xcode | 能编译 iOS 15+ SwiftUI 工程的版本（CI 使用 `macos-latest` 默认 Xcode） |
| Swift | 与 Xcode 内置版本一致 |
| 部署目标 | 未在仓库中确证（`IPHONEOS_DEPLOYMENT_TARGET` 在审计中未命中）→ 需在有工程文件的环境补齐 |
| 网络 | 首次解析 SPM 依赖需要访问外网 |

## 3. XCFramework 集成

```bash
# 1) 下载
curl -L -o aim-sdk-ios-xcframework.zip \
  https://github.com/liaozhimingandy/aim-sdk-core/releases/download/sdk-latest/aim-sdk-ios-xcframework.zip
# 2) 解压并替换
unzip -o aim-sdk-ios-xcframework.zip -d ChatIOS/sdk/
# 3) 校验新 ABI 是否进入产物
grep -c "official" ChatIOS/sdk/AIMCore.xcframework/**/AIMCore
```

当前状态：`chat-ios/sdk/AIMCore.xcframework` 为 `6333ea`（2026-12-26，run 51922820707），对 `/official/accounts` **0 命中** → 官方账号 SwiftUI 页面无法编译验证（BLOCKED，需先手动触发 `workflow_dispatch`）。

## 4. 代码结构（已核对文件）

| 路径 | 说明 |
| --- | --- |
| `ChatIOS/SDK/` | SDK 封装（`AIMBackend.swift`、`OfficialModels.swift` 等） |
| `ChatIOS/Features/Chat/` | 聊天 UI（`StickerViews.swift` 等） |
| `ChatIOS/Features/Calls/` | 通话（`LiveKitSurface.swift`，LiveKit Native） |
| `ChatIOS/Features/Official/` | 官方账号（`OfficialStore.swift`、`OfficialViews.swift`，**未提交/未编译**） |
| `ChatIOS/Components/` | 通用组件（`UIComponents.swift`） |

线程约定：`OfficialStore` 为 `@MainActor final class ... : ObservableObject`；SDK 回调必须 hop 到主线程再更新 `@Published`。

## 5. 构建与 CI

| 项 | 值 |
| --- | --- |
| Workflow | `.github/workflows/ios-build.yml`（name: iOS Build） |
| 触发 | `push main/master/develop`、tag `v*`、PR、`workflow_dispatch`（含 `force_sdk_free` 输入） |
| 当前分支 | `feat/v27-quality` **直接 push 不触发** |
| 产物 | 由 workflow 定义归档（见 workflow 文件；本轮未执行，不得声称构建成功） |

触发方式（二选一）：

1. GitHub UI → Actions → iOS Build → Run workflow（选分支）。
2. 合并到 `develop`/`main` 后由 push 触发。

## 6. 网络与 TLS

- 全部请求走 `https://api.aim.alsoapp.com`、`wss://ws.aim.alsoapp.com`、`https://file.aim.alsoapp.com`、`wss://rtc.aim.alsoapp.com`。
- 使用**自签 CA**：App 内需内置根证书（`chat/ca`），并在 ATS 中放行该 CA；不得改回公网证书绕过。
- 证书轮换时需同步更新 App 内置 CA 并重新发版。

## 7. 权限与能力

| 能力 | 需要 |
| --- | --- |
| 拍照/录像 | `NSCameraUsageDescription`、`NSMicrophoneUsageDescription` |
| 相册选择/保存 | `NSPhotoLibraryUsageDescription`、`NSPhotoLibraryAddUsageDescription` |
| 通话 | 麦克风 + 摄像头 + 后台音频（`UIBackgroundModes: audio`） |
| 推送 | APNs 证书/Key + `UNUserNotificationCenter` |

## 8. 发布

1. CI 归档 `.ipa`（或 Xcode Archive）。
2. TestFlight 内测 → App Store 提审。
3. Bundle ID 与证书管理见仓库 `docs/bundle-id.md`。
4. 版本号与 tag 保持一致，`v*` 触发构建。

## 9. 未验证项

| 项 | 状态 | 原因 |
| --- | --- | --- |
| 本机（Windows）编译 | BLOCKED | 需 macOS/Xcode |
| Xcode 工程可打开性 | NOT_VERIFIED | 仓库内未发现工程文件 |
| 官方账号页面编译 | BLOCKED | XCFramework 缺 official ABI |
| APNs 端到端推送 | NOT_VERIFIED | 未做真机验证 |

## 10. 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `Undefined symbol: official...` | XCFramework 过旧 | 换新产物 |
| 网络请求 SSL 失败 | 未内置自签 CA / ATS 未放行 | 补 CA 与 ATS 例外 |
| push 后 CI 没跑 | 分支不在触发列表 | 用 `workflow_dispatch` |
| 真机通话无声音 | 后台音频模式/权限缺失 | 检查 `UIBackgroundModes` 与权限 |

## 11. 相关文档

[../../sdk/SDK_BUILD_ARTIFACTS.md](../../sdk/build) · [../../architecture/RTC_ARCHITECTURE.md](../../architecture/rtc-architecture) · [../../deployment/PORTS_DOMAINS_TLS.md](../../deployment/domains)