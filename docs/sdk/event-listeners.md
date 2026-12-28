---
title: "事件监听"
description: "SDK Core 的事件模型、事件族与数量、监听器注册方式、线程规则与常见坑"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "docs/SDK_EVENT_LISTENER_REFERENCE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 事件监听

完整事件表（名称、payload、触发条件、对应服务端来源）见 [事件监听参考](/sdk/reference/)，本页给模型和纪律。

## 1. 事件族（共 9 族）

| 族 | 覆盖 | 数量 |
| --- | --- | --- |
| `sdk.*` | 生命周期：initialized / init_failed / login / login_failed / logout / closed / rtc_ready | 7 |
| `im.conn.*` | 连接与网络：connecting / connected / failed / disconnected / reconnecting / reconnect_success … | 10 |
| `im.message*` | 消息与业务通知：`im.message_received`、`im.offline_message`、`im.online_only_message`、`im.read_receipt`、`im.message_revoked`、`im.message_deleted`、`im.business.message_received`… | 13 |
| `im.conversation.*` | 会话变更 | 8 |
| `im.friend.*` | 好友与关系 | 9 |
| `im.group.*` | 群组变更 | 11 |
| `im.user.*` | 用户资料 | 5 |
| `rtc.call.*` | 单呼 RTC | 11 |
| `rtc.group.*` | 群通话与群媒体 | 22 |
| `rtc.media.*` / `rtc.token.*` | 单呼媒体与 Token | 4 |

## 2. 两种注册风格

| 风格 | 接口 | 适用 |
| --- | --- | --- |
| 分域监听器 | `SetConnListener`、`SetAdvancedMsgListener`、`SetBatchMessageListener`、`SetConversationListener`、`SetFriendshipListener`、`SetGroupListener`、`SetUserListener`、`SetBusinessListener` | 结构化管理、按域隔离 |
| 统一事件流 | `Events()` 收集 `{ type, payload, error }` | 调试、跨域聚合、Web |

```kotlin
// Android（Kotlin）示例
manager.addMessageListener(object : AimMessageListener {
    override fun onMessageReceived(msg: AimMessage) { /* 切主线程更新 UI */ }
})
```

```go
// 统一事件流示例
core.Events().Collect(func(evt Event) {
    switch evt.Type {
    case "im.message.send_success": // 本地状态改为成功
    case "im.message.send_failed":  // 显示重发入口，evt.Error
    }
})
```

## 3. 线程规则（最容易踩）

- 回调在 SDK 内部 goroutine 触发，**不是主线程**。
- Android：`withContext(Dispatchers.Main)`；iOS：`@MainActor` / `DispatchQueue.main.async`；Web：直接用即可（单线程）。
- 回调里不要做耗时操作或再调 SDK 的阻塞方法，容易造成事件积压。

## 4. 纪律

1. **监听器要能注销**：`removeConnectionListener` / `removeMessageListener` 等，页面销毁时移除，避免泄漏与重复处理。
2. **不要用事件代替增量拉取**：断线期间的事件不保证补发，重连后必须按 seq 拉取。
3. **发送状态以事件为准**：`im.message.send_success` / `send_failed` 更新本地消息，UI 不需要自己轮询。
4. `SetMessageKvInfoListener` 目前**预留无触发源**，不要依赖。
5. 收到未知 `type` 应忽略并记录，不要抛异常——协议会持续演进。

## 5. 与服务端事件的对应

客户端事件名与服务端 WS 事件名**不完全一致**（SDK 做了归一化），例如服务端 `rtc.group.*` 在 SDK 侧同时表现为 `rtc.group.*` 与业务层 `group.call.*`。排查时用 [事件目录](/api/events) 对照。