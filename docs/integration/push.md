---
title: "推送与通知"
description: "AIM 的离线推送（个推 / JPush / FCM）与系统通知（AIM 团队）两条链路的区别与配置"
status: PARTIAL
source:
  repository: aim-server
  path: "internal/push/、pkg/accountnotify/、config/notification.yml"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 推送与通知

> 状态 PARTIAL：推送通道代码与配置已存在，实际送达率依赖第三方账号与厂商通道，本文只描述机制，不宣称送达已全量验证。

## 1. 两条链路，别混

| 链路 | 触发 | 载体 | 特点 |
| --- | --- | --- | --- |
| 离线推送 | 用户离线且有新消息 | 个推 / JPush / FCM | 尽力而为，可能被系统限制 |
| 系统通知（AIM 团队） | 安全事件（注册、新设备登录、禁用等） | IM 消息（系统会话） | 可靠、可回溯，作为站内信 |

## 2. 离线推送配置

| 变量 | 说明 |
| --- | --- |
| `PUSH_ENABLE` | 总开关 |
| `PUSH_GETUI_APPKEY` / `PUSH_GETUI_MASTERSECRET` / `PUSH_GETUI_INTENT` / `PUSH_GETUI_CHANNELID` / `PUSH_GETUI_CHANNELNAME` | 个推 |
| `PUSH_JPUSH_APPKEY` / `PUSH_JPUSH_MASTERSECRET` / `PUSH_JPUSH_PUSHURL` / `PUSH_JPUSH_PUSHINTENT` | JPush |
| `FCM_TOKEN` 相关键（Redis `FCM_TOKEN:*`） | FCM 设备令牌 |

- 设备 Token 存 Redis（`FCM_TOKEN:<account>:<platformID>`），换机要重新注册。
- 推送内容由服务端组装，**不要在推送里放敏感明文**。

## 3. 系统通知（AIM 团队）

自动触发的场景：注册、首次登录、新设备登录、设备被移除、账号禁用/恢复、异常登录、密码变更/重置、MFA 开关、安全设置变更。

- 由 `pkg/accountnotify` 组装，走普通消息链路进入系统会话。
- 客户端表现为 `im.business.message_received`，需与会话列表联动（红点/未读）。
- 与官方账号**广播**不同：广播是运营行为，有投递台账；系统通知是安全事件，必须送达。

## 4. 已知限制

| 限制 | 说明 |
| --- | --- |
| 厂商通道策略 | 国内 ROM 会对后台推送限流，需要各厂商通道配置 |
| 静默推送 | 部分场景只能静默，靠客户端拉取 |
| 未读角标 | 依赖 `USER_BADGE_UNREAD_COUNT_SUM`，多端可能短暂不一致 |
| 送达不可保证 | 推送失败不回滚消息，用户上线后靠 seq 补拉 |