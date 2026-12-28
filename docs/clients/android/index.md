---
title: "Android 集成与开发指南"
description: "职责：core:aim-sdk 是唯一 SDK 入口；core:storage 本地数据；core:rtc 封装 LiveKit；feature:browser 承载 WebView 场景（也是 TODO/FIXME 集中区，25 处）。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "clients/android/ANDROID_GUIDE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（模块、SDK 版本、构建命令来自 `settings.gradle.kts`、`build.gradle.kts`）
> 适用范围：Android 开发、构建、发布
> 最后更新时间：2026-12-28

## 1. 工程基线

| 项 | 值 |
| --- | --- |
| 路径 | `D:\temp\im\chat`（仓库 `chat`，rootProject `aim-android`） |
| 语言/UI | Kotlin 2.2.10、Jetpack Compose、Material 3 |
| compileSdk / minSdk / targetSdk | 36 / 24 / 34 |
| Java | source/target 17，`jvmTarget = JVM_17` |
| 构建 | Gradle Wrapper（`gradlew.bat`），插件仓库 google/mavenCentral/jitpack |
| SDK 集成 | **AAR**（`core:aim-sdk` 模块封装），不依赖 SDK Core 源码 |

> 注意：仓库**没有** `gradle/libs.versions.toml`（不用 version catalog），版本在各 `build.gradle.kts` 内声明。

## 2. 模块结构

```
:app
:core:common  :core:model  :core:design  :core:storage  :core:navigation
:core:aim-sdk  :core:rtc  :core:notification
:feature:auth  :feature:conversations  :feature:chat  :feature:browser
（共 22 个 build.gradle.kts）
```

职责：`core:aim-sdk` 是唯一 SDK 入口；`core:storage` 本地数据；`core:rtc` 封装 LiveKit；`feature:browser` 承载 WebView 场景（也是 TODO/FIXME 集中区，25 处）。

## 3. 环境要求

| 项 | 要求 |
| --- | --- |
| JDK | **17**（Hilt/KSP 需 class file 61；JDK 11 会失败） |
| Android SDK | compileSdk 36 平台 + Build-Tools |
| 内存 | Gradle 建议 ≥ 4 GB 堆 |
| 网络 | 首次构建需访问 google/mavenCentral/jitpack |

### 3.1 JDK 17 配置（本机当前阻塞点）

现状：`JAVA_HOME=D:\Program\jdk-11.0.0.1` 且该目录不存在，仅有 JDK 11.0.31 / 1.8 → **零编译证据**。

```powershell
# 安装/解压 JDK 17 后
$env:JAVA_HOME="D:\Program\jdk-17"
$env:PATH="$env:JAVA_HOME\bin;"+$env:PATH
java -version   # 必须显示 17.x
```

## 4. 构建与测试

```powershell
cd D:\temp\im\chat
.\gradlew.bat --version
.\gradlew.bat :app:assembleDebug
.\gradlew.bat testDebugUnitTest
.\gradlew.bat :app:assembleRelease      # 需签名配置
```

产物：`app/build/outputs/apk/debug/app-debug.apk`、`apk/release/`、`bundle/release/`（AAB）。

清理：`.\gradlew.bat clean`，必要时删 `.gradle` 与 `build` 目录。

## 5. SDK 接入

1. 从 SDK CI release 下载 AAR（见 [../../sdk/SDK_BUILD_ARTIFACTS.md](../../sdk/build)）。
2. 放入 `core/aim-sdk/libs/`（或项目约定目录），在 `core/aim-sdk/build.gradle.kts` 中 `implementation(files(...))`。
3. 换 AAR 后必须 Clean + Rebuild，并在真机/AVD 验证登录、收发、RTC、官方账号。
4. 禁止直接 `include` SDK Core 的 Go/binding 源码。

## 6. 权限（实际使用面）

| 权限 | 用途 |
| --- | --- |
| INTERNET / ACCESS_NETWORK_STATE | 网络与在线态 |
| CAMERA / RECORD_AUDIO | 拍照、录像、音视频通话 |
| READ_MEDIA_IMAGES / READ_MEDIA_VIDEO | 选图选视频、保存媒体 |
| POST_NOTIFICATIONS | 消息通知（Android 13+） |
| VIBRATE | 来电/消息提醒 |

> 权限声明必须与功能实际使用一致；新增权限需同步本表。

## 7. 关键实现约束

| 约束 | 说明 |
| --- | --- |
| 网络访问 | 全仓 `aim-sdk` 之外无 `OkHttpClient(` / `HttpURLConnection(` 命中，网络必须经 SDK |
| 假数据 | 全仓无 `class Fake` / `object Fake` / `FakeRepository`，禁止以 Mock 充当实现 |
| 视觉基准 | Android 是 UI 基准（浅灰 #E9EBEE、白 #FFFFFF、品牌蓝 #027AFF）；iOS/Web 逐点移植 |
| 气泡 | 本人蓝底白字靠右，对方白底深色字靠左，头像在气泡外；尖角样式按 iMessage 规则 |
| 未读角标 | 头像右上角；静音会话只显示红点 |
| 媒体缓存 | 首次查看落本地磁盘缓存，长按可保存到系统相册 |
| 表情 | 气泡无背景色，保持动图，离线可用 |

## 8. CI

`.github/workflows/android-build.yml`：`push main/develop` + tag `v*` + `workflow_dispatch`；并发组按 ref 取消旧任务；同一 push 触发的多 ref 事件按 **v* > main > develop** 优先级只跑一个。

## 9. 发布

- 签名：使用本地/CI 密钥库，口令走 Secrets，不入库。
- 产物：APK（内测）+ AAB（商店）。
- 版本号：`versionCode` 递增，`versionName` 与发布标签一致。

## 10. 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `Unsupported class file major version 61` | 用 JDK 11 构建 | 切 JDK 17 |
| `JAVA_HOME` 指向不存在目录 | 环境变量残留 | 重设并重开终端 |
| SDK 符号找不到 | AAR 未更新 | 换 AAR + Rebuild |
| 构建 OOM | 堆不足 | 提高 `org.gradle.jvmargs` |

## 11. 相关文档

[../../sdk/SDK_BUILD_ARTIFACTS.md](../../sdk/build) · [../../development/DEVELOPMENT_AND_BUILD.md](../../development/build) · [../../business/BUSINESS_FLOWS.md](/architecture/business-flows)