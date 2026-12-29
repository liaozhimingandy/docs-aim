---
title: "docs 目录说明"
description: "文档站点目录约定、硬约束与校验脚本入口"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/README.md"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# docs 目录说明

本站点源码目录，VitePress 以 `docs/` 为根（`vitepress dev docs`）。

## 目录约定

```
docs/
├── index.md              首页（home layout）
├── introduction/         指南：概览、术语、仓库、快速上手、文档维护、全站清单
├── architecture/         系统架构：拓扑、边界、数据流、认证、消息、实时、RTC、存储、官方账号、阅后即焚
├── server/               服务端：模块划分、消息链路、缓存、配置、数据库、安全、测试、故障排查
│   └── reference/        aim-server 原文同步区（自动生成，勿手改）
├── sdk/                  SDK Core：初始化、事件、消息、好友群组、文件表情、RTC、本地存储、错误处理
│   └── reference/        aim-sdk-core 原文同步区
├── api/                  REST 路由全表、WebSocket 协议、事件、错误码、OpenAPI
├── clients/              Android / iOS / Web 集成
│   ├── android/reference/
│   ├── ios/reference/
│   └── web/reference/
├── database/             库表总览、数据字典、关系、迁移
├── integration/          Logto / LiveKit / RustFS / PostgreSQL / Redis / Kafka / Push / TLS
├── deployment/           环境变量、Docker、Nginx、域名、网络、生产、升级回滚、文档站点自身部署
├── development/          环境、规范、Git 流程、测试、构建、CI
├── operations/           监控、日志、故障排查、备份
├── release/              版本、兼容、发布流程
├── adr/                  架构决策记录
├── audit/                历史审计（historical/ 归档，quality/ 文档治理）
├── faq/
└── public/               静态资源（OpenAPI 规范等）
```

## 硬约束

1. `reference/` 目录内容由 `scripts/sync-sources.mjs` 生成，**不要手改**；结论写进同级人工目录。
2. 除首页外，每个 `.md` 必须有 frontmatter：`title`、`description`、`status`、`source.{repository,path,commit}`、`lastVerified`；`source.commit` 不确定时写 `UNKNOWN`。
3. `README.md` 被 `srcExclude` 排除，不参与渲染，用于给仓库读者看。
4. 图片放 `docs/public/`，引用写成 `/xxx.png`。
5. 提交前跑 `npm run check`；一致性校验可单独跑 `npm run consistency`。