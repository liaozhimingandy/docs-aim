---
title: "文档站点部署"
description: "本站点（docs-aim）的构建、发布与访问控制方案；当前状态与待确认项如实标注"
status: PARTIAL
source:
  repository: docs-aim
  path: ".github/workflows/、docs/deployment/docs-site.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 文档站点部署

> **当前状态（2026-12-28）**：站点可在本地构建；**尚未部署到任何线上地址**。候选域名 `docs.openaim.cn` 当前无 DNS 解析；本机未发现 Nginx。以下方案是待确认的落地路径，不是已完成事实。

## 1. 为什么必须做访问控制

内容包含内部 API、数据库结构、部署拓扑、内部域名与安全策略。**仓库是 Private 不代表站点是 Private**——一旦发布到公网静态托管，任何拿到地址的人都能读。

## 2. 可选方案（按推荐顺序）

| 方案 | 做法 | 适用 | 代价 |
| --- | --- | --- | --- |
| A. 内部服务器 + Nginx Basic Auth | 构建产物放 `/var/www/docs-aim/`，Nginx 加 `auth_basic` | 已有内网服务器 | 需要账号分发；无 SSO |
| B. VPN / 内网访问 | 仅内网或 VPN 可达，不做公网入口 | 团队都在内网 | 远程办公不便 |
| C. 反向代理 + SSO | Nginx `auth_request` 接 OIDC（可复用 Logto） | 已有 SSO | 配置复杂度高 |
| D. GitHub Pages（私有仓库） | 依赖账户套餐的私有 Pages 能力 | 团队规模小 | 不能假设一定可用，需实际验证 |

**推荐 A + B 起步**：内网 Nginx + Basic Auth，先可用再谈 SSO。

## 3. 构建产物

```powershell
npm ci
npm run build          # 输出 .vitepress/dist
```

产物是纯静态文件，无服务端运行时依赖，不访问 Server / SDK 仓库。

## 4. 发布流水线（已设计的三个 workflow）

| workflow | 触发 | 行为 |
| --- | --- | --- |
| `docs-build.yml` | PR、默认分支 push、手动 | `npm ci` → 校验 → 构建，PR 只构建不部署 |
| `docs-sync.yml` | 定时（每日）、手动、`repository_dispatch` | 从源仓库同步 `reference/` 文档并记录 Commit |
| `docs-deploy.yml` | 默认分支构建成功后 | 串行部署；**构建失败不覆盖线上** |

## 5. 部署前必须确认的三件事

1. **目标服务器与目录**：具体主机、`/var/www/docs-aim/` 是否可用、是否有写权限。
2. **访问控制方式**：Basic Auth 账号从哪来（LDAP / 手工 htpasswd），还是走 VPN。
3. **域名与证书**：`docs.openaim.cn` 是否使用；若用，需先配置 DNS 与证书（可复用自签 CA 或单独签发）。

> 这三项确认前，`docs-deploy.yml` 只保留占位步骤，不会误发布。

## 6. 内容安全

- `head` 中已加 `robots: noindex, nofollow`，避免被搜索引擎收录。
- 同步脚本对源文档做敏感信息扫描（Token、私钥、密码模式），命中即失败。
- 文档中不写真实密钥、服务器口令、内网 IP 清单。