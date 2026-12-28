---
title: "SDK 构建产物与集成"
description: "CGO_ENABLED=0 只覆盖纯 Go 包；pkg/db、storage/sqlite 需 cgo，本机 MinGW 为 32 位 → **BLOCKED**。 - 本地**不能**产出 AAR/XCFramework（需 gomobile + Android NDK / X"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "sdk/SDK_BUILD_ARTIFACTS.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（workflow 与产物名取自 `.github/workflows/build.yml`；本地产物状态实测）
> 适用范围：客户端集成、发布
> 最后更新时间：2026-12-28

## 1. 产物矩阵

| 平台 | 产物 | 构建环境 | 集成方式 | 消费方 |
| --- | --- | --- | --- | --- |
| Android | `aim-sdk-android.aar` | GitHub Actions（Linux 容器 + Android SDK/NDK） | Gradle 本地 `libs/` 或 Maven 本地仓库 | `chat`（AGP + Kotlin 2.2.10） |
| iOS | `aim-sdk-ios-xcframework.zip` | GitHub Actions `macos-latest` | Xcode 内嵌 XCFramework | `chat-ios` |
| Web | wasm 内核 | 同 Android CI 产物链 | 前端静态资源 | `aim-web` |
| RTC | 无 SDK 产物 | 平台原生 LiveKit SDK | 原生集成 | Android / iOS |

> **硬约束**：客户端只能消费构建产物，**不得**把 `aim-core-sdk` 源码或 binding 源码作为移动端工程依赖。

## 2. CI 工作流

| 项 | 值 |
| --- | --- |
| 文件 | `.github/workflows/build.yml`（name: AIM SDK Platform Build） |
| 触发 | `push` → `main`/`develop`、tag `v*`；`pull_request` → `main`/`develop`；`workflow_dispatch` |
| iOS Runner | `macos-latest` |
| 产物发布 | release `sdk-latest` |
| 匿名下载 | `https://github.com/liaozhimingandy/aim-sdk-core/releases/download/sdk-latest/aim-sdk-ios-xcframework.zip`（同名 `.txt` 校验文件） |
| 权限 | `contents: write` 仅用于发布产物（Actions artifact 下载需登录，故走 release） |

## 3. 本地可执行的部分

```powershell
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
$env:GOCACHE="D:\temp\im\.cache\go-build"
$env:GOFLAGS="-p=2"
$env:CGO_ENABLED="0"
cd D:\temp\im\workspace\aim-core-sdk
go build ./...
go test ./aim_sdk/... ./client/... -count=1
```

- `CGO_ENABLED=0` 只覆盖纯 Go 包；`pkg/db`、`storage/sqlite` 需 cgo，本机 MinGW 为 32 位 → **BLOCKED**。
- 本地**不能**产出 AAR/XCFramework（需 gomobile + Android NDK / Xcode）。

## 4. 集成步骤

### Android（Gradle）

```kotlin
// app/build.gradle.kts（示例）
dependencies {
    implementation(files("libs/aim-sdk-android.aar"))
}
```

要点：`compileSdk 36`、`minSdk 24`、Java 17；AAR 变更后需 `Clean + Rebuild` 并更新 `libs/`；不得同时引入源码模块。

### iOS（Xcode）

1. 下载 zip 并解压得 `AIMCore.xcframework`。
2. 替换 `chat-ios/sdk/AIMCore.xcframework`。
3. 在 target 的 *Frameworks, Libraries, and Embedded Content* 中设为 *Embed & Sign*。
4. 命令行校验：`grep -c official AIMCore.xcframework/**/AIMCore` 应 > 0（用于确认新能力已进入产物）。

> 当前 `chat-ios` 内的 XCFramework 仍是 `6333ea`（2026-12-26，run 51922820707）产物，对 `/official/accounts` **0 命中** → 官方账号 iOS 接入无法编译验证（BLOCKED：需先触发 `workflow_dispatch`）。

## 5. 版本与校验

| 项 | 做法 |
| --- | --- |
| 版本号 | 由 SDK `pkg/version` 与 tag 决定；AAR/XCFramework 文件名不带版本时以 release 记录为准 |
| 校验 | 下载 `.txt` 校验文件比对 SHA256；不一致禁止集成 |
| 可追溯 | 记录 run id（例：iOS `51922820707`）到客户端升级说明 |
| 升级流程 | 拉新产物 → 替换 → 编译 → 冒烟（登录/收发/RTC/官方账号）→ 提交 |

```powershell
Get-FileHash .\aim-sdk-ios-xcframework.zip -Algorithm SHA256
```

## 6. 兼容性

| SDK | Server | Android | iOS |
| --- | --- | --- | --- |
| v27.1.0-beta 线 | v27.1.0-beta 线 | compileSdk 36 / Java 17 | Xcode 15+（macOS runner） |

跨线升级（如 v26 → v27）必须查 [../release/VERSIONING_AND_RELEASE.md](../release/index)。

## 7. 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| iOS 编译报找不到符号（official*） | XCFramework 过旧 | 换新产物 |
| Android 运行崩溃 NoClassDefFound | AAR 未同步更新 | Clean/Rebuild + 校验 AAR 时间戳 |
| CI 下载 404 | release `sdk-latest` 尚未产出 | 先跑一次 workflow |
| 契约快照测试失败 | 导出 API 计数变化 | 确认变更合理后 `-p7b-update-golden` 重建 |

## 8. 相关文档

[SDK_ARCHITECTURE.md](./architecture) · [SDK_API_REFERENCE.md](./api-reference) · [../development/DEVELOPMENT_AND_BUILD.md](../development/build)