---
title: "docs-aim 文档中心"
description: "AIM 技术文档仓库总览、运行方式、来源分类与脚本/CI 清单"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "README.md"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# docs-aim —— AIM 内部技术文档中心

AIM 各仓库的技术文档在这里集中归集、核对、发布。站点用 VitePress 构建，产出的静态站点**不依赖任何源仓库在线可访问**：所有内容在构建前已经落盘到本仓库。

- 站点根目录：`docs/`，VitePress 配置在 `docs/.vitepress/`（`config.mts` + `theme/`）
- 站点 `base`：`/docs-aim/`（GitHub Pages 项目站点地址 `https://liaozhimingandy.github.io/docs-aim/`），本地预览也走 `http://localhost:5173/docs-aim/`
- 构建产物：`docs/.vitepress/dist`
- 站点性质：内部工程文档，页面带 `noindex, nofollow`（仅防搜索引擎收录，**不等于访问控制**）

## 本地怎么跑

```bash
npm ci
npm run docs:dev      # 本地写作预览 http://localhost:5173/docs-aim/
npm run check         # 敏感信息扫描 + 元数据校验 + 死链校验 + 构建（提交前必跑）
npm run preview       # 预览已构建产物
```

## 文档从哪来

三类来源，目录上互不覆盖：

| 来源 | 位置 | 维护方式 |
| --- | --- | --- |
| 人工维护的正式文档 | `docs/<域>/*.md` | 手写，必须带 frontmatter |
| 自动同步的源仓库原文 | `docs/<域>/reference/**` | `scripts/sync-sources.mjs` 生成，勿手改 |
| 历史审计报告 | `docs/audit/**` | 归档使用，只补不改写结论 |

同步来源配置在 `sources/manifest.json`（仓库、分支、本地路径、目标目录）。同步只允许白名单内容（`README.md`、`docs/**/*.md`），落盘前做三件事：敏感信息扫描、Vue 危险字符转义、失效相对链接降级为纯文本。

## 脚本清单

| 脚本 | 作用 |
| --- | --- |
| `scripts/collect-docs.mjs` | 一次性归集历史文档（`migration/collect-plan.json` 驱动），产出 `migration/DOCUMENT_COLLECTION_MANIFEST.md` |
| `scripts/sync-sources.mjs` | 源仓库文档同步：`--source=local\|github`、`--dry-run`，产出 `sources/SOURCE_VERSIONS.md` 与 `source-versions.json` |
| `scripts/generate-doc-index.mjs` | 生成 `docs/introduction/doc-inventory.md`，并刷新各 `reference/index.md` 的同步清单 |
| `scripts/scan-secrets.mjs` | 敏感信息扫描（真实密钥阻断，占位符只提示） |
| `scripts/validate-docs.mjs` | frontmatter 元数据校验（title/status/source/commit） |
| `scripts/validate-links.mjs` | 站内链接校验 |
| `scripts/extract-routes.ps1` | 从 `router.go` 生成 `docs/api/rest/route-table.md`（257 条路由） |

## CI

| 工作流 | 触发 | 行为 |
| --- | --- | --- |
| `docs-build.yml` | push / PR / 手动 | 锁文件安装 → 扫描 → 校验 → 构建 → 上传产物（PR 只构建，不发布） |
| `docs-sync.yml` | 每天 02:00 UTC、手动、`repository_dispatch` | 从源仓库同步 → 生成索引 → 校验构建 → 有变化才提交 |
| `docs-deploy.yml` | main push / 手动 | 校验并构建后，用 `actions/deploy-pages` 直接发布到 GitHub Pages（项目站点） |

跨仓库触发需要源仓库新增 `integration/github-actions/notify-docs-repository.yml`（模板已提供，需自行复制并配置 `DOCS_DISPATCH_TOKEN`）。**本仓库不修改源仓库任何现有发布流程。**

## 部署与访问控制

站点发布在 GitHub Pages：`https://liaozhimingandy.github.io/docs-aim/`。仓库是公开仓库，**Pages 站点同样是公开可读的**，`noindex` 只防搜索引擎收录、不构成访问控制；如需限制访问，方案与其他注意点见 `docs/deployment/docs-site.md`。

首次部署前需确认：仓库 Settings → Pages → Build and deployment → Source = **GitHub Actions**（`configure-pages` 带 `enablement: true` 会先尝试自动开启，失败则需手动点一次）。

## 文档状态约定

`IMPLEMENTED` / `PARTIAL` / `PLANNED` / `BLOCKED` / `NOT_VERIFIED` / `DEPRECATED` / `REMOVED`。未实现的功能不得写成已实现；无法取到的来源 Commit 写 `UNKNOWN`。