---
title: "AIM_FULL_CODE_AUDIT（总览）"
description: "日期：2026-12-26 审计人：AIM 工程审计（MainAgent） 基线：server feat/ephemeral-messages@a33f0ba、sdk main@ce4e70f、android main@37a150f、ios main@2403f5b、web m"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_FULL_CODE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


日期：2026-12-26　审计人：AIM 工程审计（MainAgent）
基线：server `feat/ephemeral-messages@a33f0ba`、sdk `main@ce4e70f`、android `main@37a150f`、ios `main@2403f5b`、web `main@c98e5d1`

## 0. 结论先行

**AIM_FULL_SYSTEM_AUDIT_PARTIAL**

* 本轮**没有**做成「全系统 5 仓 + 12 文档 + 全平台构建回归」的完整交付。真实完成的是：Server（含阅后即焚）与数据库的深度审计 + 5 个确认缺陷的真实修复 + 真实测试；SDK Core / Android 做了目标性检查 + 1 个性能修复并编译验证；iOS 与 Web 只做了静态抽查，**未构建、未跑测试**。
* 不把静态检查当运行成功，不把 Server 单测当跨端 E2E。下面每一节都标明「已验证 / 未验证」。

## 1. 问题统计

| 级别 | 发现 | 已修复 | 未修复 |
|---|---|---|---|
| P0 | 0 | 0 | 0 |
| P1 | 3 | 2 | 1 |
| P2 | 4 | 2 | 2 |
| P3 | 2 | 1 | 1 |
| 合计 | 9 | 5 | 4 |

未修复的 4 项及原因见 `AIM_BUG_FIX_REPORT.md` §4。

## 2. 审计覆盖度（诚实标注）

| 区域 | 覆盖度 | 依据 |
|---|---|---|
| Server 消息/生命周期/存储层 | **深** | 逐函数读代码 + 真实 PG 集成测试 |
| Server 迁移 | **深** | 空库全量执行 47 表 / 30 迁移 |
| Server RTC / LiveKit | **浅** | 只看配置与 Token 签发路径，未跑通话 |
| SDK Core | **中** | TLS 断言、Kafka TLS 开关、仓库干净度 |
| Android | **中** | AAR 边界、协程/网络用法 grep + 编译验证 |
| iOS | **浅** | 仅目录与 CI 工作流阅读，未构建 |
| Web | **中** | seq/Number、token 存储与传输、XSS 注入面 grep |
| 跨端 E2E | **未做** | 需要可运行的三端环境 |

## 3. 关键结论（按风险排序）

1. **阅后即焚曾存在跨会话越权取正文**（P1，已修）：`/msg/ephemeral/open_view_once` 只校验了「调用者是请求里那个会话的成员」，没有校验「message 属于该会话」。修法见 `AIM_SERVER_AUDIT.md` SER-01。
2. **阅后即焚曾消耗发送方自己的一次性额度**（P1，已修）：自己发的图自己只能看一次，属于明显功能缺陷。
3. **Web 端 seq 用 JS Number 承载**（P1，未修）：`AIMClient.ts:650`，当前值域安全，但违反「大整数必须用字符串」的既定规则，属于需要修的类型契约问题。
4. **Web 端 IM Token 走 URL query 且落 localStorage**（P2，未修）：`AIMClient.ts:127` / `:171`。
5. **Android 每次打开视频新建 OkHttpClient**（P3，已修）。

## 4. 架构健康度判断

* Server 分层基本干净：`internal/api`（协议与鉴权）→ `internal/rpc`（业务）→ `pkg/common/storage`（存储）。**已确认没有任何一次 api 层直接写 SQL**，存储访问集中在 `pkg/common/storage/database/pg`。
* 存储层 `UpdateByMap` 系列用 `buildSet` + 列白名单拼 SQL（`conversation.go:80-106`、`user.go:60`、`friend.go:216`），**未发现 SQL 注入**：拼接的只有白名单列名，值全部走 `$n` 参数。
* 消息链路的「Redis 预分配 seq + PG 高水位兜底 + Kafka 落库 + 幂等表」这条主干是健康的，本轮没有发现 seq 回退/跳号的证据。
* 主要架构性负债：阅后即焚的生命周期索引行与消息行**不在同一事务**（已用 `ex` 作为权威 + 重建任务兜底，见 DESIGN 文档 §5）。

## 5. 本轮 Git 状态

| 仓库 | 分支 | HEAD | 工作区 |
|---|---|---|---|
| aim-server | `feat/ephemeral-messages` | `a1812a2`（已推送） | 干净（仅 2 个历史 .env.bak 未跟踪文件） |
| chat (Android) | `fix/audit-video-http-client` | `d873a4e`（已推送） | 干净（`core/aim-sdk/libs/aim-sdk-release.aar` 历史替换保留） |
| aim-core-sdk | `main` | `ce4e70f` | 干净，本轮**未改动** |
| chat-ios | `main` | `2403f5b` | 干净，本轮**未改动** |
| aim-web（云主机） | `main` | `c98e5d1` | 干净，本轮**未改动** |

没有执行 `reset --hard` / `clean -fd`，没有动 main，没有部署，没有连接生产库。
