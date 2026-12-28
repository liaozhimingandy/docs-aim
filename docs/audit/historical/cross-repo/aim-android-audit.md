---
title: "AIM_ANDROID_AUDIT"
description: "仓库：D:\\temp\\im\\chat 基线：main@37a150f → 本轮分支 fix/audit-video-http-client@d873a4e"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_ANDROID_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\chat`　基线：`main@37a150f` → 本轮分支 `fix/audit-video-http-client@d873a4e`

## 1. 发现

### AND-01（P3，已修复）视频播放每次新建 OkHttpClient

* 位置：`feature/chat/src/main/java/com/aim/feature/chat/MessageRenderers.kt:678`（修复前 `buildVideoPlayer`）
* 问题：每次打开视频都 `OkHttpClient.Builder()...build()`，连接池/线程池/DNS 缓存全部不可复用；且**没有任何超时设置**
* 影响：连续看多个视频时持续新建线程与连接；弱网下失败只能依赖 ExoPlayer 默认行为
* 修复：抽出 `VideoHttpClientFactory` 进程级单例，补 `connectTimeout(15s)` / `readTimeout(30s)` / `retryOnConnectionFailure`，
  TLS 仍然使用 `AimTls.material()`（系统 CA + 内置根证书），**没有降低任何校验强度**
* 验证：`:feature:chat:compileDebugKotlin --offline` **编译通过**

## 2. 已检查（未发现问题）

| 检查项 | 方法 | 结果 |
|---|---|---|
| 是否有 `GlobalScope` 滥用 | grep | 未在 main 源集中发现 `GlobalScope`；`runBlocking` 只出现在 `src/test` |
| 是否绕过 SDK 直连服务端 | grep OkHttp/HttpURLConnection | 网络访问集中在 `core/aim-sdk`（`AimHttpApi`/`MediaRepository`/`StickerRepository`）+ `feature/chat` 的视频播放器（已修），**未发现 feature 层自建业务 API 客户端** |
| TLS 注入 | `AimHttpApi` | `https://` 时加载 `AimTls`（system + bundled root CA），`http://` 不加载；保留 OkHttp 默认域名校验 |

## 3. 未验证

* 没有跑 `assembleDebug` 全量打包（只编译了 chat 模块），因此**没有新的 APK 产物**。
* 没有在 AVD/真机上回归，因此「键盘弹出跳动 / 长按语音误触 / 列表滚动位置 / 图片闪烁」这类体验问题**未验证**。
* 未核对 AAR 的 SHA256 与 SDK 最新产物是否一致（`core/aim-sdk/libs/aim-sdk-release.aar` 只是历史替换）。

## 4. 结论

Android 属于**目标性抽查 + 1 个已修复的性能问题**，不是全量审计。
