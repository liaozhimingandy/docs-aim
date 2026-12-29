---
title: "技术决策（ADR）索引"
description: "AIM 关键技术决策索引：SDK 产物、账号映射、环境隔离、对象存储、入口与端口、官方账号与阅后即焚、SDK CI 分支策略"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/adr/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-29
---

# 技术决策（ADR）索引

ADR 记录**为什么这么做**。想快速了解“代码为什么长这样”，从这里进；想了解“现在是什么样”，去对应领域文档。

| 编号 | 决策 | 关键约束 | 关联文档 |
| --- | --- | --- | --- |
| [ADR-0001](./decisions/ADR-0001-go-sdk-core-artifacts) | Go SDK Core 与产物分发（AAR / XCFramework） | 客户端只消费 CI 产物，不得本地打包；三端版本必须一致 | [SDK 概览](/sdk/overview)、[构建与产物](/sdk/build) |
| [ADR-0002](./decisions/ADR-0002-account-center-identity-mapping) | 统一账户认证与 AIM 用户映射 | `account_id` 只能服务端换取；`user_id` 与 `user_name` 分离 | [认证与鉴权](/api/authentication)、[Logto](/integration/logto) |
| [ADR-0003](./decisions/ADR-0003-postgres-redis-env-isolation) | PostgreSQL 存储与 Redis 环境隔离 | 禁止跨环境共库；Redis 键必须带 `aim:{env}:` 前缀 | [缓存与 Redis](/server/cache)、[PostgreSQL](/integration/postgresql) |
| [ADR-0004](./decisions/ADR-0004-rustfs-object-storage) | RustFS / S3 对象存储与 URL 生成 | 桶名绑定项目名；域名与桶解耦；客户端直传 | [RustFS](/integration/rustfs)、[存储架构](/architecture/storage-architecture) |
| [ADR-0005](./decisions/ADR-0005-nginx-entry-and-ports) | Nginx 统一入口、端口保留与 LiveKit RTC 边界 | 10001 固定；四域名统一入口；媒体不走 HTTP 反代 | [部署拓扑](/architecture/system-topology)、[Nginx](/deployment/nginx) |
| [ADR-0006](./decisions/ADR-0006-official-account-and-ephemeral) | 官方账号独立主体与阅后即焚生命周期 | 官方账号与好友分离；焚毁策略覆盖多端与离线 | [官方账号平台](/architecture/official-account)、[阅后即焚](/architecture/ephemeral-message) |
| [ADR-0007](./decisions/ADR-0007-sdk-ci-branch-policy) | SDK CI 分支策略与当前 Workflow 冲突 | 应由 SDK 专用分支触发；当前 `main/develop` 触发冲突，未修改 workflow | [SDK 构建](/sdk/build)、[CI/CD](/development/ci-cd) |

## 写法约定

1. 一个 ADR 只记一个决策，标题写"决定什么"而不是"讨论什么"。
2. 必须写清**背景、备选方案、选择理由、后果（含代价）**。
3. 决策被推翻时**不要改原文**，新增一条并把旧的标 `DEPRECATED`，写明取代它的 ADR。
4. 涉及不可回滚的改动（迁移、密钥、协议）必须有 ADR。

## 待补的决策（登记）

| 主题 | 状态 |
| --- | --- |
| 消息检索下沉到 SDK（`im.search`）的边界 | 待补 |
| 位置消息不依赖商业地图 SDK 的实现取舍 | 待补 |
| Web 端能力裁剪（不开放表情市场） | 待补 |