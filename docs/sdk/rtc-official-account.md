---
title: "RTC 与官方账号"
description: "SDK Core 在音视频通话与官方账号链路上的职责、事件映射与状态收敛要点"
status: PARTIAL
source:
  repository: aim-core-sdk
  path: "rtc/、aim_sdk/official.go"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# RTC 与官方账号

## 1. RTC 分工（重要）

| 层 | 负责 |
| --- | --- |
| SDK Core | 信令（发起/接受/拒绝/结束）、房间 Token 获取与续期、事件桥接（本地 `group.*` → 统一协议 `rtc.group.*`） |
| 平台原生 LiveKit SDK | 真正的媒体：采集、编码、发布、订阅、渲染 |
| 服务端 | 房间生命周期、成员准入、Webhook 对账、`rtc_*` 表状态收敛 |

SDK 不传输媒体流，音视频质量问题优先查 LiveKit、ICE/网络与原生 SDK。

## 2. 通话状态纪律

1. 状态以服务端事件为准，本地只做乐观更新并允许被事件纠正。
2. 群通话计时从有人加入后开始；结束后在群内留通话记录（Android 修复已存在代码入口）。
3. Token 即将过期时收到统一协议事件 `rtc.group.token.expiring`（SDK 本地常量 `group.token.expiring`）：调用 `/rtc/get_token` 换新 Token 并重连媒体，不要整通重呼。事件载荷见 [事件目录](../api/events) §2.1。
4. `rtc_reconcile_*` 表用于对账异常，客户端不自行兜底延长通话状态。

## 3. 官方账号

| 概念 | 说明 |
| --- | --- |
| 主体 | 团队/企业/品牌/媒体/学校/机构，独立业务主体，与好友关系分离 |
| 内置账号 | `AIM团队` 等内置官方账号，安全通知由 `u_aim_team` 投递 |
| 关注 | `official.follow` 事件；关注不等于加好友 |
| 内容 | `official.post.publish` 事件；支持定时发布 |
| 广播 | 记投递台账（`im_official_account_broadcast_delivery`），不保证每端都成功 |
| 管理端 | 成员、菜单、自动回复、举报、审核、认证（`im_official_account_*` 系列表） |

## 4. 安全通知（`AIM团队` 自动触发）

注册成功、首次登录、新设备登录、设备被移除、账号禁用/恢复、异常登录、密码变更/重置、MFA 开关、安全设置变更。通知走普通消息链路进入系统会话；管理员批量下发属于官方账号广播能力，两者不要混用。

## 5. 客户端接入证据状态

| 端 | 状态 | 说明 |
| --- | --- | --- |
| Server | IMPLEMENTED | 路由与迁移均在仓库 |
| SDK Core | IMPLEMENTED（代码/golden） | 本轮未重新执行完整 Go 测试 |
| Android | PARTIAL | 代码入口与 AAR 存在，本轮未重新构建/真机复验 |
| iOS | PARTIAL | 存在未提交修改，未 Xcode 编译验证 |
| Web | PARTIAL | 工作区 dirty，WASM build-info 指向旧提交 |

## 6. 相关文档

[RTC 架构](../architecture/rtc-architecture) · [官方账号架构](../architecture/official-account) · [事件目录](../api/events)
