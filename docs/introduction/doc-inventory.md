---
title: "全站文档清单"
description: "按正式文档、入口文件、自动同步 reference 与历史审计归档分类统计的文档索引，由 scripts/generate-doc-index.mjs 生成"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/**"
  commit: UNKNOWN
lastVerified: 2026-12-30
---

# 全站文档清单

> 本页由 `node scripts/generate-doc-index.mjs` 生成，请勿手工编辑；文档增删后重新执行 `npm run index`。

| 分类 | 数量 | 口径 |
| --- | --- | --- |
| 正式文档 | 131 | 非 reference、非 audit、非入口页的技术文档 |
| 入口文件 | 16 | 首页、各章 `index.md` 与 `README.md` |
| 自动同步 reference | 151 | `docs/**/reference/**` 源仓库原文与自动清单 |
| 历史审计归档 | 83 | `docs/audit/**` 历史审计与治理记录（不代表当前实现） |
| 合计 | 381 | 全部 Markdown 文件 |

## 正式文档状态分布

| 状态 | 篇数 |
| --- | --- |
| IMPLEMENTED | 98 |
| PARTIAL | 24 |
| UNKNOWN | 9 |

## 技术决策（ADR）

| 文档 | 状态 |
| --- | --- |
| [ADR-0001：Go SDK Core 与产物分发（AAR / XCFramework）](/adr/decisions/ADR-0001-go-sdk-core-artifacts) | IMPLEMENTED |
| [ADR-0002：统一账户认证与 AIM 用户映射](/adr/decisions/ADR-0002-account-center-identity-mapping) | IMPLEMENTED |
| [ADR-0003：PostgreSQL 存储与 Redis 环境隔离](/adr/decisions/ADR-0003-postgres-redis-env-isolation) | IMPLEMENTED |
| [ADR-0004：RustFS / S3 对象存储与 URL 生成](/adr/decisions/ADR-0004-rustfs-object-storage) | IMPLEMENTED |
| [ADR-0005：Nginx 统一外部入口、端口保留与 LiveKit RTC 边界](/adr/decisions/ADR-0005-nginx-entry-and-ports) | IMPLEMENTED |
| [ADR-0006：官方账号独立主体与阅后即焚生命周期](/adr/decisions/ADR-0006-official-account-and-ephemeral) | IMPLEMENTED |
| [ADR-0007：SDK CI 触发分支策略与当前 Workflow 冲突](/adr/decisions/ADR-0007-sdk-ci-branch-policy) | PARTIAL |

## API 与协议

| 文档 | 状态 |
| --- | --- |
| [认证与鉴权](/api/authentication) | IMPLEMENTED |
| [错误码总表](/api/errors) | IMPLEMENTED |
| [事件目录（Event Catalog）](/api/events) | PARTIAL |
| [API 总览与通用约定](/api/overview) | IMPLEMENTED |
| [认证与登录 API](/api/rest/auth) | IMPLEMENTED |
| [会话 API](/api/rest/conversation) | IMPLEMENTED |
| [REST API 参考（核心模块）](/api/rest/core) | IMPLEMENTED |
| [阅后即焚 API](/api/rest/ephemeral-message) | IMPLEMENTED |
| [文件与对象存储 API](/api/rest/file) | IMPLEMENTED |
| [好友与黑名单 API](/api/rest/friend) | IMPLEMENTED |
| [群组 API](/api/rest/group) | IMPLEMENTED |
| [消息 Reaction API](/api/rest/message-reaction) | IMPLEMENTED |
| [消息 API](/api/rest/message) | IMPLEMENTED |
| [官方账号 API](/api/rest/official-account) | IMPLEMENTED |
| [REST API 参考（官方账号 / RTC / Sticker / Reaction / 阅后即焚）](/api/rest/official-rtc-sticker) | IMPLEMENTED |
| [其他 API](/api/rest/other) | IMPLEMENTED |
| [邀请与二维码 API](/api/rest/qr) | IMPLEMENTED |
| [REST 路由总表](/api/rest/route-table) | IMPLEMENTED |
| [RTC API](/api/rest/rtc) | IMPLEMENTED |
| [表情与贴纸 API](/api/rest/sticker) | IMPLEMENTED |
| [用户 API](/api/rest/user) | IMPLEMENTED |
| [WebSocket 与 SDK 事件大全](/api/websocket/events) | IMPLEMENTED |
| [WebSocket 协议详解](/api/websocket/protocol) | IMPLEMENTED |

## 系统架构

| 文档 | 状态 |
| --- | --- |
| [认证架构](/architecture/authentication) | IMPLEMENTED |
| [核心数据流（时序）](/architecture/business-flows) | IMPLEMENTED |
| [数据流与一致性边界](/architecture/data-flow) | IMPLEMENTED |
| [阅后即焚与一次性查看架构](/architecture/ephemeral-message) | PARTIAL |
| [消息与实时架构](/architecture/message-architecture) | IMPLEMENTED |
| [官方账号平台架构](/architecture/official-account) | PARTIAL |
| [RTC 音视频架构](/architecture/rtc-architecture) | PARTIAL |
| [安全架构](/architecture/security) | IMPLEMENTED |
| [服务职责边界](/architecture/service-boundaries) | IMPLEMENTED |
| [对象存储与文件架构](/architecture/storage-architecture) | IMPLEMENTED |
| [AIM 系统总体架构](/architecture/system-overview) | IMPLEMENTED |
| [部署拓扑](/architecture/system-topology) | IMPLEMENTED |

## 客户端

| 文档 | 状态 |
| --- | --- |
| [Android 设计系统与交互](/clients/android/design-system) | PARTIAL |
| [跨平台功能矩阵](/clients/compatibility-matrix) | PARTIAL |
| [与 Android 的功能对齐](/clients/ios/parity) | PARTIAL |

## 数据库

| 文档 | 状态 |
| --- | --- |
| [客户端本地表结构（SDK Core · SQLite / IndexedDB）](/database/client-sqlite) | IMPLEMENTED |
| [服务端表结构逐字段数据字典（静态解析）](/database/data-dictionary) | IMPLEMENTED |
| [数据库迁移指南](/database/migrations) | IMPLEMENTED |
| [数据库概览](/database/overview) | IMPLEMENTED |
| [数据字典（核心表关系与语义）](/database/relationships) | IMPLEMENTED |
| [数据库结构与表关系](/database/schema) | IMPLEMENTED |

## 部署与运维

| 文档 | 状态 |
| --- | --- |
| [Compose 与基础设施服务](/deployment/docker) | IMPLEMENTED |
| [文档站点部署](/deployment/docs-site) | PARTIAL |
| [域名、端口与 TLS](/deployment/domains) | PARTIAL |
| [AIM Server 环境变量覆盖清单](/deployment/environment-variables) | IMPLEMENTED |
| [配置参考](/deployment/environment) | IMPLEMENTED |
| [网络与 RTC](/deployment/network) | PARTIAL |
| [Nginx 统一入口](/deployment/nginx) | IMPLEMENTED |
| [部署总览](/deployment/overview) | IMPLEMENTED |
| [生产环境](/deployment/production) | PARTIAL |
| [升级与回滚](/deployment/upgrade) | IMPLEMENTED |

## 开发与发布

| 文档 | 状态 |
| --- | --- |
| [开发环境、构建与测试](/development/build) | IMPLEMENTED |
| [CI/CD](/development/ci-cd) | IMPLEMENTED |
| [AIM 文档编写标准与治理规则](/development/coding-standards) | IMPLEMENTED |
| [文档模板](/development/doc-templates) | IMPLEMENTED |
| [Git 工作流](/development/git-workflow) | IMPLEMENTED |
| [测试](/development/testing) | IMPLEMENTED |

## examples

| 文档 | 状态 |
| --- | --- |
| [Demo：文件与媒体](/examples/file-media) | IMPLEMENTED |
| [Demo：好友聊天](/examples/friend-chat) | IMPLEMENTED |
| [Demo：群聊](/examples/group-chat) | IMPLEMENTED |
| [Demo：登录与初始化](/examples/login) | IMPLEMENTED |
| [Demo：消息增强](/examples/message-enhancements) | IMPLEMENTED |
| [Demo：多端同步与重连](/examples/multi-device-sync) | IMPLEMENTED |
| [Demo：官方账号](/examples/official-account) | IMPLEMENTED |
| [Demo：RTC 通话](/examples/rtc-call) | IMPLEMENTED |
| [Demo：表情与贴纸](/examples/sticker) | IMPLEMENTED |

## 第三方集成

| 文档 | 状态 |
| --- | --- |
| [Kafka](/integration/kafka) | IMPLEMENTED |
| [LiveKit](/integration/livekit) | PARTIAL |
| [Logto / OIDC](/integration/logto) | IMPLEMENTED |
| [PostgreSQL](/integration/postgresql) | IMPLEMENTED |
| [推送与通知](/integration/push) | PARTIAL |
| [Redis](/integration/redis) | IMPLEMENTED |
| [RustFS 对象存储](/integration/rustfs) | IMPLEMENTED |
| [TLS 与证书](/integration/tls) | IMPLEMENTED |

## 指南

| 文档 | 状态 |
| --- | --- |
| [全站文档清单](/introduction/doc-inventory) | IMPLEMENTED |
| [文档维护与来源追踪](/introduction/doc-maintenance) | IMPLEMENTED |
| [AIM 项目总览](/introduction/overview) | IMPLEMENTED |
| [产品状态与版本现状](/introduction/product-status) | PARTIAL |
| [新成员快速上手](/introduction/quick-start) | PARTIAL |
| [仓库与代码入口](/introduction/repositories) | IMPLEMENTED |
| [术语表](/introduction/terminology) | IMPLEMENTED |

## operations

| 文档 | 状态 |
| --- | --- |
| [备份与恢复](/operations/backup) | PARTIAL |
| [日志](/operations/logging) | IMPLEMENTED |
| [监控与告警](/operations/monitoring) | PARTIAL |
| [故障排查](/operations/troubleshooting) | PARTIAL |

## quality

| 文档 | 状态 |
| --- | --- |
| [AIM 即时通讯弱网与故障注入测试报告](/quality/im-chaos-test-report) | UNKNOWN |
| [AIM 即时通讯核心代码质量与安全审计](/quality/im-code-audit) | UNKNOWN |
| [AIM 即时通讯跨平台功能对照矩阵](/quality/im-cross-platform-matrix) | UNKNOWN |
| [AIM 即时通讯已知问题清单](/quality/im-known-issues) | UNKNOWN |
| [AIM 即时通讯消息生命周期与核心模块](/quality/im-message-lifecycle) | UNKNOWN |
| [AIM 即时通讯多设备同步测试报告](/quality/im-multi-device-test-report) | UNKNOWN |
| [AIM 即时通讯回归测试指南](/quality/im-regression-test-guide) | UNKNOWN |
| [AIM 即时通讯可靠性审计总览](/quality/im-reliability-overview) | UNKNOWN |
| [AIM 即时通讯可靠性多轮测试报告](/quality/im-reliability-test-report) | UNKNOWN |

## 版本与发布

| 文档 | 状态 |
| --- | --- |
| [版本兼容矩阵与 API 快照](/release/compatibility) | PARTIAL |
| [发布流程](/release/release-process) | PARTIAL |

## SDK Core

| 文档 | 状态 |
| --- | --- |
| [SDK Core 公开 API 参考（165 方法逐条）](/sdk/api-reference) | IMPLEMENTED |
| [SDK Core 架构](/sdk/architecture) | IMPLEMENTED |
| [SDK Core 构建与发布](/sdk/build) | PARTIAL |
| [错误处理与并发](/sdk/error-handling) | IMPLEMENTED |
| [事件监听](/sdk/event-listeners) | IMPLEMENTED |
| [文件、媒体与表情](/sdk/files-stickers) | IMPLEMENTED |
| [好友与群组](/sdk/friends-groups) | IMPLEMENTED |
| [初始化与登录](/sdk/initialization) | IMPLEMENTED |
| [SDK 本地存储](/sdk/local-storage) | IMPLEMENTED |
| [消息与会话](/sdk/message) | IMPLEMENTED |
| [SDK Core 概览](/sdk/overview) | IMPLEMENTED |
| [SDK 平台 API 与跨平台对照](/sdk/platforms) | IMPLEMENTED |
| [RTC 与官方账号](/sdk/rtc-official-account) | PARTIAL |
| [SDK 统一协议方法表](/sdk/unified-api) | IMPLEMENTED |

## 服务端

| 文档 | 状态 |
| --- | --- |
| [服务端架构](/server/architecture) | IMPLEMENTED |
| [缓存与 Redis Key 规范](/server/cache) | IMPLEMENTED |
| [配置项](/server/configuration) | IMPLEMENTED |
| [数据库与迁移（服务端视角）](/server/database) | IMPLEMENTED |
| [消息链路与可靠性](/server/messaging) | IMPLEMENTED |
| [服务端概览](/server/overview) | IMPLEMENTED |
| [服务端工程结构](/server/project-structure) | IMPLEMENTED |
| [服务端认证与安全](/server/security) | IMPLEMENTED |
| [服务目录](/server/services) | IMPLEMENTED |
| [服务端测试](/server/testing) | IMPLEMENTED |
| [服务端故障排查](/server/troubleshooting) | PARTIAL |

## 入口文件

| 文件 | 路径 |
| --- | --- |
| 技术决策（ADR）索引 | `adr/index.md` |
| OpenAPI 规范 | `api/openapi/index.md` |
| REST API 总览 | `api/rest/index.md` |
| WebSocket 协议（速查） | `api/websocket/index.md` |
| Android 客户端集成 | `clients/android/index.md` |
| 客户端总览 | `clients/index.md` |
| iOS 客户端集成 | `clients/ios/index.md` |
| Web 客户端集成 | `clients/web/index.md` |
| 开发环境 | `development/index.md` |
| 完整业务 Demo | `examples/index.md` |
| 常见问题 | `faq/index.md` |
| AIM 技术文档中心 | `index.md` |
| 第三方系统集成 | `integration/index.md` |
| 运维与故障排查 | `operations/index.md` |
| docs 目录说明 | `README.md` |
| 版本发布策略与当前版本矩阵 | `release/index.md` |

## 自动同步 reference（不可手改）

| 目录 | 文件数 |
| --- | --- |
| `clients/android/reference/` | 1 |
| `clients/android/reference/docs/` | 10 |
| `clients/android/reference/docs/reports/` | 6 |
| `clients/android/reference/docs/reports/AIM_ANDROID_QR/` | 11 |
| `clients/ios/reference/` | 1 |
| `clients/ios/reference/docs/` | 8 |
| `clients/web/reference/` | 1 |
| `sdk/reference/` | 2 |
| `sdk/reference/docs/` | 18 |
| `sdk/reference/docs/architecture/` | 3 |
| `sdk/reference/docs/platform/` | 10 |
| `sdk/reference/docs/reports/` | 8 |
| `sdk/reference/docs/rtc/` | 4 |
| `sdk/reference/docs/upstream/` | 3 |
| `server/reference/` | 2 |
| `server/reference/docs/` | 19 |
| `server/reference/docs/contrib/` | 35 |
| `server/reference/docs/contributing/` | 3 |
| `server/reference/docs/protocol/` | 2 |
| `server/reference/docs/rtc/` | 2 |
| `server/reference/docs/services/` | 2 |

历史域名/术语可能保留在 reference 原文中；reference 是同步快照，不代表当前规范。

## 历史审计归档

共 83 篇，位于 `docs/audit/**`；仅作历史追溯，状态不代表当前代码。

| 目录 | 文件数 |
| --- | --- |
| `audit/` | 1 |
| `audit/historical/` | 1 |
| `audit/historical/cross-repo/` | 13 |
| `audit/historical/official-account/` | 16 |
| `audit/historical/openim-sdk-core-audit/` | 14 |
| `audit/historical/team-account/` | 11 |
| `audit/historical/v27-code-quality/` | 12 |
| `audit/historical/v27-quality/` | 10 |
| `audit/quality/` | 5 |
