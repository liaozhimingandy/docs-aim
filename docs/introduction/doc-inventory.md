---
title: "全站文档清单"
description: "按一级目录汇总的文档索引，含状态统计与自动同步区文件数，由 scripts/generate-doc-index.mjs 生成"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/**"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 全站文档清单

> 本页由 `node scripts/generate-doc-index.mjs` 生成，请勿手工编辑；文档增删后重新执行即可。

人工维护文档 **172** 篇，自动同步原文 **125** 篇。

## 状态分布（仅统计人工维护文档）

| 状态 | 篇数 |
| --- | --- |
| IMPLEMENTED | 93 |
| PARTIAL | 15 |
| NOT_VERIFIED | 80 |

## 技术决策（ADR）

| 文档 | 状态 |
| --- | --- |
| [ADR-0001：Go SDK Core 与产物分发（AAR / XCFramework）](/adr/decisions/ADR-0001-go-sdk-core-artifacts) | IMPLEMENTED |
| [ADR-0002：统一账户认证与 AIM 用户映射](/adr/decisions/ADR-0002-account-center-identity-mapping) | IMPLEMENTED |
| [ADR-0003：PostgreSQL 存储与 Redis 环境隔离](/adr/decisions/ADR-0003-postgres-redis-env-isolation) | IMPLEMENTED |
| [ADR-0004：RustFS / S3 对象存储与 URL 生成](/adr/decisions/ADR-0004-rustfs-object-storage) | IMPLEMENTED |
| [ADR-0005：Nginx 统一外部入口、端口保留与 LiveKit RTC 边界](/adr/decisions/ADR-0005-nginx-entry-and-ports) | IMPLEMENTED |
| [ADR-0006：官方账号独立主体与阅后即焚生命周期](/adr/decisions/ADR-0006-official-account-and-ephemeral) | IMPLEMENTED |

## API 与协议

| 文档 | 状态 |
| --- | --- |
| [认证与鉴权](/api/authentication) | IMPLEMENTED |
| [错误码总表](/api/errors) | IMPLEMENTED |
| [事件目录（Event Catalog）](/api/events) | IMPLEMENTED |
| [API 总览与通用约定](/api/overview) | IMPLEMENTED |
| [REST API 参考（核心模块）](/api/rest/core) | IMPLEMENTED |
| [REST API 参考（官方账号 / RTC / Sticker / Reaction / 阅后即焚）](/api/rest/official-rtc-sticker) | IMPLEMENTED |
| [REST 路由全表](/api/rest/route-table) | IMPLEMENTED |
| [WebSocket 协议](/api/websocket/protocol) | IMPLEMENTED |

## 系统架构

| 文档 | 状态 |
| --- | --- |
| [认证架构](/architecture/authentication) | IMPLEMENTED |
| [核心数据流（时序）](/architecture/business-flows) | IMPLEMENTED |
| [核心数据流（时序）](/architecture/data-flow) | IMPLEMENTED |
| [官方账号与阅后即焚架构](/architecture/ephemeral-message) | IMPLEMENTED |
| [消息与实时架构](/architecture/message-architecture) | IMPLEMENTED |
| [官方账号与阅后即焚架构](/architecture/official-account) | IMPLEMENTED |
| [RTC 音视频架构](/architecture/rtc-architecture) | IMPLEMENTED |
| [安全架构](/architecture/security) | IMPLEMENTED |
| [服务职责边界](/architecture/service-boundaries) | IMPLEMENTED |
| [对象存储与文件架构](/architecture/storage-architecture) | IMPLEMENTED |
| [AIM 系统总体架构](/architecture/system-overview) | IMPLEMENTED |
| [部署拓扑](/architecture/system-topology) | IMPLEMENTED |

## 历史审计

| 文档 | 状态 |
| --- | --- |
| [AIM_ANDROID_AUDIT](/audit/historical/cross-repo/aim-android-audit) | NOT_VERIFIED |
| [AIM_BUG_FIX_REPORT](/audit/historical/cross-repo/aim-bug-fix-report) | NOT_VERIFIED |
| [AIM 缺陷修复第二轮（审计遗留 4 项）](/audit/historical/cross-repo/aim-bug-fix-round2-report) | NOT_VERIFIED |
| [AIM_CROSS_PLATFORM_TEST_REPORT](/audit/historical/cross-repo/aim-cross-platform-test-report) | NOT_VERIFIED |
| [AIM_DATABASE_AUDIT](/audit/historical/cross-repo/aim-database-audit) | NOT_VERIFIED |
| [AIM_FINAL_QUALITY_REPORT](/audit/historical/cross-repo/aim-final-quality-report) | NOT_VERIFIED |
| [AIM_FULL_CODE_AUDIT（总览）](/audit/historical/cross-repo/aim-full-code-audit) | NOT_VERIFIED |
| [AIM_IOS_AUDIT](/audit/historical/cross-repo/aim-ios-audit) | NOT_VERIFIED |
| [AIM_PERFORMANCE_AUDIT](/audit/historical/cross-repo/aim-performance-audit) | NOT_VERIFIED |
| [AIM_SDK_CORE_AUDIT](/audit/historical/cross-repo/aim-sdk-core-audit) | NOT_VERIFIED |
| [AIM_SECURITY_AUDIT](/audit/historical/cross-repo/aim-security-audit) | NOT_VERIFIED |
| [AIM_SERVER_AUDIT](/audit/historical/cross-repo/aim-server-audit) | NOT_VERIFIED |
| [AIM_WEB_AUDIT](/audit/historical/cross-repo/aim-web-audit) | NOT_VERIFIED |
| [AIM 官方账号平台 HTTP API](/audit/historical/official-account/aim-official-account-api) | NOT_VERIFIED |
| [AIM 官方账号平台（Official Accounts）架构审计](/audit/historical/official-account/aim-official-account-architecture-audit) | NOT_VERIFIED |
| [AIM 官方账号平台数据库设计](/audit/historical/official-account/aim-official-account-database-design) | NOT_VERIFIED |
| [AIM 官方账号平台部署说明](/audit/historical/official-account/aim-official-account-deployment-notes) | NOT_VERIFIED |
| [AIM 官方账号跨端 E2E 报告（E2E）](/audit/historical/official-account/aim-official-account-e2e-report) | NOT_VERIFIED |
| [AIM 官方账号平台实施报告](/audit/historical/official-account/aim-official-account-implementation-report) | NOT_VERIFIED |
| [AIM 官方账号 iOS 构建报告（IOS_BUILD）](/audit/historical/official-account/aim-official-account-ios-build-report) | NOT_VERIFIED |
| [AIM 官方账号 P2 最终报告（P2_FINAL）](/audit/historical/official-account/aim-official-account-p2-final-report) | NOT_VERIFIED |
| [AIM 官方账号 P2 复核审计（REAUDIT）](/audit/historical/official-account/aim-official-account-p2-reaudit) | NOT_VERIFIED |
| [AIM 官方账号平台协议说明（SDK Core ↔ Server）](/audit/historical/official-account/aim-official-account-protocol) | NOT_VERIFIED |
| [AIM 官方账号 Push 接入报告（PUSH_INTEGRATION）](/audit/historical/official-account/aim-official-account-push-integration) | NOT_VERIFIED |
| [AIM 官方账号调度报告（SCHEDULER）](/audit/historical/official-account/aim-official-account-scheduler-report) | NOT_VERIFIED |
| [AIM 官方账号平台安全审计](/audit/historical/official-account/aim-official-account-security-audit) | NOT_VERIFIED |
| [AIM 官方账号安全能力补齐报告（SECURITY_COMPLETION）](/audit/historical/official-account/aim-official-account-security-completion) | NOT_VERIFIED |
| [AIM 官方账号平台测试报告](/audit/historical/official-account/aim-official-account-test-report) | NOT_VERIFIED |
| [官方账号 vs AIM 团队：差异与复用审计](/audit/historical/official-account/aim-official-account-vs-aim-team-audit) | NOT_VERIFIED |
| [OpenIM SDK Core 架构审计：总体结论](/audit/historical/openim-sdk-core-audit/00-overview) | NOT_VERIFIED |
| [01 源码目录与模块结构](/audit/historical/openim-sdk-core-audit/01-source-structure) | NOT_VERIFIED |
| [02 模块依赖关系](/audit/historical/openim-sdk-core-audit/02-module-dependencies) | NOT_VERIFIED |
| [03 SDK 生命周期](/audit/historical/openim-sdk-core-audit/03-lifecycle) | NOT_VERIFIED |
| [04 网络通信架构](/audit/historical/openim-sdk-core-audit/04-network) | NOT_VERIFIED |
| [05 消息系统](/audit/historical/openim-sdk-core-audit/05-message) | NOT_VERIFIED |
| [06 会话、联系人、群组](/audit/historical/openim-sdk-core-audit/06-conversation-contact-group) | NOT_VERIFIED |
| [07 本地存储架构](/audit/historical/openim-sdk-core-audit/07-storage) | NOT_VERIFIED |
| [08 事件系统](/audit/historical/openim-sdk-core-audit/08-event-system) | NOT_VERIFIED |
| [09 跨平台支持](/audit/historical/openim-sdk-core-audit/09-platform-support) | NOT_VERIFIED |
| [10 与 OpenIM Server 的配合关系](/audit/historical/openim-sdk-core-audit/10-server-integration) | NOT_VERIFIED |
| [11 YourIM 架构适配建议](/audit/historical/openim-sdk-core-audit/11-yourim-adaptation) | NOT_VERIFIED |
| [12 风险与问题清单](/audit/historical/openim-sdk-core-audit/12-risks-and-issues) | NOT_VERIFIED |
| [13 许可证审计](/audit/historical/openim-sdk-core-audit/13-license-review) | NOT_VERIFIED |
| [AIM 团队系统账号 — Android 实现（ANDROID IMPLEMENTATION）](/audit/historical/team-account/aim-team-account-android-implementation) | NOT_VERIFIED |
| [AIM 团队系统账号 — 架构设计（ARCHITECTURE）](/audit/historical/team-account/aim-team-account-architecture) | NOT_VERIFIED |
| [AIM 团队系统账号与账号事件通知 — 基线审计（BASELINE AUDIT）](/audit/historical/team-account/aim-team-account-baseline-audit) | NOT_VERIFIED |
| [AIM 团队账号事件协议（EVENT PROTOCOL）](/audit/historical/team-account/aim-team-account-event-protocol) | NOT_VERIFIED |
| [AIM 团队系统账号 — 最终报告（FINAL REPORT）](/audit/historical/team-account/aim-team-account-final-report) | NOT_VERIFIED |
| [AIM 团队系统账号 — iOS 实现（IOS IMPLEMENTATION）](/audit/historical/team-account/aim-team-account-ios-implementation) | NOT_VERIFIED |
| [AIM 团队系统账号 — Push 与 IM 消息协同（PUSH IMPLEMENTATION）](/audit/historical/team-account/aim-team-account-push-implementation) | NOT_VERIFIED |
| [AIM 团队系统账号 — SDK Core 实现（SDK IMPLEMENTATION）](/audit/historical/team-account/aim-team-account-sdk-implementation) | NOT_VERIFIED |
| [AIM 团队系统账号 — 服务端实现（SERVER IMPLEMENTATION）](/audit/historical/team-account/aim-team-account-server-implementation) | NOT_VERIFIED |
| [AIM 团队系统账号 — 测试报告（TEST REPORT）](/audit/historical/team-account/aim-team-account-test-report) | NOT_VERIFIED |
| [AIM 团队系统账号 — Web 实现（WEB IMPLEMENTATION）](/audit/historical/team-account/aim-team-account-web-implementation) | NOT_VERIFIED |
| [AIM Android 代码质量审计](/audit/historical/v27-code-quality/aim-android-code-audit) | NOT_VERIFIED |
| [AIM v27.1.0-beta 代码质量审计基线](/audit/historical/v27-code-quality/aim-code-quality-baseline) | NOT_VERIFIED |
| [AIM 代码质量审计最终报告](/audit/historical/v27-code-quality/aim-code-quality-final-report) | NOT_VERIFIED |
| [AIM 代码质量修复报告](/audit/historical/v27-code-quality/aim-code-quality-fix-report) | NOT_VERIFIED |
| [AIM 跨平台协议一致性审计](/audit/historical/v27-code-quality/aim-cross-platform-consistency-audit) | NOT_VERIFIED |
| [AIM 依赖与构建系统审计](/audit/historical/v27-code-quality/aim-dependency-audit) | NOT_VERIFIED |
| [AIM iOS 代码质量审计](/audit/historical/v27-code-quality/aim-ios-code-audit) | NOT_VERIFIED |
| [AIM SDK Core 代码质量审计](/audit/historical/v27-code-quality/aim-sdk-core-code-audit) | NOT_VERIFIED |
| [AIM 安全审计](/audit/historical/v27-code-quality/aim-security-audit) | NOT_VERIFIED |
| [AIM Server 代码质量审计](/audit/historical/v27-code-quality/aim-server-code-audit) | NOT_VERIFIED |
| [AIM 测试质量审计](/audit/historical/v27-code-quality/aim-test-quality-audit) | NOT_VERIFIED |
| [AIM Web 代码质量审计](/audit/historical/v27-code-quality/aim-web-code-audit) | NOT_VERIFIED |
| [AIM Android 客户端质量审计报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-android-quality-audit) | NOT_VERIFIED |
| [冗余代码与架构治理报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-code-deduplication-and-refactor-report) | NOT_VERIFIED |
| [依赖与安全治理报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-dependency-security-report) | NOT_VERIFIED |
| [AIM iOS 客户端质量审计报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-ios-quality-audit) | NOT_VERIFIED |
| [AIM SDK Core 质量审计报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-sdk-core-quality-audit) | NOT_VERIFIED |
| [AIM Server 质量审计报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-server-quality-audit) | NOT_VERIFIED |
| [AIM v27.1.0-beta 全平台质量治理 · 总体报告（FINAL）](/audit/historical/v27-quality/aim-v27-1-0-beta-quality-final-report) | NOT_VERIFIED |
| [AIM v27.1.0-beta 发布准备报告（Release Readiness）](/audit/historical/v27-quality/aim-v27-1-0-beta-release-readiness) | NOT_VERIFIED |
| [AIM v27.1.0-beta 测试报告](/audit/historical/v27-quality/aim-v27-1-0-beta-test-report) | NOT_VERIFIED |
| [AIM Web 前端质量审计报告（v27.1.0-beta）](/audit/historical/v27-quality/aim-web-quality-audit) | NOT_VERIFIED |
| [文档审计报告](/audit/quality/documentation-audit-report) | NOT_VERIFIED |
| [文档缺口清单](/audit/quality/documentation-gap-register) | NOT_VERIFIED |
| [文档实施报告](/audit/quality/documentation-implementation-report) | NOT_VERIFIED |
| [文档验证报告](/audit/quality/documentation-validation-report) | NOT_VERIFIED |

## 客户端

| 文档 | 状态 |
| --- | --- |
| [设计系统](/clients/android/design-system) | IMPLEMENTED |
| [Android 功能核对与 iOS 对齐（2026-12-23）](/clients/ios/parity) | PARTIAL |

自动同步原文 30 篇，见 `clients/android/reference/docs/`、`clients/android/reference/docs/reports/`、`clients/android/reference/docs/reports/AIM_ANDROID_QR/`、`clients/android/reference/`、`clients/ios/reference/docs/`、`clients/ios/reference/`、`clients/web/reference/`。

## 数据库

| 文档 | 状态 |
| --- | --- |
| [客户端本地表结构（SDK Core · SQLite / IndexedDB）](/database/client-sqlite) | IMPLEMENTED |
| [服务端表结构逐字段数据字典（自动生成）](/database/data-dictionary) | IMPLEMENTED |
| [数据库迁移指南](/database/migrations) | IMPLEMENTED |
| [数据库概览](/database/overview) | IMPLEMENTED |
| [数据字典（核心表逐字段）](/database/relationships) | IMPLEMENTED |
| [数据库结构与表关系](/database/schema) | IMPLEMENTED |

## 部署与运维

| 文档 | 状态 |
| --- | --- |
| [Compose 与基础设施服务](/deployment/docker) | IMPLEMENTED |
| [文档站点部署](/deployment/docs-site) | PARTIAL |
| [域名、端口与 TLS](/deployment/domains) | IMPLEMENTED |
| [配置参考](/deployment/environment) | IMPLEMENTED |
| [网络与 RTC](/deployment/network) | IMPLEMENTED |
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

## 常见问题

## 第三方集成

| 文档 | 状态 |
| --- | --- |
| [Kafka](/integration/kafka) | IMPLEMENTED |
| [LiveKit](/integration/livekit) | IMPLEMENTED |
| [Logto / OIDC](/integration/logto) | IMPLEMENTED |
| [PostgreSQL](/integration/postgresql) | IMPLEMENTED |
| [推送与通知](/integration/push) | PARTIAL |
| [Redis](/integration/redis) | IMPLEMENTED |
| [RustFS 对象存储](/integration/rustfs) | IMPLEMENTED |
| [TLS 与证书](/integration/tls) | IMPLEMENTED |

## 指南

| 文档 | 状态 |
| --- | --- |
| [文档维护与来源追踪](/introduction/doc-maintenance) | IMPLEMENTED |
| [AIM 项目总览](/introduction/overview) | IMPLEMENTED |
| [AIM 产品总览](/introduction/product-status) | IMPLEMENTED |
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

## release

| 文档 | 状态 |
| --- | --- |
| [AIM V1 兼容性矩阵（AIM_V1_COMPATIBILITY_MATRIX）](/release/compatibility) | IMPLEMENTED |
| [发布流程](/release/release-process) | PARTIAL |

## SDK Core

| 文档 | 状态 |
| --- | --- |
| [SDK API 参考](/sdk/api-reference) | PARTIAL |
| [SDK Core 架构](/sdk/architecture) | IMPLEMENTED |
| [SDK 构建产物与集成](/sdk/build) | IMPLEMENTED |
| [错误处理与并发](/sdk/error-handling) | IMPLEMENTED |
| [事件监听](/sdk/event-listeners) | IMPLEMENTED |
| [文件、媒体与表情](/sdk/files-stickers) | IMPLEMENTED |
| [好友与群组](/sdk/friends-groups) | IMPLEMENTED |
| [初始化与登录](/sdk/initialization) | IMPLEMENTED |
| [SDK 本地存储](/sdk/local-storage) | IMPLEMENTED |
| [消息与会话](/sdk/message) | IMPLEMENTED |
| [SDK Core 概览](/sdk/overview) | IMPLEMENTED |
| [RTC 与官方账号](/sdk/rtc-official-account) | IMPLEMENTED |

自动同步原文 40 篇，见 `sdk/reference/docs/`、`sdk/reference/docs/architecture/`、`sdk/reference/docs/platform/`、`sdk/reference/docs/reports/`、`sdk/reference/docs/rtc/`、`sdk/reference/docs/upstream/`、`sdk/reference/`。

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

自动同步原文 55 篇，见 `server/reference/docs/`、`server/reference/docs/contrib/`、`server/reference/docs/contributing/`、`server/reference/docs/protocol/`、`server/reference/docs/rtc/`、`server/reference/docs/services/`、`server/reference/`。
