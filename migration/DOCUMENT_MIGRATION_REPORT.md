# 文档迁移与归集报告

> 生成日期：2026-12-28　生成方式：人工核对 + `collect-docs.mjs` / `sync-sources.mjs` / `generate-doc-index.mjs` 实际运行结果
> 本报告只记录**已经发生**的事实；任何未完成项都在文末"未完成与限制"里如实列出。

## 1. 规模总览

| 指标 | 数值 | 来源 |
| --- | --- | --- |
| 归集文档总数（`collect-docs.mjs`） | 131 篇（copied=131，skipped=0） | `migration/collect-result.json` |
| 人工维护文档 | 191 篇（不含 `reference/`） | `docs/**` 实际计数 |
| 自动同步原文 | 151 篇（含生成的目录 `index.md`） | `docs/**/reference/**` 实际计数 |
| 构建页面 | 342 个 HTML | `docs/.vitepress/dist` 实际计数 |
| 内部链接校验 | 672 个链接，0 死链 | `scripts/validate-links.mjs` |
| 元数据校验 | 190 篇通过（跳过 `reference/`） | `scripts/validate-docs.mjs` |

## 2. 源仓库同步结果

`sources/manifest.json` 中 5 个来源，本次实际同步 4 个：

| 来源 | 分支 | Commit | 同步文件 | 目标目录 | 状态 |
| --- | --- | --- | --- | --- | --- |
| aim-server | feat/ephemeral-messages | `ee8dafa` | 58 | `docs/server/reference` | OK |
| aim-sdk-core | main | `975f9d7` | 41 | `docs/sdk/reference` | OK |
| chat（Android） | main | `8e2d2e6` | 24 | `docs/clients/android/reference` | OK |
| chat-ios | main | `8065090` | 7 | `docs/clients/ios/reference` | OK |
| aim-web | main | — | 0 | `docs/clients/web/reference` | SKIP：`localPath` 为云主机 `/home/user/aim-web`，本机不存在 |

完整记录见 `sources/SOURCE_VERSIONS.md` 与 `sources/source-versions.json`（每次同步覆盖写入，Commit 取自 `git rev-parse HEAD`，取不到时写 `UNKNOWN`）。

## 3. 历史审计资料归档

`collect-docs.mjs` 归集的 62 份审计/质量报告分布：

| 目录 | 篇数 | 内容 |
| --- | --- | --- |
| `docs/audit/historical/official-account` | 16 | 官方账号平台审计 |
| `docs/audit/historical/openim-sdk-core-audit` | 14 | SDK Core 审计 |
| `docs/audit/historical/cross-repo` | 13 | 跨仓库架构与网络审计 |
| `docs/audit/historical/v27-code-quality` | 12 | v27.1.0-beta 代码质量审计 |
| `docs/audit/historical/team-account` | 11 | AIM 团队账号通知 |
| `docs/audit/historical/v27-quality` | 10 | v27 质量验收 |
| `docs/audit/quality` | 4 | 文档治理报告（人工维护） |

审计内容一律按历史归档处理：结论保留、按当时版本标注，**不冒充当前实现状态**。当前仍然有效的风险另在 `docs/audit/index.md` 与各模块文档的"已知限制"里表述。

## 4. 按源仓库内容核对出的修正

归集不是照抄，以下差异按"当前代码为准"修正并记录：

| 项 | 旧文档说法 | 实际（本轮核对） |
| --- | --- | --- |
| 可执行程序 | 只列部分 | `cmd/` 下 7 个：aim-api、aim-msggateway、aim-msgtransfer、aim-rpc、aim-push、aim-crontask、aim-cmdutils |
| 领域服务位置 | `internal/auth`、`internal/user` 等 | `internal/rpc/{auth,user,relation,group,msg,conversation,third,qr,incrversion}` |
| REST 前缀 | 带 `/api` | 无 `/api` 前缀，18 个业务分组 + `/healthz` `/readyz`，共 257 条 |
| 鉴权请求头 | Bearer | `token:` |
| 发消息主链路 | WebSocket 指令 1003 | REST `POST /msg/send_msg`（WS 1003 服务端支持但非 SDK 主链路） |
| 表名 | 全表 `im_` 前缀 | `im_*` 为主，但 `seq_conversation`、`seq_user`、`msg_idempotency`、`rtc_*`、`auth_*`、`version_*` 无前缀 |
| 迁移数量 | 未记录 | 36 个（`0001_init.sql` → `0036_official_broadcast_delivery_inflight.sql`），去重 65 张表 |
| Redis 前缀 | 统一前缀 | `AIM_ENV` 决定 `aim:dev:/aim:test:/aim:staging:/aim:prod:`；`QR_FRIEND_TOKEN:`、`AIM_ACCOUNT_GUARD:`、`AIM_SESSION_REVOKED:` 三个键不带前缀 |

