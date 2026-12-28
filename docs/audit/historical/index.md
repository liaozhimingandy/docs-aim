---
title: "历史审计报告"
description: "五组历史报告的总索引：跨仓库审计、v27 代码质量、v27 质量验收、官方账号、团队账号，以及上游 SDK 审计"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/audit/historical/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 历史审计报告

> 这些报告按原始内容归集，**结论停在报告出具时**。引用前先确认问题是否已修复。

## 1. 跨仓库审计（13 份）

`cross-repo/`

| 报告 | 主题 |
| --- | --- |
| [Android 审计](./cross-repo/aim-android-audit) | 客户端结构与实现问题 |
| [iOS 审计](./cross-repo/aim-ios-audit) | 客户端结构与实现问题 |
| [Web 审计](./cross-repo/aim-web-audit) | 网页端结构与实现问题 |
| [Server 审计](./cross-repo/aim-server-audit) | 服务端结构与实现问题 |
| [SDK Core 审计](./cross-repo/aim-sdk-core-audit) | 内核结构与实现问题 |
| [数据库审计](./cross-repo/aim-database-audit) | 表结构、索引、迁移 |
| [安全审计](./cross-repo/aim-security-audit) | 认证、鉴权、密钥 |
| [性能审计](./cross-repo/aim-performance-audit) | 热点与容量 |
| [全量代码审计](./cross-repo/aim-full-code-audit) | 横向汇总 |
| [缺陷修复报告](./cross-repo/aim-bug-fix-report) / [第二轮](./cross-repo/aim-bug-fix-round2-report) | 修复过程 |
| [跨平台测试报告](./cross-repo/aim-cross-platform-test-report) | 三端一致性 |
| [最终质量报告](./cross-repo/aim-final-quality-report) | 收口结论 |

## 2. v27.1.0-beta 代码质量（12 份）

`v27-code-quality/`：各端质量审计与封版前的代码治理记录。

## 3. v27.1.0-beta 质量验收（10 份）

`v27-quality/`：各端质量审计、依赖安全、去重重构、测试报告、发布就绪评估、封版质量终报。

## 4. 专项报告

| 分区 | 数量 | 主题 |
| --- | --- | --- |
| `official-account/` | 16 | 官方账号平台：表结构、API、权限、广播、跨端接入 |
| `team-account/` | 11 | AIM 团队账号：通知触发、SDK 解析、Android/Web 接入 |

## 5. 上游 SDK 审计（14 份，历史参考）

`openim-sdk-core-audit/` 是对 OpenIM 上游内核的分析（生命周期、网络、消息、存储、事件、平台支持、风险、许可证）。

::: warning 不作为实现依据
AIM 已**不再引入 OpenIM 上游依赖**。这组报告只用于理解设计取舍与历史迁移原因，不能用来反推当前实现。
:::