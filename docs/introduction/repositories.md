---
title: "仓库与代码入口"
description: "AIM 五个一等工程与基础设施的真实仓库地址、默认分支、语言与关键代码入口"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/introduction/repositories.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 仓库与代码入口

AIM 由 5 个一等工程 + 1 套基础设施组成，均为**独立仓库**，不依赖 OpenIM 上游代码。

| 工程 | GitHub | 主要语言 / 工具链 | 关键代码入口 |
| --- | --- | --- | --- |
| AIM Server | `liaozhimingandy/aim-server` | Go（module `aim/aim-server`） | `internal/api/router.go`（路由注册）、`internal/msggateway/`、`internal/msgtransfer/`、`pkg/common/storage/database/pg/migrations/` |
| AIM SDK Core | `liaozhimingandy/aim-sdk-core` | Go + gomobile | 对外 API 与绑定层（`docs/BINDINGS.md`）、事件注册表（`docs/SDK_EVENT_LISTENER_REFERENCE.md`） |
| AIM Android | `liaozhimingandy/chat` | Kotlin、Jetpack Compose、Material 3 | `feature/chat/`、`core/design/`、`core/aim-sdk/`（消费 AAR） |
| AIM iOS | `liaozhimingandy/chat-ios` | Swift、SwiftUI | `ChatIOS/Features/`、`ChatIOS/SDK/`（消费 XCFramework） |
| AIM Web | `liaozhimingandy/aim-web-demo` | React、Vite、TanStack Query、vitest、oxlint | `src/services/aim-client/`、`src/services/aim-wasm/`、`src/components/message/` |
| 文档仓库 | `liaozhimingandy/docs-aim` | VitePress + TypeScript | 本站点；`sources/manifest.json` 记录同步来源 |

## 本地开发路径（当前开发机）

| 工程 | 本地路径 | 说明 |
| --- | --- | --- |
| AIM Server | `D:\temp\im\workspace\aim-server` | |
| AIM SDK Core | `D:\temp\im\workspace\aim-core-sdk` | |
| AIM Android | `D:\temp\im\chat` | |
| AIM iOS | `D:\temp\im\chat-ios` | 需 macOS / Xcode 才能编译 |
| AIM Web | 云主机 `/home/user/aim-web` | 本地 `D:\temp\im\aim-web` 只是空壳，勿用 |
| 文档仓库 | `D:\temp\im\docs-aim` | 本站点源码 |

## 仓库之间的关系

```mermaid
flowchart TB
  SDK[aim-sdk-core<br/>Go 核心 + gomobile 绑定]
  AAR[AAR 产物<br/>GitHub Actions]
  XCF[XCFramework 产物<br/>GitHub Actions]
  AND[chat / Android]
  IOS[chat-ios / iOS]
  WEB[aim-web-demo / Web]
  SRV[aim-server]

  SDK --> AAR --> AND
  SDK --> XCF --> IOS
  SDK --> WEB
  SRV -.共享协议 DTO<br/>third_party/aim-protocol.-> SDK
  AND --> SRV
  IOS --> SRV
  WEB --> SRV
```

关键约束：

1. 移动端**只消费构建产物**（AAR / XCFramework），不得直接依赖 SDK Core 源码或 binding 源码。
2. SDK 与服务端共享协议 DTO；协议变更必须同时改两端并更新 [WebSocket 协议](/api/websocket/protocol) 与 [事件目录](/api/events)。
3. 所有客户端只经统一 Nginx 入口访问，不直连内部端口。

## 版本基线

- 服务端 README 声明 `v0.1.0`（独立项目基线，非正式发布版本）。
- 客户端与 SDK 处于 `v27.1.0-beta` 封版质量治理阶段。
- 版本号以仓库 Tag 与 `pkg/version` 为准，文档不自行编造。详见 [版本策略](/release/)。