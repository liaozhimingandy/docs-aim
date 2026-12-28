---
title: "事件目录（Event Catalog）"
description: "「方向」：S→C 服务端下发、C→S 客户端上行（上行主要是 REST，WS 上行仅心跳）。 - 「持久化」：事件是否落库（决定断线后能否补拉）。 - 「字段」列只列经代码核对的关键字段；完整 DTO 以 third_party/aim-protocol 为准。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "api/EVENT_CATALOG.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（事件名逐条取自代码常量）；字段级 schema 标注了核对程度
> 适用范围：客户端事件处理、SDK 桥接、协议评审
> 最后更新时间：2026-12-28

## 0. 阅读说明

- 「方向」：`S→C` 服务端下发、`C→S` 客户端上行（上行主要是 REST，WS 上行仅心跳）。
- 「持久化」：事件是否落库（决定断线后能否补拉）。
- 「字段」列只列经代码核对的关键字段；完整 DTO 以 `third_party/aim-protocol` 为准。

## 1. 会话与消息

| Event | 方向 | 触发 | 持久化 | 幂等 | 字段（核对） |
| --- | --- | --- | --- | --- | --- |
| `conversationUpdate` | S→C | 新消息、已读、置顶/免打扰变更、会话创建/解散 | 是（会话表 + 消息表） | 按 seq 去重 | `conversationID`、`hasReadSeq`、`maxSeq`、`latestMsg`、`isPinned`、`recvOpt` |

> 消息正文随会话更新或独立下发，客户端一律以 `seq`（字符串）+ `clientMsgID` 去重，断线后 `/msg/pull_msg_by_seq` 补齐。
> 具体消息事件名在 SDK 之上被抽象为消息监听器回调，不以字符串事件名对业务暴露（见 [../sdk/SDK_API_REFERENCE.md](../sdk/api-reference) §4）。

## 2. 群通话信令 `rtc.group.*`（10）

| Event | 触发 | 持久化 | 客户端建议 |
| --- | --- | --- | --- |
| `rtc.group.incoming` | 收到群通话邀请（未入会） | 是（`rtc_group_calls`） | 弹来电界面 |
| `rtc.group.invited` | 被邀请加入已有通话 | 是 | 展示邀请卡片 |
| `rtc.group.accepted` | 有人接受 | 是 | 更新参与者 |
| `rtc.group.rejected` | 有人拒绝 | 是 | 更新状态 |
| `rtc.group.participant_joined` | 参与者入会 | 是（`rtc_group_call_members`） | 更新列表 + 提示音 |
| `rtc.group.participant_left` | 参与者离会 | 是 | 更新列表 |
| `rtc.group.participant_removed` | 被移除 | 是 | 被移除方关闭媒体 |
| `rtc.group.full` | 达到上限（9） | 否 | 提示"通话已满" |
| `rtc.group.ended` | 通话结束 | 是 | 关闭界面 + 群内留记录 |
| `rtc.group.state_changed` | 状态机推进 | 是 | 以 `get_call_state` 校准 |

## 3. 通话业务事件 `group.call.*` / `group.media.*`

`group.call.started|incoming|invited|accepted|rejected|joined|left|ended|participant_joined|participant_left|participant_removed|full|state_changed|peer_joined|peer_left|participant_track_subscribed`
`group.media.connected|disconnected|reconnecting|reconnected|failed`
`group.token.expiring`

要点：

- `group.media.*` 是**媒体层**状态（LiveKit 侧），`group.call.*` 是**业务层**状态（AIM 侧）；两者不可互相替代。
- `group.token.expiring` 必须在到期前换新 token（`/rtc/get_token`），否则媒体中断。
- `peer_joined`/`peer_left` 是同一房间内其他参与者的媒体可见性事件，用于订阅轨道。

## 4. 官方账号

| Event | 触发 | 持久化 | 幂等 |
| --- | --- | --- | --- |
| `official.follow` | 关注/取关成功 | 是（`im_official_account_follower`） | 账号+用户唯一 |
| `official.post.publish` | 新内容发布（审核通过/定时到点） | 是（`im_official_account_post`） | post_id 唯一 |

## 5. 账户安全 `account.*`（16）

| Event | 触发场景 |
| --- | --- |
| `account.registered` | 新用户注册（自动开通） |
| `account.first_login` | 首次登录 |
| `account.login_succeeded` | 普通登录成功 |
| `account.new_device_login` | 新设备登录（含同端踢线） |
| `account.device_revoked` | 设备被撤销 |
| `account.disabled` | 账号被禁用 |
| `account.restored` | 账号恢复 |
| `account.suspicious_login` | 异常登录 |
| `account.password_changed` | 密码修改（账户中心侧） |
| `account.password_reset` | 密码重置 |
| `account.mfa_enabled` / `account.mfa_disabled` | MFA 开关 |
| `account.security_changed` | 安全设置变更 |
| `account.status` / `account.security` / `account.devices` | 状态/安全/设备清单快照类通知 |

这些事件由服务端以 `u_aim_team` 身份投递为正式会话消息，**不依赖**官方账号关注关系，用户取关不会丢失。

## 6. 未在本目录收录的部分（诚实说明）

| 项 | 状态 | 原因 |
| --- | --- | --- |
| 好友申请/群申请事件的字符串名 | NOT_VERIFIED | 服务端以业务通知 + 增量接口承载，未在代码中形成稳定字符串事件名 |
| Sticker/Reaction 的独立 WS 事件 | NOT_VERIFIED | 走消息链路（随消息/会话更新下发） |
| 已读回执独立事件名 | NOT_VERIFIED | 通过 `conversationUpdate` 的 `hasReadSeq` 表达 |

以上三项不得在文档或客户端里臆造事件名；需要稳定事件名时先由 SDK Core + Server 双签新增，再补本目录。

## 7. 事件演进规则

1. 新增事件必须同时更新本目录与 SDK 事件常量。
2. 事件名不得改义；废弃先标 `DEPRECATED`。
3. 事件必须幂等（客户端可重复消费不产生副作用）。
4. 事件字段只增不减；删除字段须走子协议大版本。

## 8. 相关文档

[WEBSOCKET_PROTOCOL.md](./websocket/protocol) · [../sdk/SDK_API_REFERENCE.md](../sdk/api-reference) · [../architecture/RTC_ARCHITECTURE.md](../architecture/rtc-architecture)