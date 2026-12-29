---
title: "服务端原始文档（自动同步）"
description: "aim-server 仓库 README 与 docs/** 的原样同步结果，由 sync-sources 生成，请勿手工修改"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "README.md、docs/**"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

> **历史同步快照**：本目录由 `scripts/sync-sources.mjs` 自动同步，可能滞后于源仓库当前代码；历史域名/术语仅作追溯，当前规范以同域人工文档为准。

# 服务端原始文档（自动同步）

本目录内容由 `scripts/sync-sources.mjs` 从 `aim-server` 仓库同步而来，与源仓库逐字一致。

- 同步范围：`README.md`、`docs/**/*.md`、必要的图片与 API 规范文件。
- 本页（`index.md`）是手工文件，同步时会跳过，不会被覆盖。
- 修订结论请写到 `docs/server/*.md`（人工区），不要直接改这里。

## 目录内容

| 文件 | 内容 |
| --- | --- |
| `ARCHITECTURE.md` | 服务端架构原始说明 |
| `API_REFERENCE.md` | REST 接口原始参考 |
| `CONFIGURATION.md` | 配置项说明 |
| `DEPLOYMENT.md` / `DEPLOYMENT_GUIDE.md` | 部署说明 |
| `MESSAGE_FLOW.md` | 消息链路原始文档 |
| `OBJECT_STORAGE.md` | 对象存储集成 |
| `OPERATIONS_GUIDE.md` | 运维手册 |
| `SERVICE_CATALOG.md` | 服务目录 |
| `TESTING.md` | 测试说明 |
| `INTEGRATION_GUIDE.md` / `protocol/SDK_SERVER_COMPATIBILITY.md` | 集成与兼容性 |
| `rtc/**`、`services/AIM_RTC_SERVICE.md` | RTC 服务说明 |
| `contrib/**` | 上游风格的分项说明（编码规范、日志、发布等） |

同步后的版本与 Commit 记录在仓库的 `sources/SOURCE_VERSIONS.md`。

<!-- AUTO:LIST:START -->
## 同步文件清单（自动生成）

共 1 个文件，按路径排序。本区由 `scripts/generate-doc-index.mjs` 维护。

| 文件 | 标题 |
| --- | --- |
| server/reference/README.md | AIM Server |
<!-- AUTO:LIST:END -->
