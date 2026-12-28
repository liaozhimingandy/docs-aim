---
title: "ADR-0006：官方账号独立主体与阅后即焚生命周期"
description: "状态：已接受 - 日期：2026-12-28 - 决策归属：架构 / Server"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/adr/ADR-0006-official-account-and-ephemeral.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：已接受
- 日期：2026-12-28
- 决策归属：架构 / Server

## 背景与问题

两个需求同时出现：

1. 要有一个面向全体的"AIM 团队"系统账号，在注册、登录、异常登录时**必达**通知；
2. 要有一个可运营的官方账号平台（企业/品牌/媒体/机构），用户**可关注、可取关、可屏蔽**。

若把两者做成一个东西，安全通知会随"取关/屏蔽"而丢失；若各自造一套消息链路，则重复实现 IM 会话、Push、幂等。

## 决策

1. **底层复用**：官方账号复用 IM 身份（`im_user`）、会话、Push、幂等台账。
2. **上层分离**：受众（关注表）、审核、限流、可屏蔽性独立实现。`im_official_account_follower` 只被 `official_account.go` / `official_content.go` 读取；AIM 团队通知链路**不读关注表**。
3. 广播只记**投递台账**，不承诺已读：`im_official_account_broadcast_delivery`，状态 `PENDING → SENDING → DELIVERED/FAILED/SKIPPED`，10 分钟租约防并发重复。
4. 取关即停：`Unfollow` 把该用户在该账号下所有 `PENDING` 置 `SKIPPED(last_error='unfollowed')`。
5. 阅后即焚采用**服务端权威生命周期**：`im_message_lifecycle`（策略）+ `im_message_lifecycle_receipt`（已读计时）+ `im_view_once_payload`（一次性保险箱），覆盖离线消息、Push、多设备同步与本地缓存清理。

## 选择原因

- 复用 IM 底座避免第二套消息系统；
- 分离关注表保证安全通知不可被"取关"绕过；
- 台账式广播可幂等、可续跑、可审计；
- 生命周期服务端权威，客户端无法延长，满足合规预期。

## 考虑过的替代方案

| 方案 | 否决原因 |
| --- | --- |
| 官方账号 = 普通群 | 无法做审核、能力位、限流、关注关系 |
| 安全通知也走关注关系 | 取关即失去告警，不可接受 |
| 广播即发即忘（不记台账） | 无法重试、无法统计、并发会重复推送（已发生过） |
| 客户端本地计时销毁 | 可被绕过，多设备不一致 |

## 优缺点

- 优点：一套底座两种形态；广播可靠；销毁权威。
- 缺点：`u_aim_team` 同时是系统账号与 `oa_aim_team` 主体，存在双身份耦合（P3 拆分建议）；广播为分钟级 drain，超大规模关注者下发有延迟。

## 实施状态

IMPLEMENTED（Server）。证据：迁移 `0033`/`0035`/`0036`、`/official/*` 43 个端点、`/msg/ephemeral/*` 7 个端点、cron `drainOfficialBroadcasts`/`publishOfficialScheduledPosts`/`expireOfficialVerifications`、测试 `TestOfficialBuiltinAccounts` 与 E2E 场景 D/5b。

客户端：Android/Web 已接入；iOS 页面代码存在但未编译验证（PARTIAL）。

## 后续调整条件

拆分 `u_aim_team` 双身份、或引入广播优先级队列时，新增 ADR。