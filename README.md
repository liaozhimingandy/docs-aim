# docs-aim —— AIM 内部技术文档中心

AIM 各仓库的技术文档在这里集中归集、核对、发布。站点用 VitePress 构建，产出的静态站点**不依赖任何源仓库在线可访问**：所有内容在构建前已经落盘到本仓库。

- 站点根目录：`docs/`
- 构建产物：`docs/.vitepress/dist`（约 340 个页面）
- 站点性质：内部工程文档，全部页面带 `noindex, nofollow`，**必须在内网/受限入口访问**

## 本地怎么跑

```bash
npm ci
npm run docs:dev      # 本地写作预览 http://localhost:5173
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
| `docs-deploy.yml` | main push / 手动 | 构建成功后发布；未配置 `DOCS_SSH_*` 时只产出产物，不触碰线上 |

跨仓库触发需要源仓库新增 `integration/github-actions/notify-docs-repository.yml`（模板已提供，需自行复制并配置 `DOCS_DISPATCH_TOKEN`）。**本仓库不修改源仓库任何现有发布流程。**

## 部署与访问控制

站点包含内部 API、拓扑、数据库设计和内部域名，不能公开。可选方式与配置项见 `docs/deployment/docs-site.md`，其中记录当前实际状态：托管主机与域名尚未确认，`docs.openaim.cn` 目前无 DNS 解析，本机无 nginx。

## 文档状态约定

`IMPLEMENTED` / `PARTIAL` / `PLANNED` / `BLOCKED` / `NOT_VERIFIED` / `DEPRECATED` / `REMOVED`。未实现的功能不得写成已实现；无法取到的来源 Commit 写 `UNKNOWN`。