---
title: "iOS 客户端集成"
description: "iOS 仓库状态、XcodeGen 工程、XCFramework、官方账号工作区修改与未验证说明"
status: PARTIAL
source:
  repository: chat-ios
  path: "project.yml、ChatIOS/、sdk/AIMCore.xcframework"
  commit: b1d6d68e4a57620615a2d345e18c027a56e7aa05
lastVerified: 2026-12-29
---

# iOS 客户端集成

> 采集日期：2026-12-29。仓库 `chat-ios`，分支 `feat/v27-quality`，Commit `b1d6d68e4a57620615a2d345e18c027a56e7aa05`，无 Tag；**工作区 dirty=10**（修改 `MessageRow.swift`、`DiscoveryView.swift`、`PreferencesViews.swift`、`AIMBackend.swift`、`AIMSDKBackend.swift`、`AIMUnavailableBackend.swift`、`README.md`；未跟踪 `StaticMapPreview.swift`、`Features/Official/`、`OfficialModels.swift`）。未提交内容不代表已发布能力。本轮未执行 Xcode 构建。

## 1. 工程基线

| 项 | 值 |
| --- | --- |
| 工程生成 | **XcodeGen `project.yml`**（非“没有工程文件”） |
| 项目名 | `ChatIOS` |
| Deployment Target | `iOS 16.0` |
| 版本 | `MARKETING_VERSION=27.1.0`、`CURRENT_PROJECT_VERSION=2` |
| UI | SwiftUI |
| SDK 产物 | `sdk/AIMCore.xcframework`（`ios-arm64` + `ios-arm64_x86_64-simulator`） |
| 产物哈希 | device `libaim_sdk.a` 28,654,520 bytes，SHA-256 `e9b37af98209bea1f73dbae88acfaa4a897c96a21c5fb66d3d1240ad442871e7`；simulator 55,529,144 bytes |
| 产物来源 | **NOT_VERIFIED**：无构建记录关联到当前 SDK Core Commit `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` |

> 旧文档写“未发现工程文件 / 旧 Commit 8065090 / XCFramework 6333ea / 官方账号 BLOCKED”均已过期；当前以本节为准，但未提交的官方账号代码不能当作已发布。

## 2. SDK 接入

- 通过 XCFramework 链接，不直接导入 SDK Core 源码。
- `ChatIOS/SDK/` 存在 backend 抽象（`AIMBackend` / `AIMSDKBackend` / `AIMUnavailableBackend`），其中多项为未提交修改。
- 初始化与登录由 `AIMSDKBackend` 承担；具体可用性取决于 AAR/XCFramework 与代码是否匹配，本轮未 Xcode 编译验证。

## 3. 安全域名

API `https://api.aim.alsoapp.com`、WS `wss://ws.aim.alsoapp.com`、文件 `https://file.aim.alsoapp.com`、RTC 信令 `wss://rtc.aim.alsoapp.com`。自签 CA 内置信任 + ATS 配置；不得关闭证书校验。

## 4. 能力现状（含未提交修改）

| 能力 | 代码状态 | 发布状态 |
| --- | --- | --- |
| 登录/消息/好友/群组/RTC/表情 | 已有工程与 SDK backend 入口 | PARTIAL（未 Xcode 构建） |
| 官方账号 | `ChatIOS/Features/Official/`、`OfficialStore.swift`、`OfficialViews.swift`；**目录/模型为未提交** | 仅工作区代码，NOT_VERIFIED，不得算已发布 |
| 位置预览 | `ChatIOS/Features/Chat/StaticMapPreview.swift` 未跟踪 | 仅工作区代码，NOT_VERIFIED |
| 长按菜单/视觉 | `MessageRow.swift`、`PreferencesViews.swift` 等有未提交修改 | 未提交，不代表已发布 |

详见 [与 Android 的功能对齐](./parity) 与 [跨平台功能矩阵](/clients/compatibility-matrix)。

## 5. 构建与 CI

```bash
cd chat-ios
xcodegen generate
xcodebuild -project ChatIOS.xcodeproj -scheme ChatIOS -destination 'generic/platform=iOS' archive
```

CI（`.github/workflows/ios-build.yml`）在仓库配置中存在，触发 `main/master/develop` + tag `v*` + PR + `workflow_dispatch`；本分支 `feat/v27-quality` 不在自动触发列表。**本轮没有 Xcode 或 CI 成功证据，不宣称 iOS 已完成构建验证。**

## 6. 相关文档

[功能对齐](./parity) · [SDK 构建](/sdk/build) · [跨平台功能矩阵](/clients/compatibility-matrix)
