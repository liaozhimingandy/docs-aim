---
title: "官方账号平台架构"
description: "官方账号独立主体、内置账号、关注与广播台账、审核限流与各端实现证据"
status: PARTIAL
source:
  repository: aim-server
  path: "pkg/officialaccount/、migrations/0033-0036、internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# 官方账号平台架构

> Server 侧主体、关注、内容、广播与迁移已实现；各客户端存在未提交/未编译修改，整体按代码入口与验证程度标为 **PARTIAL**。

## 1. 官方账号是独立业务主体

官方账号不是好友，也不是普通群。它拥有独立表族（`im_official_account*` 共 12 张，迁移 `0033`/`0034`/`0036`）与能力位（`capabilities` JSONB）：

`post`、`broadcast`、`direct_message`、`auto_reply`、`menu`、`service_team`、`open_api`、`analytics`。

权限判断只看 `capabilities` + 成员角色，不依据 `category` 硬编码。

## 2. 内置账号

| 官方账号 ID | IM 身份 | sort_weight | broadcast | 迁移来源 |
| --- | --- | --- | --- | --- |
| `oa_aim_team` | `u_aim_team` | 1000 | 是 | `0033` |
| `oa_aim_security` | `u_aim_security` | 900 | 是 | `0035` |
| `oa_aim_product` | `u_aim_product` | 800 | 是 | `0035` |
| `oa_aim_help` | `u_aim_help` | 700 | 否 | `0035` |

迁移 `0035` 幂等；内置账号头像当前为空串（待产品确认）。

## 3. 关注与广播

```mermaid
flowchart LR
  F["follow"] --> T["im_official_account_follower"]
  T --> B["broadcast/create"]
  B --> P["preview：total_targets"]
  P --> S["broadcast/start：生成台账 PENDING"]
  S --> D["crontask drain"]
  D --> C{"claim PENDING → SENDING（10 分钟租约）"}
  C --> OK["DELIVERED"]
  C --> NG["FAILED（attempts+1）"]
  U["unfollow"] --> SK["该用户 PENDING → SKIPPED(unfollowed)"]
```

投递台账 `im_official_account_broadcast_delivery` 主键 `(broadcast_id, user_id)`，状态 `PENDING/SENDING/DELIVERED/FAILED/SKIPPED`，迁移 `0036` 增加 `SENDING` 在途态与租约字段。

## 4. 审核、定时与限流

- 内容状态：草稿 → 待审 → 已发布/已驳回/已撤回；`/official/admin/post/review` 管理员审核。
- 定时发布：`/official/post/schedule`、`/cancel_schedule`。
- 认证过期：`expireOfficialVerifications`。
- 限流默认值（env 可覆盖 `AIM_OA_RL_<SCOPE>_LIMIT/_WINDOW`）：follow 30/min、official_msg 60/min、post_create 30/h、post_publish 60/h、broadcast_new 10/h、broadcast_send 10/h、notify 20/h。
- 错误码：`1951` 参数非法、`1952` 限流、`1953` 审核未通过/待审核（以代码注释为准）。

## 5. 与 AIM 团队系统通知的分工

| 维度 | AIM 团队（系统账号） | 官方账号 |
| --- | --- | --- |
| 目的 | 安全/账户事件必达通知 | 内容发布与运营 |
| 受众 | 全量用户 | 主动关注者 |
| 数据来源 | `account.*` 事件 | post / broadcast |
| 是否读关注表 | 不读 | 读 |

取关官方账号不会丢失安全告警。`u_aim_team` 同时充当系统账号与 `oa_aim_team` 主体，属待评估的耦合点。

## 6. 各端证据状态

| 层 | 状态 | 证据/限制 |
| --- | --- | --- |
| Server | IMPLEMENTED | 43 条 `/official` 路由与迁移 0033–0036 |
| SDK Core | IMPLEMENTED（代码/golden） | `aim_sdk/official.go`、golden 165/152；本轮未复跑全部测试 |
| Android | PARTIAL | 代码入口与 AAR 存在，未重新构建/真机验证 |
| iOS | PARTIAL | `ChatIOS/Features/Official/` 为未提交修改，未 Xcode 编译 |
| Web | PARTIAL | `src/features/official/` 未提交，WASM build-info 旧提交 |

## 7. 相关文档

[API 专项接口](/api/rest/official-rtc-sticker) · [阅后即焚架构](./ephemeral-message) · [ADR-0006](/adr/decisions/ADR-0006-official-account-and-ephemeral) · [数据库概览](/database/overview)
