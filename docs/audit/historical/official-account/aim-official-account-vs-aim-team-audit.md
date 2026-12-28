---
title: "官方账号 vs AIM 团队：差异与复用审计"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_VS_AIM_TEAM_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 审计对象：`aim-server` @ `feat/ephemeral-messages`（工作区未提交官方账号实现）
> 审计方式：读代码 + 读迁移 + 跑测试（不是凭文档推断）
> 结论一句话：**两者共用同一套 IM 身份与 Push 通道，但业务模型必须保持两套**；`u_aim_team` 同时承担「团队安全通知账号」和「官方账号 `oa_aim_team` 的传输身份」，这个双重身份是唯一需要长期盯住的耦合点。

---

## 1. 两者到底是什么

| 维度 | AIM 团队（`u_aim_team`） | 官方账号平台（`im_official_account`） |
| --- | --- | --- |
| 代码位置 | 迁移 `0031_aim_team_notifications.sql`、`internal/rpc/msg/verify.go`（`isAimTeamServerMsg`） | 迁移 `0033/0034/0035`、`pkg/officialaccount/`、`internal/api/official_*.go` |
| 数量 | 全局唯一 1 个 | 多账号（当前预置 4 个：`oa_aim_team`、`oa_aim_security`、`oa_aim_product`、`oa_aim_help`） |
| 形象 | 系统通知账号（`app_manager_level=3`，`ex.is_system=true`） | 带认证/分类/简介/能力的业务主体，有自己的主页与关注关系 |
| 内容载体 | 不落内容表，直接发 IM 消息（服务端代发） | `im_official_account_post`（有草稿/审核/定时/下架状态） |
| 受众 | 事件的**当事用户本人**（1 对 1，如异地登录告警） | **关注者集合**（1 对 N，或全量广播） |
| 台账 | `im_account_event`（`event_id` 主键，180 天） | `im_official_account_broadcast_delivery`（`broadcast_id+user_id` 唯一键） |
| 用户可屏蔽 | **否**（安全事件，必须送达） | 是（可取消关注、可关普通动态通知） |
| 是否需审核 | 否（系统模板消息） | 是（`im_official_account_post.status` 走审核/下架） |
| 是否受限流约束 | 否 | 是（`AIM_OA_RL_*`，1952 错误码） |
| 认证有效期 | 无（永久系统账号） | 有（`verified_expire_at`，cron `expireOfficialVerifications` 权威判定） |

## 2. 已经复用的部分（不需要再建一套）

1. **IM 身份与对话链路**：两者都是真实 `im_user` 行，走同一套会话、未读、多端同步、历史消息。官方账号私聊不需要新协议。
2. **Push 通道**：`internal/officialpush` 只做「事件 → 目标用户 → 幂等台账 → 调用既有 Push Provider」，不新建推送服务。
3. **幂等台账模式**：`im_account_event.event_id` 的确定性 ID 思路被官方广播完整沿用为 `(broadcast_id, user_id)` 唯一键——重试不会重复通知。
4. **服务端代发校验**：`isAimTeamServerMsg` 仍是 `u_aim_team` 发消息的唯一合法入口，官方账号工作人员**不能**借这个口子绕过关注/审核。
5. **`oa_aim_team` 预置**：迁移 `0033` 已把 AIM 团队本身注册成一个 PLATFORM 型官方账号（`sort_weight=1000`、`recommended=true`），所以「AIM 团队」在客户端既能作为系统通知会话，也能被搜索、被关注、有自己的主页。

## 3. 明确不能合并的部分

| 若强行合并会怎样 | 说明 |
| --- | --- |
| 安全通知被营销开关屏蔽 | 团队通知是账号安全事件（异地登录、设备剔除），一旦并入「官方动态通知偏好」，用户关掉营销通知就收不到告警。 |
| 取关即失联 | 官方广播按关注关系投递；团队通知是点对点。合并后用户取关 `oa_aim_team` 会连带收不到安全通知。 |
| 广播绕过审核 | 团队通知是系统模板，不经审核；官方内容必须过审核/下架状态机。 |
| 频率限制互相污染 | 官方广播有 10/h 的创建与发送限流；团队告警不能被限流吞掉。 |

**代码层已确认隔离**：`im_official_account_follower` 只在 `internal/api/official_account.go`、`official_content.go`（及测试）中被查询；团队通知链路 `internal/rpc/msg` 完全不读关注表，也不经过 `pkg/officialaccount` 的限流与审核闸门。

## 4. 唯一需要长期盯住的耦合点：`u_aim_team` 的双重身份

```
u_aim_team  ──┬── 系统通知账号（app_manager_level=3，走 im_account_event，不可屏蔽）
              └── oa_aim_team 的传输身份（走 im_official_account*，受关注/审核/限流约束）
```

风险与现状：

- **风险**：如果哪天有人为了「让团队公告发得方便」，直接用 `u_aim_team` 群发内容消息，就会同时绕过审核、限流、取关过滤，且与安全通知混在同一条会话里，事后无法区分。
- **现状**：官方账号发布/广播一律写 `im_official_account_post` + `im_official_account_broadcast_delivery`，不直接以 `u_aim_team` 发普通消息；`isAimTeamServerMsg` 只对配置的 `share.aimTeamUserID` 生效，且不读官方账号表。
- **建议（未实施，属 P3）**：给「系统通知账号」与「官方账号传输身份」拆成两个 `im_user`（如 `u_aim_team_notify` / `u_aim_team`），从根上消掉这个耦合。当前不建议做——会改动 `share.aimTeamUserID` 配置与已上线会话，收益小于风险。

## 5. 结论

- 「AIM 团队」不是官方账号平台的一个特例实现，而是**一个预置的官方账号 + 一条独立的系统通知通道**。
- 底层（IM 身份、会话、Push、幂等台账）已经复用，**没有重复造轮子**；上层（受众、审核、限流、可屏蔽性）必须分开。
- 因此本轮没有把团队通知改造成官方账号广播，也没有把官方广播塞进 `im_account_event`。这条边界建议写进后续任何一次官方账号重构的验收项。

---

*本文件基于 `go build ./...`（exit 0）与 `go test ./internal/api -run TestOfficial`（8/8 PASS）当轮的代码状态撰写。*