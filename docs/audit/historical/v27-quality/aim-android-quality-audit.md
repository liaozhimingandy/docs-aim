---
title: "AIM Android 客户端质量审计报告（v27.1.0-beta）"
description: "仓库：D:\\temp\\im\\chat - 分支 / HEAD：fix/audit-video-http-client / d873a4e - 未提交修改（**用户既有，已保护未动**）：M core/aim-sdk/libs/aim-sdk-release.aar - 技术栈：K"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_ANDROID_QUALITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 仓库：`D:\temp\im\chat`
- 分支 / HEAD：`fix/audit-video-http-client` / `d873a4e`
- 未提交修改（**用户既有，已保护未动**）：`M core/aim-sdk/libs/aim-sdk-release.aar`
- 技术栈：Kotlin、Jetpack Compose、Material 3、AIM SDK Core AAR、Native RTC
- 构建环境：Gradle 9.9.4、JDK 17（Android Studio JBR）、ANDROID_HOME=`D:\Program Files\Android\Android SDK`
- 审计日期：2026-12-27

## 1. 基线

| 项目 | 结果 |
| --- | --- |
| 模块 | `app`、`ca`、`core`、`feature`、`docs`、`reports` |
| Kotlin 文件 | 207（排除 build 目录） |
| `app/src/main` Kotlin | 4 文件 / 1605 行（页面主要在 `feature` 模块） |
| 主 Tab | 消息、通讯录、发现、我的（**保持不动**） |

## 2. 执行结果

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| Debug 构建 | `gradle :app:assembleDebug` | PASS（`app-debug.apk` = 133,958,331 B，2026-12-27 00:45） |
| Android Lint | `gradle :app:lintDebug` | PASS：**0 errors / 15 warnings**（BUILD SUCCESSFUL，17m03s） |
| Release 构建 | `gradle :app:assembleRelease` | PASS：BUILD SUCCESSFUL 15m23s，`app-release.apk` 109,684,633 B，`versionName=27.1.0-beta` / `versionCode=3`；含 `validateSigningRelease`（签名配置有效） |
| 危险 API 扫描 | `GlobalScope` / `TODO()` / `println(` | 0 命中 |
| `runBlocking` | 仅 2 处，均在 `androidTest`（可接受） |
| `Thread.sleep` | 3 处，均在 `androidTest`（可接受） |

日志证据：`D:\temp\im\_logs\android-lint-v27.1.log`、`app\build\reports\lint-results-debug.txt`。

## 3. Lint 15 条告警分类（全部为 Warning，无 Error）

| 类别 | 数量 | 说明 |
| --- | --- | --- |
| 启动图标/自适应图标 | 7 | `mipmap-*/ic_launcher.png`、`ic_aim_logo.xml`：建议改用自适应图标前景/背景分层 |
| 资源冗余/格式建议 | 2 | `res/raw/live.wav`、`res/raw/message.wav` |
| 明文流量配置提示 | 2 | `network_security_config.xml`（debug / main 各 1，见 P2-07 分析） |
| 其他（Compose/API 级别提示） | 4 | `ScanScreen.kt` 3 处、`app/build.gradle.kts` 1 处 |

判定：均为可维护性/资源类提示，**不涉及安全错误或功能缺陷**，本轮不做资源替换（会改动产品视觉资产）。

## 4. 已确认并已修复的问题

### P1-03 版本号跨端不一致（已修复本端）

- 位置：`build.gradle.kts` → `extra["aimVersionName"]` / `extra["aimVersionCode"]`
- 原值：`27.0.2-beta` / `2`；现值：`27.1.0-beta` / `3`
- 说明：`versionCode` 只做单调递增 +1，不改语义；Web/iOS/Server/SDK 同步（见版本一致性章节）。

## 5. 未修复但已确认的问题

### P2-06 Debug APK 体积 134 MB（未处理，登记）

- 现象：`app-debug.apk` 133,958,331 B。主要来自 debug 未裁剪、多 ABI native 库与 LiveKit/WebView 相关依赖。
- 影响：仅影响开发分发包，不影响 Release（Release 是否同样偏大需以 release 产物为准）。
- 建议：Debug 侧开 `ndk.abiFilters` 限定 `arm64-v8a`，并确认 `packaging { jniLibs { useLegacyPackaging } }` 合理。

### P2-07 网络安全配置的明文兜底（保留，记录风险）

- 位置：`app/src/main/res/xml/network_security_config.xml`、`app/src/debug/res/xml/network_security_config.xml`
- 现状：`base-config cleartextTrafficPermitted="true"`，但四个生产域名（`api/ws/file/rtc.aim.alsoapp.com`）显式 `cleartextTrafficPermitted="false"`，且信任系统 CA + 内置 AIM 根证书（`@raw/root`）。
- 风险：base 层允许明文，意味着**非白名单主机**仍可走 http（仅内嵌浏览器需要）。
- 建议：改成「默认 `false` + 仅内嵌浏览器域名 allowlist」，或把内嵌浏览器的 http 能力收敛到 WebView 层的显式开关。
- 状态：**未改**（属安全策略变更，会影响内嵌浏览器行为，需产品确认）。

### P2-11 SDK Core 集成方式核对（PASS，记录结论）

- `core/aim-sdk/libs/aim-sdk-release.aar` 为正式 AAR 集成，仓库内**不存在** SDK Core Go 源码直接编译进 App 的路径（`kt total 207` 无 Go 文件参与构建）。
- 但该 AAR 是 **27.0.0-beta** 旧产物（工作区里还有用户未提交的 AAR 改动），与 27.1.0-beta 版本号不匹配 → 见版本一致性报告。

### P3-02 Compose 重组与协程生命周期（抽查结论）

- 抽查结果：无 `GlobalScope`、无主线程阻塞调用、`runBlocking` 只在测试；`collectAsStateWithLifecycle` 已用于状态收集（`feature` 模块内）。
- 未发现"页面退出后仍接收 SDK 事件"的明确证据；SDK 事件订阅统一在 `core` 层封装，页面不直接 `subscribe`。

## 6. 未执行项（诚实标注）

| 项目 | 状态 | 原因 |
| --- | --- | --- |
| 单元测试 / Instrumentation Test | 未执行 | Instrumentation 需 AVD 或真机；本轮窗口优先保证 Debug/Release 构建 + Lint |
| 真机核心流程回归（登录/消息/通讯录/群聊/通话） | 未执行 | 需真机 + 可用测试账号；本轮不冒充通过 |
| APK 是否误含 SDK Core 源码 | PASS（静态核对） | 见 P2-11；未做 dex 级反查 |
| Detekt | 未接入 | 项目未配置，新增会引入大量历史告警；本轮不改规则体系 |

## 7. 结论

Android 端 Debug 构建、Release 构建、Lint、危险 API 扫描均通过或干净，版本号已对齐（Release 产物元数据核对：`versionName=27.1.0-beta`、`versionCode=3`）；主要遗留是**AAR 版本未跟进**与**真机回归未执行**。状态：**PARTIAL**。