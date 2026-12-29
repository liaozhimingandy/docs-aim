---
title: "文档站点部署"
description: "本站点（docs-aim）的构建、GitHub Pages 发布与访问控制现状"
status: PARTIAL
source:
  repository: docs-aim
  path: ".github/workflows/docs-deploy.yml、docs/.vitepress/config.mts"
  commit: UNKNOWN
lastVerified: 2026-12-29
---

# 文档站点部署

> **当前状态（2026-12-29）**：站点通过 GitHub Actions 构建并发布到 **GitHub Pages 项目站点**：<https://liaozhimingandy.github.io/docs-aim/>。
> 背景约定的正式站点地址为 `https://www.alsoapp.com/docs-aim/`；当前仓库未发现 `CNAME`，`docs-deploy.yml` 仅发布到 GitHub Pages，自定义域名到 GitHub Pages 的反向代理/映射关系**未在仓库内体现 → NOT_VERIFIED**。本轮保留 `base: '/docs-aim/'`，不擅自修改 DNS 或部署目标。
> 站点 `base` 固定为 `/docs-aim/`，放在 `docs/.vitepress/config.mts`。首次发布需仓库 Settings → Pages 的 Source 为 **GitHub Actions**。

## 1. 构建与配置位置

VitePress 以 `docs/` 为站点根目录，因此配置文件必须位于 `docs/.vitepress/`：

```
docs/
├── index.md
├── .vitepress/
│   ├── config.mts      # base、nav、sidebar、search、withMermaid(...)
│   └── theme/
│       ├── index.ts
│       └── custom.css
└── …文档
```

> 注意：配置**必须**在 `docs/.vitepress/`。放到仓库根 `.vitepress/` 时 `vitepress build docs` 不会加载它，站点会退回默认英文主题、`withMermaid` 也不会生效（Mermaid 代码块只会被高亮成纯文本）。这是本轮实际踩过的坑。

```bash
npm ci
npm run check        # 敏感信息扫描 + 元数据校验 + 链接校验 + 一致性校验 + 构建
npm run docs:build   # 只构建，产物在 docs/.vitepress/dist
npm run preview      # 预览构建产物（带 base 前缀）
```

产物是纯静态文件，无服务端运行时依赖，不访问 Server / SDK 仓库。

## 2. GitHub Pages 发布

| 项 | 值 |
| --- | --- |
| 触发 | `main` 分支 push（`docs/**`、`scripts/**`、`sources/**`、依赖与 workflow 变更）、手动 `workflow_dispatch` |
| 工作流 | `.github/workflows/docs-deploy.yml` |
| 权限 | `contents: read`、`pages: write`、`id-token: write` |
| 并发 | `group: pages`，`cancel-in-progress: false`，多个发布串行，不取消已开始的部署 |
| 步骤 | `npm ci` → 扫描 → 校验 → `vitepress build docs` → `actions/configure-pages` → `actions/upload-pages-artifact` → `actions/deploy-pages` |
| 失败保护 | 构建/校验失败时 `deploy` job 不会执行，线上版本保持上一次成功部署 |
| 站点地址 | GitHub Pages：`https://liaozhimingandy.github.io/docs-aim/`；正式域名映射 `https://www.alsoapp.com/docs-aim/`：NOT_VERIFIED（仓库无 CNAME/反代配置证据） |
| 仓库名依赖 | `base: '/docs-aim/'` 与仓库名一致；改仓库名需同步改 `base` |

### 首次开启 Pages（只需一次）

1. 打开仓库 Settings → Pages；
2. Build and deployment → Source 选择 **GitHub Actions**；
3. 推送到 `main` 或手动运行 `docs-deploy` 工作流，等 `deploy` job 完成后站点即可访问。

`docs-deploy.yml` 里的 `actions/configure-pages@v5` 带了 `enablement: true`，会尝试用工作流令牌自动开启 Pages；若仓库/账号策略不允许，会报错并提示按上面手动设置。

## 3. 访问控制

**必须知道的事实**：`liaozhimingandy/docs-aim` 是公开仓库，GitHub Pages 站点同样公开可读。页面里的 `robots: noindex, nofollow` 只阻止搜索引擎收录，**不构成访问控制**。

| 方案 | 做法 | 代价 |
| --- | --- | --- |
| A. 保持公开 + noindex | 当前做法 | 知道地址即可读，含内部 API / 拓扑 / 数据库设计 |
| B. 转私有仓库 + 企业版 Pages | 私有仓库需 GitHub Enterprise 才支持 Pages | 需付费套餐 |
| C. 内部服务器 + Nginx Basic Auth | 产物同步到 `/var/www/docs-aim/`，Nginx 加 `auth_basic` | 需内网主机与账号分发 |
| D. 反向代理 + SSO | Nginx `auth_request` 接 OIDC（可复用 Logto） | 配置复杂 |

如果文档包含的敏感度不允许公开，应改用 A/B 之外的方案（另建私有托管，Pages 仅作为预览）。

## 4. 内容安全

- `head` 里 `robots: noindex, nofollow`；
- 同步与 CI 均执行敏感信息扫描（私钥、GitHub Token、AK、明文口令、带密码连接串），命中真实密钥直接失败；
- 文档中不写真实密钥、服务器口令、内网 IP 清单。
