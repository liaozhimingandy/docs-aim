---
title: "AIM 技术文档中心"
description: "AIM 即时通讯系统的内部技术文档入口：架构、服务端、SDK、API 协议、客户端、数据库、部署运维与历史审计"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
layout: home
hero:
  name: AIM 技术文档
  text: 内部工程知识库
  tagline: 以当前代码与实际配置为准 · 服务架构 / SDK / 协议 / 数据库 / 部署运维
  actions:
    - theme: brand
      text: 新成员快速上手
      link: /introduction/quick-start
    - theme: alt
      text: 系统架构
      link: /architecture/system-overview
    - theme: alt
      text: 文档维护说明
      link: /introduction/doc-maintenance
features:
  - title: 服务端与协议
    details: REST 路由、WebSocket 协议、事件与错误码、消息链路、官方账号与阅后即焚。
  - title: 跨平台 SDK
    details: Go SDK Core 的模块边界、对外 API、事件监听、本地存储与 AAR / XCFramework 产物。
  - title: 客户端集成
    details: Android（Kotlin + Compose）、iOS（SwiftUI）、Web（React + Vite）的接入与一致性约定。
  - title: 交付与运维
    details: 数据库表字典、Compose / Nginx / TLS、升级回滚、监控日志与故障排查。
---

## 快速入口

<div class="aim-entry-grid">
  <a href="./introduction/quick-start"><strong>新成员入门</strong><span>仓库在哪、怎么跑起来、改哪里</span></a>
  <a href="./architecture/system-overview"><strong>系统架构</strong><span>服务组成、边界与数据流</span></a>
  <a href="./server/overview"><strong>Server 开发</strong><span>目录结构、路由、配置与迁移</span></a>
  <a href="./sdk/overview"><strong>SDK 开发</strong><span>Core 架构、API 与事件</span></a>
  <a href="./api/overview"><strong>REST API</strong><span>接口分组、鉴权与错误码</span></a>
  <a href="./api/websocket/protocol"><strong>WebSocket 协议</strong><span>握手、帧格式与推送</span></a>
  <a href="./clients/android/"><strong>Android 集成</strong><span>AAR 接入与设计系统</span></a>
  <a href="./clients/ios/"><strong>iOS 集成</strong><span>XCFramework 接入与对齐</span></a>
  <a href="./clients/web/"><strong>Web 集成</strong><span>Web 客户端与 wasm 内核</span></a>
  <a href="./database/overview"><strong>数据库</strong><span>服务端表字典与客户端 SQLite</span></a>
  <a href="./deployment/overview"><strong>部署运维</strong><span>Compose、域名端口、升级回滚</span></a>
  <a href="./operations/troubleshooting"><strong>故障排查</strong><span>常见故障与定位路径</span></a>
</div>

## 系统组成（简图）

```mermaid
flowchart LR
  subgraph Clients[客户端]
    A[Android<br/>Kotlin + Compose]
    I[iOS<br/>SwiftUI]
    W[Web<br/>React + wasm]
  end
  SDK[SDK Core<br/>Go + gomobile]
  NG[Nginx 统一入口<br/>HTTPS / WSS]
  S[aim-server<br/>REST + WebSocket 网关]
  PG[(PostgreSQL)]
  RD[(Redis)]
  KF[(Kafka)]
  OS[(RustFS 对象存储)]
  LK[LiveKit<br/>RTC]
  AC[账户中心 / OIDC]

  A --> SDK
  I --> SDK
  W --> SDK
  SDK --> NG
  A --> NG
  I --> NG
  W --> NG
  NG --> S
  S --> PG
  S --> RD
  S --> KF
  S --> OS
  S --> LK
  S --> AC
```

## 文档来源与状态

- 每篇文档顶部有 `status`（IMPLEMENTED / PARTIAL / PLANNED / BLOCKED / NOT_VERIFIED / DEPRECATED / REMOVED）与 `source`（仓库 + 路径 + Commit）。
- 归集清单与迁移报告在仓库 `migration/` 目录（`DOCUMENT_COLLECTION_MANIFEST.md`、`DOCUMENT_MIGRATION_REPORT.md`），不随站点发布。
- 自动同步进来的原始文档统一放在各章节的 `reference/` 目录，手工维护的正式文档不会被同步覆盖。
- 维护方式见 [文档维护与来源追踪](./introduction/doc-maintenance.md)。