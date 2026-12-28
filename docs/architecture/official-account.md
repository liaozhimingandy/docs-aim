---
title: "官方账号与阅后即焚架构"
description: "官方账号**不是好友**，也不是普通群。它有自己的表族（im_official_account* 共 14 张）与能力位。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/OFFICIAL_ACCOUNT_AND_EPHEMERAL_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（Server 侧）；iOS UI 为 PARTIAL
> 适用范围：官方账号开发、内容运营、合规评审
> 最后更新时间：2026-12-28

## 1. 官方账号是独立业务主体

官方账号**不是好友**，也不是普通群。它有自己的表族（`im_official_account*` 共 14 张）与能力位。

| 能力常量 | 含义 |
| --- | --- |
| `post` | 发布图文内容 |
| `broadcast` | 向关注者群发 |
| `direct_message` | 可被用户私信 |
| `auto_reply` | 自动回复 |
| `menu` | 自定义菜单 |
| `service_team` | 多人客服 |
| `open_api` | 开放接口 |
| `analytics` | 数据统计 |

## 2. 内置账号（迁移真实数据）

| 官方账号 ID | IM 身份 | sort_weight | broadcast | 来源 |
| --- | --- | --- | --- | --- |
| `oa_aim_team` | `u_aim_team` | 1000 | ✓ | 迁移 `0033` |
| `oa_aim_security` | `u_aim_security` | 900 | ✓ | 迁移 `0035` |
| `oa_aim_product` | `u_aim_product` | 800 | ✓ | 迁移 `0035` |
| `oa_aim_help` | `u_aim_help` | 700 | **无** | 迁移 `0035` |

均为 PLATFORM / VERIFIED / ACTIVE，带 OWNER 成员行；`0035` 幂等（可重复执行）。头像 `avatar_url` 当前为空串（待产品确认，见缺口清单）。

## 3. 关注与广播

```mermaid
flowchart LR
  F["follow"] --> T["im_official_account_follower"]
  T --> B["broadcast/create"]
  B --> P["preview：total_targets"]
  P --> S["broadcast/start：生成台账 PENDING"]
  S --> D["crontask 每分钟 drain"]
  D --> C{"claim PENDING → SENDING（10 分钟租约）"}
  C --> OK["DELIVERED"]
  C --> NG["FAILED（attempts+1）"]
  U["unfollow"] --> SK["该用户 PENDING → SKIPPED(unfollowed)"]
```

投递台账 `im_official_account_broadcast_delivery`：主键 `(broadcast_id, user_id)`，状态 `PENDING/SENDING/DELIVERED/FAILED/SKIPPED`，字段 `attempts`、`last_error`、`delivered_at`、`created_at`、`updated_at`。

已修复缺陷（本轮）：此前 `claimDeliveryBatch` 只 `attempts+1` 而状态仍 PENDING，导致并发重复推送 → 迁移 `0036` 引入 `SENDING` 在途态 + 租约，回归测试 `TestClaimDeliveryBatchNoDoubleClaim` 已编写（执行受 Docker 阻塞）。

## 4. 审核与限流

- 内容状态：草稿 → 待审 → 已发布 / 已驳回 / 已撤回；`/official/admin/post/review` 管理员审核。
- 定时发布：`/official/post/schedule`、`/cancel_schedule`，由 `publishOfficialScheduledPosts` 每分钟执行。
- 认证过期：`expireOfficialVerifications` 每 5 分钟。
- 限流默认值（env 可覆盖 `AIM_OA_RL_<SCOPE>_LIMIT/_WINDOW`）：

| 作用域 | 默认 |
| --- | --- |
| follow | 30/min |
| official_msg | 60/min |
| post_create | 30/h |
| post_publish | 60/h |
| broadcast_new | 10/h |
| broadcast_send | 10/h |
| notify | 20/h |

错误码：`1951` 参数非法、`1952` 触发限流、`1953` 审核未通过（见 [../api/ERROR_CODES.md](../api/errors)）。

## 5. 与 AIM 团队通知的分工（重要）

| 维度 | AIM 团队（系统账号） | 官方账号 |
| --- | --- | --- |
| 目的 | 安全/账户事件必达通知 | 内容发布与运营 |
| 受众 | 全量用户 | 主动关注者 |
| 是否可屏蔽 | 不可（安全通知） | 可（取关即停） |
| 数据来源 | `account.*` 事件 | post / broadcast |
| 是否读关注表 | **不读** | 读 |

因此：用户取关任何官方账号，**不会**丢失安全告警。唯一耦合点是 `u_aim_team` 同时充当系统账号与 `oa_aim_team` 的主体，属 P3 拆分建议（见审计报告）。

## 6. 阅后即焚 / 一次性查看

| 表 | 作用 |
| --- | --- |
| `im_message_lifecycle` | 每条消息的生命周期策略（TTL、最大查看次数、触发方式） |
| `im_message_lifecycle_receipt` | 每个接收者的已读/查看回执（计时起点） |
| `im_conversation_lifecycle_policy` | 会话级默认策略 |
| `im_media_view_once` | 媒体一次性查看状态 |
| `im_view_once_payload` | 一次性查看内容保险箱 |

端点（`/msg/ephemeral` 组 7 个）：`get_policy`、`set_policy`、`read`、`get_status`、`open_view_once`、`view_once_status`。

语义约束：

- 已读即开始计时（或达次数上限），销毁后内容不可恢复，服务端与客户端缓存都必须清理。
- 断网/多设备场景靠服务端权威状态收敛，客户端不得自行延长生命周期。
- 生命周期状态参与离线消息、Push、多设备同步，任何新增通道都必须尊重该状态。

## 7. 相关文档

[../api/REST_API_OFFICIAL_RTC_STICKER.md](../api/rest/official-rtc-sticker) · [../database/DATA_DICTIONARY.md](../database/relationships) · [adr/ADR-0006-official-account-and-ephemeral.md](../adr/decisions/ADR-0006-official-account-and-ephemeral)