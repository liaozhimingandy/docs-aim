---
title: "RTC 与官方账号"
description: "SDK 在音视频通话与官方账号两条链路上负责什么、不负责什么，以及事件与状态收敛的关键点"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "rtc/、aim_sdk/（official）"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# RTC 与官方账号

## 1. RTC 分工（重要）

| 层 | 负责 |
| --- | --- |
| SDK Core | 信令（发起/接受/拒绝/结束）、房间 Token 获取与续期、事件桥接（`rtc.group.*` → `group.call.*`） |
| 平台原生 LiveKit SDK | 真正的媒体：采集、编码、发布、订阅、渲染 |
| 服务端 | 房间生命周期、成员准入、Webhook 对账、`rtc_*` 表状态收敛 |

SDK **不传输媒体流**，所以“SDK 改动不会影响音质”，音视频问题优先查 LiveKit 与网络。

## 2. 通话状态

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Calling: 发起（单呼/群呼）
  Calling --> Ringing: 对端收到 incoming
  Ringing --> Connected: accepted
  Ringing --> Idle: rejected / 超时
  Connected --> Connected: participant_joined / left
  Connected --> Idle: ended
  Calling --> Idle: cancelled
```

纪律：

1. **状态以服务端事件为准**，本地只做乐观更新并允许被事件纠正。
2. 群通话的计时从**有人加入后**开始，不是从发起开始；结束后在群内留通话记录。
3. Token 过期会收到 `group.token.expiring`，必须换新 Token 并重连媒体，不要整通重呼。
4. `rtc_reconcile_*` 表用于对账异常，出现异常先查服务端对账任务，不在客户端兜底。

## 3. 官方账号

| 概念 | 说明 |
| --- | --- |
| 主体 | 团队 / 企业 / 品牌 / 媒体 / 学校 / 机构，独立业务主体，与好友关系分离 |
| 内置账号 | `AIM团队` 为内置官方账号，注册、登录、新设备登录等安全事件由其下发 |
| 关注 | `official.follow` 事件；关注不等于加好友 |
| 内容 | `official.post.publish` 事件；支持定时发布 |
| 广播 | 记**投递台账**（`im_official_account_broadcast_delivery`），不保证每端都成功 |
| 管理端 | 成员、菜单、自动回复、举报、审核、认证（`im_official_account_*` 系列表） |

## 4. 安全通知（`AIM团队` 自动触发）

自动下发的场景：注册成功、首次登录、新设备登录、设备被移除、账号禁用/恢复、异常登录、密码变更/重置、MFA 开关、安全设置变更。

- 通知走普通消息链路进入一个系统会话，因此 SDK 侧表现为 `im.business.message_received`。
- 这些通知是**系统自动触发**的；管理员批量下发属于官方账号广播能力，两者不要混用。

## 5. 客户端接入要点

1. 官方账号详情页需要分页加载内容，不要一次拉全量。
2. 关注状态变更后要刷新会话/入口红点。
3. RTC 页面退出必须显式结束通话，避免服务端靠超时回收。
4. Web 端不开放官方账号运营入口，只做阅读与关注。