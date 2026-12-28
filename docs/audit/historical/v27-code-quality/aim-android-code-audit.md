---
title: "AIM Android 代码质量审计"
description: "仓库：D:\\temp\\im\\chat ｜ 分支 fix/audit-video-http-client @ 8e2d2e6 技术栈：Kotlin、Jetpack Compose、Material 3、Hilt、SDK Core AAR（Go 内核）"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_ANDROID_CODE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\chat` ｜ 分支 `fix/audit-video-http-client` @ `8e2d2e6`
技术栈：Kotlin、Jetpack Compose、Material 3、Hilt、SDK Core AAR（Go 内核）

---

## 1. 检查结果

| 项 | 结果 |
| --- | --- |
| Gradle 单元测试 `:core:aim-sdk:testDebugUnitTest` | ❌ **阻塞（E4）** |
| Android Lint / Detekt | ❌ 未执行（同一阻塞） |
| APK / AAR 构建 | ❌ 本轮未执行（同一阻塞） |
| 静态走查（模块/重复实现/网络栈/TODO） | ✅ 已做，见下 |

### 阻塞根因（实测）

```
JAVA_HOME = D:\Program\jdk-11.0.0.1     # 该目录下 bin\java.exe 不存在
可用 JDK  = 11.0.31 / 1.8               # 均不满足
gradlew   → java.lang.UnsupportedClassVersionError:
            dagger/hilt/android/plugin/HiltGradlePlugin
            (class file version 61.0, 需 Java 17)
```

即：**本机没有 JDK 17**，AGP + Hilt 插件要求 Java 17，Gradle 在配置阶段就失败，任何 `test`/`assemble` 都跑不起来。这不是代码问题，是构建环境问题，但按验收标准必须记为阻塞而不是通过。

---

## 2. 结构结论（走查）

- **模块划分**：22 个 `build.gradle.kts`，按 `core:*`（common/model/design/storage/navigation/aim-sdk/rtc/notification）+ `feature:*`（auth/conversations/chat/browser/…）+ `app` 分层，边界清楚。
- **没有重复实现 SDK Core**：
  - 全仓检索 `OkHttpClient(` / `HttpURLConnection(` 在 `aim-sdk` 之外**无命中** —— IM 网络栈确实只在 SDK 层。
  - 业务模块统一走 `core:aim-sdk` 的 `OfficialAccountRepository` 这类封装，没有第二套 IM 核心逻辑。
- **没有 Fake 实现冒充业务**：`class Fake|object Fake|FakeRepository` 全仓 0 命中。
- **WebView 相关（`feature:browser`）有 9 处 TODO/WebView 调用**，集中在 `BrowserWebViewClient`、`BrowserConfig`、`BrowserPermissionInterceptor`。这是已知的浏览器内核特性域，属功能未完成标记，不是死代码。

---

## 3. 风险点（未修复，需在可构建环境复核）

| 编号 | 风险 | 依据 | 级别 | 建议 |
| --- | --- | --- | --- | --- |
| A1 | 官方账号广播结果解析依赖字段名约定（`postID`/`broadcastID`/`delivered`） | `core/aim-sdk/.../OfficialAccountRepository.kt` L120-L136 | P2 | 已与 SDK 分发层逐字段核对一致；建议后续加一条「ABI 字段名」契约测试，避免 SDK 侧改名后客户端静默取到空串 |
| A2 | `optString("postID")` 这类调用在字段缺失时返回 `""`，不会抛错 | 同上 | P2 | 应在空串时显式失败（当前 `broadcast()` 会用空 `broadcastID` 继续调 preview/start，服务端只会返回参数错误，用户看到的是「广播失败」而非「字段缺失」） |
| A3 | `feature:browser` 存在 9 处 WebView/TODO 标记 | Grep 结果 | P3 | 属功能域，非质量缺陷，保持记录 |
| A4 | 本机无法验证 Compose 稳定性 / 重组 | E4 | P1（验证缺口） | 需 JDK 17 环境 |

> A2 是**真实可复现的健壮性缺陷**（错误被降级为「参数错误」），但修复要改客户端错误处理路径并需要编译验证；本机 JDK 阻塞下改了也无法证明有效，因此本轮**只记录不改**，避免出现「未验证的改动」。

---

## 4. 依赖与产物

- 依赖清单不在 `gradle/libs.versions.toml`（该路径不存在），版本集中在各模块 `build.gradle.kts` 与根构建脚本，属项目既有约定。
- 上一轮已产出 AAR `26,374,795 B`（SHA256 `ae98cf00…4762`）与 APK `182,669,289 B`（SHA256 `03e3edfa…e737`）；**本轮未重建**，因此这些产物不代表本轮源码状态。

---

## 5. 结论

Android 端**结构性质量良好**（无重复 IM 实现、无 Fake、模块边界清晰），但因缺少 JDK 17，本轮**无法执行任何编译/测试类检查**。按验收口径标记为 **PARTIAL / 环境阻塞**，不能算「检查通过」。