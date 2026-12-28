---
title: "开发环境"
description: "AIM 各仓库的开发环境要求、工具链版本与本地起步方式"
status: PARTIAL
source:
  repository: docs-aim
  path: "docs/development/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 开发环境

## 1. 工具链

| 仓库 | 需要 | 版本 |
| --- | --- | --- |
| `aim-server` | Go、Docker（Compose）、PostgreSQL/Redis/Kafka 客户端 | 以 `go.mod` 与容器镜像为准 |
| `aim-sdk-core` | Go、gomobile、Android SDK/NDK（出 AAR）、macOS + Xcode（出 XCFramework） | 以 `.github/workflows` 为准 |
| `chat`（Android） | JDK 17、Android SDK | 见 `gradle/libs.versions.toml` |
| `chat-ios` | macOS、Xcode | 见 `project.yml` / `.xcodeproj` |
| `aim-web-demo` | Node.js LTS、npm | 见 `package.json` |
| `docs-aim`（本站） | Node.js LTS（实测 v22）、npm | VitePress 1.6.x |

## 2. 本地起步

```powershell
# 文档站点
cd D:\temp\im\docs-aim
npm ci
npm run docs:dev

# 服务端
cd D:\temp\im\workspace\aim-server
docker compose -f deploy/standalone/docker-compose.yml up -d

# Android
cd D:\temp\im\chat
.\gradlew :app:assembleDebug

# Web（权威副本在云主机）
cd /home/user/aim-web
npm ci && npm run build
```

## 3. 本地环境的三个前提

1. **SDK 产物**：Android 用 AAR、iOS 用 XCFramework，必须从 GitHub Actions 下载，不能本地打包。
2. **证书**：本地访问 https 服务需要信任自签 CA。
3. **环境变量**：`AIM_ENV` 必须设置，否则默认 `dev` 前缀，容易和别的环境混淆。

## 4. 相关规范

- [编码与文档规范](./coding-standards)
- [Git 工作流](./git-workflow)
- [测试](./testing)
- [构建](./build) / [CI/CD](./ci-cd)