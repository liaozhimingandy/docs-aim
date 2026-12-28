---
title: "新成员快速上手"
description: "从零开始读代码、跑服务端、集成客户端的最小路径"
status: PARTIAL
source:
  repository: docs-aim
  path: "docs/introduction/quick-start.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 新成员快速上手

> 状态说明：本文给出的是**阅读与启动路径**。其中服务端本地启动、客户端构建命令请在对应仓库按 README 复核，标为 PARTIAL 的部分表示未在文档中心侧执行验证。

## 1. 先读三篇

| 顺序 | 文档 | 解决什么问题 |
| --- | --- | --- |
| 1 | [AIM 项目概览](./overview.md) | 有哪些工程、技术栈、版本基线、必须遵守的约定 |
| 2 | [系统架构总览](/architecture/system-overview) | 请求怎么走、服务怎么分工、数据存哪 |
| 3 | [仓库与代码入口](./repositories.md) | 改某个功能应该打开哪个仓库的哪个目录 |

## 2. 起一套本地服务端

服务端是 `aim-server`，依赖 PostgreSQL / Redis / Kafka / RustFS / LiveKit。

```powershell
# 进入服务端仓库
cd D:\temp\im\workspace\aim-server

# 依赖与端口约定见文档
# - Compose 编排：docs/DEPLOYMENT_GUIDE.md
# - 配置项：docs/CONFIGURATION.md
# - 本地运行步骤：README.md
```

要点（与 [部署总览](/deployment/overview) 一致）：

- 外部 HTTPS / WSS 统一由 Nginx 终止，内部服务走 HTTP。
- **10001 固定保留给 WebSocket 网关**，其他服务必须避让。
- 数据库迁移在 `pkg/common/storage/database/pg/migrations/`，启动时自动执行。
- Redis Key 统一 `aim:{env}:` 前缀，`local / test / staging / production` 不得共用实例。

## 3. 接入客户端

| 端 | 需要的东西 | 下一步 |
| --- | --- | --- |
| Android | SDK Core 的 **AAR**（从 GitHub Actions 下载，禁止本地打包） | [Android 集成](/clients/android/) |
| iOS | SDK Core 的 **XCFramework** | [iOS 集成](/clients/ios/) |
| Web | wasm 内核产物 + REST/WS 端点 | [Web 集成](/clients/web/) |

移动端工程不得直接引用 SDK Core 源码；SDK 改动后要走 CI 出产物再集成，见 [构建与产物](/sdk/build)。

## 4. 第一次提交前的检查

1. 代码能编译（Android 需 JDK 17 + Android SDK；iOS 需 macOS / Xcode）。
2. 改动涉及的协议、表结构、配置项同步更新对应文档（清单见 [编码与文档规范](/development/coding-standards)）。
3. 提交前本地自检通过，再推远端触发 GitHub Actions（见 [CI/CD](/development/ci-cd)）。
4. 文档状态要如实：没验证过的功能不要写 IMPLEMENTED。

## 5. 遇到问题

- 服务端排查：[故障排查](/operations/troubleshooting)
- 端口 / 域名 / 证书：[域名与端口](/deployment/domains)、[TLS 与证书](/integration/tls)
- RTC 起不来：[RTC 音视频架构](/architecture/rtc-architecture)