路由全表由 `scripts/extract-routes.ps1` 从 `router.go` 直接生成（`docs/api/rest/route-table.md`），不手工维护。

## 5. 构建期发现并修复的问题

自动同步的原文直接进 VitePress 会让构建失败，本轮修掉 5 类：

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `MISSING` 5 个审计目录未归集 | `item.from` 通配符判断写错，`*.md` 未走目录分支 | 改为正则判断 + `readdirSync(withFileTypes)` |
| YAML `unknown escape` | Windows 路径反斜杠未转义 | `yamlEscape` 先转 `\\` 再转 `"` |
| `Element is missing end tag` | 正文裸 `<userID>`、`<p align="center">` 未闭合 | `escapeAngleBrackets`：围栏外、行内代码外，`<` 后接字母/数字/`_`/`$`/`:`/`.`/`/`/`!` 一律转 `&lt;` |
| `Error parsing JavaScript expression` | Docker 模板 `{{.Names}}` 被当 Vue 插值 | 整行把 `{{` 转 `&#123;&#123;` |
| 4 个死链（`http://localhost:...`） | VitePress 把本机地址当站内链接 | 同步时把链接目标改写为协议相对 `//localhost:...`，同时剔除指向未同步文件的相对链接（降级为纯文本）；配置里保留 `ignoreDeadLinks` 正则兜底 |

**后续更正（2026-12-28 第二轮）**：当时「`ignoreDeadLinks` 配置不生效」的判断是错的。真正原因是 VitePress 配置放在了仓库根 `.vitepress/`，而 `vitepress build docs` 以 `docs/` 为根、只读取 `docs/.vitepress/config.*`，导致整套配置（`base`、nav/sidebar、search、`withMermaid`）从未被加载——所以既要配置 `base: '/docs-aim/'`，也要把配置迁到 `docs/.vitepress/`，Mermaid 才真正生效。

## 6. 状态标注口径

- 所有人工文档 frontmatter 的 `status` 取自 7 值白名单：`IMPLEMENTED` / `PARTIAL` / `PLANNED` / `BLOCKED` / `NOT_VERIFIED` / `DEPRECATED` / `REMOVED`。
- 已知按 PARTIAL 标注的：OpenAPI（只有 14 个 path，实际 257 条路由）、Push（服务端能力已有、端到端未验证）、生产部署与文档站点部署（目标主机未确认）。
- 历史审计文档的 `source.commit` 取自归集时的源仓库 HEAD；无法取得时写 `UNKNOWN`，不编造日期。

## 7. 未完成与限制

| 项 | 状态 | 说明 |
| --- | --- | --- |
| 站点部署 | BLOCKED | 未确认托管主机/目录；`docs.openaim.cn` 无 DNS 解析；本机无 nginx。deploy workflow 已内置跳过逻辑，未配置 Secrets 时只产出 artifact |
| aim-web 文档同步 | PARTIAL | 权威副本在云主机 `/home/user/aim-web`，本机 `D:\temp\im\aim-web` 为空壳 |
| 源仓库通知工作流 | PLANNED | 模板已放在 `integration/github-actions/notify-docs-repository.yml`，需在源仓库新增并配置 `DOCS_DISPATCH_TOKEN`；**未修改任何源仓库现有发布流程** |
| GitHub Actions 实跑 | NOT_VERIFIED | 本地等价命令已通过；仓库尚未产生首个提交，workflow 未在 GitHub 上执行过 |
| 全站搜索分词 | PARTIAL | 使用 VitePress 内置 local search（MiniSearch 默认分词），中文长句召回有限，后续可评估专门分词方案 |