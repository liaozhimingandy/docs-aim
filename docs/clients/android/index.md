---
title: "Android 客户端集成"
description: "Android 工程基线、AAR 接入、Logto 登录、模块结构与构建验证状态"
status: PARTIAL
source:
  repository: chat
  path: "app/build.gradle.kts、build.gradle.kts、core/aim-sdk/libs/"
  commit: 6827e24fee531ea2f6c24123ef88cf77fbe26992
lastVerified: 2026-12-29
---

# Android 客户端集成

> 采集日期：2026-12-29。仓库 `chat`，分支 `fix/audit-video-http-client`，Commit `6827e24fee531ea2f6c24123ef88cf77fbe26992`，最近 Tag `v27.0.1-beta`，工作区干净（dirty=0）。本轮只做只读核对，未执行 Gradle/真机/AVD 验证。

## 1. 应用基线

| 项 | 值 |
| --- | --- |
| 应用名 | `AIM` |
| `versionName` | `27.1.0-beta`（root `aimVersionName`） |
| `versionCode` | `3` |
| `compileSdk` / `minSdk` / `targetSdk` | 36 / 24 / 34 |
| JVM | 17（Kotlin `jvmTarget=JVM_17`） |
| 架构 | Kotlin + Jetpack Compose，多 feature 模块 |
| 模块数 | 约 22 个 Gradle 模块（本轮未逐个清单化） |

## 2. SDK 接入

- 依赖方式：本地 AAR `core/aim-sdk/libs/aim-sdk-release.aar`（26,376,544 bytes，SHA-256 `ade84bd23a41be7732643115fdaed4958314b23d5313c6276b7ac17ed84b00c2`）。
- **不直接导入 SDK Core 源码**；禁止本地打包 SDK Core AAR 做集成，应使用 CI 远程产物。
- 当前风险：AAR 来源 Commit 未记录；`aim-sdk-release.SHA256SUMS` 中仍是旧哈希，与实测不一致。

## 3. 登录与认证

代码入口：`AimAuthApi.kt`（AAR 绑定层）。当前代码存在 Logto exchange、AIM token 刷新与登录态恢复路径；登录失败应回退 Logto 授权，不得在客户端拼装旧密码登录。是否与最新 SDK 产物一致、是否完成真机验证：**NOT_VERIFIED（本轮未构建/运行）**。

## 4. 安全域名

| 用途 | 地址 |
| --- | --- |
| API | `https://api.aim.alsoapp.com` |
| WebSocket | `wss://ws.aim.alsoapp.com`（端口 10001 固定保留给 AIM，Nginx 443 终止 TLS） |
| 文件 | `https://file.aim.alsoapp.com` |
| RTC 信令 | `wss://rtc.aim.alsoapp.com`（媒体另走 UDP/TCP，见 RTC 文档） |

测试阶段域名解析到局域网地址属预期；自签 CA 需内置信任，不得关闭 TLS 校验。

## 5. 构建

```powershell
cd D:\temp\im\chat
./gradlew :app:assembleDebug
./gradlew :app:assembleRelease
```

CI：`.github/workflows/android-build.yml`，push `main/develop`、tag `v*`、`workflow_dispatch`。本分支 `fix/audit-video-http-client` 不在触发列表，需人工 `workflow_dispatch` 或合并后再构建。

## 6. 能力状态与文档

功能状态按“代码入口 / 流程 / 单测 / 集成 / 真机 / 生产”分层见 [设计系统与交互](./design-system) 与 [跨平台功能矩阵](/clients/compatibility-matrix)。历史自动同步资料在 `clients/android/reference/`，仅供追溯，不代表当前代码。

## 7. 相关文档

[设计系统与交互](./design-system) · [SDK 构建](/sdk/build) · [跨平台功能矩阵](/clients/compatibility-matrix) · [版本矩阵](/release/)
