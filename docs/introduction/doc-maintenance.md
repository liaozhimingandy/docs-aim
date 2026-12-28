---
title: "文档维护与来源追踪"
description: "docs-aim 的目录约定、状态词、自动同步分区、构建与发布流程，以及如何反馈文档问题"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/introduction/doc-maintenance.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 文档维护与来源追踪

## 目录约定

| 目录 | 谁维护 | 是否被自动同步覆盖 |
| --- | --- | --- |
| `docs/<章节>/*.md` | 人工 | 否（正式文档） |
| `docs/server/reference/**` | 脚本 `sync-sources.mjs` | 是（服务端原始文档） |
| `docs/sdk/reference/**` | 脚本 | 是（SDK Core 原始文档） |
| `docs/clients/*/reference/**` | 脚本 | 是（客户端仓库原始文档） |
| `docs/audit/historical/**` | 一次性归集 | 否（历史报告，冻结） |

**规则**：修订后的正式文档只写在人工分区，不直接改 `reference/` 里的同步产物——下一次同步会被覆盖。

## 状态词（必须真实）

`IMPLEMENTED` / `PARTIAL` / `PLANNED` / `BLOCKED` / `NOT_VERIFIED` / `DEPRECATED` / `REMOVED`。

- 未验证的功能不得写 IMPLEMENTED；只做了静态阅读的写 NOT_VERIFIED。
- 历史设计不要删除，改为 DEPRECATED 并写清变更原因。

## 文档头部元信息

```yaml
---
title: "AIM SDK Core 架构"
description: "一句话说明这篇文档解决什么问题"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "docs/ARCHITECTURE.md"
  commit: <真实 commit>      # 拿不到就写 UNKNOWN，不能编
lastVerified: 2026-12-28
---
```

## 自动同步

来源仓库、分支、本地路径与同步白名单在 `sources/manifest.json`，每次同步会生成：

- `sources/SOURCE_VERSIONS.md`（人读）
- `sources/source-versions.json`（机读）

```powershell
npm run sync:local     # 从本地已存在的仓库读取
npm run sync:github    # CI 内从 GitHub 读取（凭证走 Secrets）
```

同步只覆盖 manifest 声明的目标目录，不删除目录外文件，不覆盖人工文档。

同步落盘前会做三件安全化处理（`scripts/lib/sanitize.mjs`），因为源仓库的 Markdown 直接进 VitePress 会让构建失败：

1. 指向未同步文件的相对 `.md` 链接降级为纯文本（避免 dead link 直接中断构建）；
2. 代码围栏外的裸尖括号转成 `&lt;`，双大括号模板（Docker 的 `.Names` 之类）转成 HTML 实体（Vue 编译器会把它们当标签和插值解析）；
3. `http://localhost...`、`http://127.0.0.1...` 的链接目标改写为协议相对的 `//localhost...`。

第 3 条在同步阶段处理，配置里同时保留 `ignoreDeadLinks` 对 `localhost` / `127.0.0.1` 的正则兜底。

> 另一个必须记住的坑：VitePress 配置文件**必须**放在 `docs/.vitepress/`（`vitepress build docs` 以 `docs/` 为根）。曾放在仓库根 `.vitepress/`，结果整套配置（`base`、nav/sidebar、search、`withMermaid`）都没被加载，表现为「Mermaid 图只剩代码块」「改了 ignoreDeadLinks 没效果」。

## 本地构建与校验

```powershell
npm ci
npm run validate      # 文档状态/结构校验 + 内部链接校验
npm run docs:build    # VitePress 构建（含 Mermaid）
npm run docs:dev      # 本地预览
```

## 发布

见 [文档站点部署](/deployment/docs-site)。站点为内部资料，必须经过访问控制（VPN / SSO / Basic Auth / IP 白名单），**不要因为仓库是 Private 就认为站点也是私有的**。

## 反馈方式

| 场景 | 做法 |
| --- | --- |
| 文档与实际代码不一致 | 以代码为准，改文档并在文末“变更记录”写明依据的 commit |
| 缺少某块文档 | 在 `audit/quality` 的文档缺口登记里补一行，再补内容 |
| 发现同步产物被手工改过 | 把改动迁移到人工分区，恢复 `reference/` 原样 |