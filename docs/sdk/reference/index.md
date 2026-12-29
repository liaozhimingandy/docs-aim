---
title: "SDK Core 原始文档（自动同步）"
description: "aim-sdk-core 仓库 README 与 docs/** 的原样同步结果，由 sync-sources 生成，请勿手工修改"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "README.md、docs/**"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

> **历史同步快照**：本目录由 `scripts/sync-sources.mjs` 自动同步，可能滞后于源仓库当前代码；历史域名/术语仅作追溯，当前规范以同域人工文档为准。

# SDK Core 原始文档（自动同步）

由 `scripts/sync-sources.mjs` 从 `aim-sdk-core` 同步，与源仓库逐字一致。本页是手工文件，不会被同步覆盖。

## 目录内容

| 文件 | 内容 |
| --- | --- |
| `ARCHITECTURE.md` | SDK 架构原始说明 |
| `BINDINGS.md` | gomobile 绑定层说明 |
| `BUILD.md` / `PLATFORM_SUPPORT.md` | 构建与平台支持 |
| `SDK_EVENT_LISTENER_REFERENCE.md` | 事件监听全量参考（约 100 个事件） |
| `architecture/AIM_CLIENT_IM_RTC_ARCHITECTURE.md` | IM 与 RTC 客户端架构 |
| `architecture/AIM_LOCAL_STORAGE_ARCHITECTURE.md` | 本地存储架构 |
| `platform/AIM_SDK_API_REFERENCE.md` | 方法级 API 参考 |
| `platform/AIM_ANDROID_SDK.md`、`AIM_IOS_SDK.md`、`AIM_WEB_SDK.md` | 三端接入说明 |
| `platform/AIM_PLATFORM_SUPPORT_MATRIX.md` | 平台能力矩阵 |
| `platform/AIM_QR_INVITE.md`、`AIM_SDK_RELEASE_GUIDE.md` | 二维码邀请与发版 |
| `rtc/AIM_GROUP_CALL.md`、`AIM_RTC_MEDIA_SESSION.md`、`AIM_RTC_STATE_MACHINE.md` | 群通话与状态机 |
| `reports/**` | 历史审计与验证报告 |

同步后的版本与 Commit 见仓库 `sources/SOURCE_VERSIONS.md`。

<!-- AUTO:LIST:START -->
## 同步文件清单（自动生成）

共 1 个文件，按路径排序。本区由 `scripts/generate-doc-index.mjs` 维护。

| 文件 | 标题 |
| --- | --- |
| sdk/reference/README.md | AIM Core SDK |
<!-- AUTO:LIST:END -->
