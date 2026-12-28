---
title: "审计与质量报告"
description: "AIM 历史审计、v27 质量报告与文档治理报告的索引；说明如何使用这些报告而不被其结论误导"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/audit/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 审计与质量报告

## 1. 边界：报告不等于现状

审计报告记录的是**当时**的代码状态。阅读前先确认三件事：

1. 报告里的问题**是否已经修复**（看报告日期与对应修复记录）；
2. 报告里的“计划”是否**已经实现**（不要当成现状）；
3. 涉及协议、表结构、端口的结论，以 [REST 路由全表](/api/rest/route-table)、[数据库概览](/database/overview) 等当前代码生成的文档为准。

正式实现写在 `docs/<领域>/` 下；这里只做历史档案。

## 2. 分区

| 分区 | 内容 | 定位 |
| --- | --- | --- |
| `quality/` | 文档治理类报告（审计、缺口登记、实施与校验） | 文档体系自身的问题 |
| `historical/cross-repo/` | 13 份跨仓库审计（Android / iOS / Web / Server / SDK / 数据库 / 安全 / 性能 / 全量代码 / 缺陷修复） | 横向体检 |
| `historical/v27-code-quality/` | 12 份 v27.1.0-beta 代码质量报告 | 封版治理 |
| `historical/v27-quality/` | 10 份 v27.1.0-beta 质量报告（含发布就绪、测试报告） | 封版验收 |
| `historical/official-account/` | 16 份官方账号平台报告 | 专项 |
| `historical/team-account/` | 11 份 AIM 团队账号通知报告 | 专项 |
| `historical/openim-sdk-core-audit/` | 14 份上游 SDK 审计 | 历史参考，**不作为实现依据** |

## 3. 已知结论（已经成为正式实现的部分）

| 报告主题 | 已经落到正式文档的位置 |
| --- | --- |
| ID 体系（UUIDv7 / user_name / 会话复合键） | [术语表](/introduction/terminology)、[数据库概览](/database/overview) |
| 对象存储只放对象（表情迁出本地盘） | [RustFS](/integration/rustfs)、[文件与表情](/sdk/files-stickers) |
| 端口与入口（10001 / 四域名 / 自签 CA） | [部署拓扑](/architecture/system-topology)、[TLS](/integration/tls) |
| 官方账号独立主体 | [官方账号平台](/architecture/official-account)、[RTC 与官方账号](/sdk/rtc-official-account) |
| 阅后即焚全链路 | [阅后即焚](/architecture/ephemeral-message) |

## 4. 仍在生效的风险（不要以为已解决）

| 风险 | 现状 |
| --- | --- |
| `msg_idempotency` 残留 `RESERVED` 无自动回收 | 未修复，见 [消息链路](/server/messaging) |
| Seq 水位记录缺失需人工介入 | 未修复 |
| 恢复演练未在生产执行 | 未验证，见 [备份与恢复](/operations/backup) |
| iOS 部分功能仍在补齐 | 见 [与 Android 对齐](/clients/ios/parity) |

## 5. 使用建议

- 找历史决策原因 → 先看 [ADR](/adr/)，再看对应审计报告。
- 找某端的历史问题清单 → 进 `historical/cross-repo/` 对应端报告。
- 报告与当前代码冲突 → 以代码为准，并在报告顶部补一行“已被 <文档> 取代”。