---
title: "08 事件系统"
description: "OpenIM SDK 没有统一的 EventBus，事件分成两类、两条完全不同的执行路径："
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/08-event-system.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 8.1 事件的两条通路

OpenIM SDK 没有统一的 EventBus，事件分成两类、两条完全不同的执行路径：

| 通路 | 载体 | 执行线程 | 典型事件 |
|---|---|---|---|
| **业务事件队列** | `chan common.Cmd2Value`（`conversationCh` / `msgSyncerCh` / `loginMgrCh`） | 单个 `DoListener` 协程，串行 `Work()` | 新消息、会话变更、通知、已读回执、撤回、同步进度、被踢下线 |
| **API 回调** | `open_im_sdk_callback.Base.OnSuccess/OnError` | 每次调用 `go func()` 新协程（`caller.go:221`）；发送消息**同线程**（`caller.go:365`） | 所有请求型 API 的结果 |

监听器（业务事件）由宿主注册：

```go
SetConversationListener(listener open_im_sdk_callback.OnConversationListener)
SetAdvancedMsgListener(...)
SetFriendshipListener(...)
SetGroupListener(...)
SetUserListener(...)
SetBatchMsgListener(...)
SetCustomBusinessListener(...)
SetSignalingListener(...)
SetMessageKvInfoListener(...)
```
证据：`open_im_sdk/em.go`、`userRelated.go:211-241`、接口定义 `open_im_sdk_callback/callback_client.go:26-132`。

## 8.2 事件分发架构

```mermaid
flowchart TB
    subgraph 生产者
        P1["readPump → doPushMsg<br/>(WS 推送)"]
        P2["msgSyncer.doConnected<br/>(重连补齐)"]
        P3["业务包<br/>relation/group/user/conversation"]
        P4["logoutListener<br/>(被踢/token 失效)"]
    end
    subgraph 队列["chan Cmd2Value"]
        Q1["msgSyncerCh (cap 1000)"]
        Q2["conversationCh (cap 1000)"]
        Q3["loginMgrCh (cap 1)"]
    end
    subgraph 消费者["单协程 DoListener（串行 Work）"]
        C1["MsgSyncer.DoListener"]
        C2["Conversation.DoListener → Work() 按 Cmd 分支"]
        C3["logoutListener"]
    end
    subgraph 回调["宿主 Listener（在同一协程内同步调用）"]
        L1["OnRecvNewMessage / OnRecvNewMessages"]
        L2["OnNewConversation / OnConversationChanged / OnTotalUnread…"]
        L3["OnFriendAdded / OnGroupMemberAdded / OnUserCommand…"]
        L4["OnConnecting / OnConnectSuccess / OnKickedOffline"]
    end
    P1 --> Q1 --> C1
    P2 --> Q1
    C1 -->|TriggerCmdNewMsgCome| Q2 --> C2
    P3 --> Q2
    P4 --> Q3 --> C3
    C2 --> L1 & L2 & L3
    C3 --> L4
```

`Conversation.Work` 的命令分支（`notification.go:46-65`）：

```go
case constant.CmdNewMsgCome      // 新消息
case constant.CmdUpdateConversation
case constant.CmdUpdateMessage
case constant.CmdNotification
case constant.CmdSyncData
case constant.CmdSyncFlag
case constant.CmdMsgSyncInReinstall
```

## 8.3 注册与注销

| 动作 | 实现 |
|---|---|
| 注册 | `LoginMgr` 保存 listener 字段；`setListener()` 在 **Login 时**把 `getter` 闭包注入各业务包（`userRelated.go:366-381`） |
| 未注册时 | 用 `newEmptyXxxListener()` 空实现兜底，避免 nil panic（同文件） |
| 注销 | **没有注销 API**。只能替换为新 listener 或置 nil；`UnInitSDK` 不清 listener 引用 |

`setListener` 的泛型实现（`userRelated.go:376-381`）值得注意：当字段是 nil 且提供了 `newFunc` 时才创建空实现，否则直接注入 `getter`。

## 8.4 事件是否阻塞 / 丢失 / 重复 / 线程不确定

| 检查项 | 结论 | 证据 |
|---|---|---|
| 事件阻塞 | **会**。listener 在 `DoListener` 协程内同步调用，宿主回调慢（如 UI 主线程同步等待/网络请求）会阻塞整条会话事件队列，后续消息入库后的通知全部排队 | `pkg/common/cmd.go:79-84`；`conversation_msg.go:794, 850` |
| 事件丢失 | **可能**。`sendCmd` 有超时（默认由调用方指定，`TriggerCmd*` 内部使用 `sendCmd`），入队失败返回 `ErrTimeout`；多处调用用 `_ =` 忽略错误（如 `relation.go:67,76,94,103`）。队列满 1000 时会丢事件 | `cmd.go:34-52`；`trigger_channel.go` |
| 事件重复 | **可能**。通知在 `SetNotificationSeq` 之前处理，若处理中断电/崩溃，重启后会重放同一批通知（业务侧靠 upsert 幂等削弱影响，但回调会重复触发） | `notification.go:136-143` |
| 回调线程是否可预测 | **不可预测**。①业务事件在 `DoListener` 协程；②普通 API 在每次 `go func()` 的新协程；③发送消息回调在调用方线程；④连接回调在 `readPump`/`reConn` 协程。宿主必须自行做线程切换 | `caller.go:221`、`long_conn_mgr.go:797,849` |
| 销毁后是否还会回调 | **存在窗口**。`UnInitSDK` 只清状态；若先 Logout 再销毁，`DoListener` 因 `ctx.Done()` 退出，但①已在执行的 `Work()` 不会被中断；②被 `go func()` 派生的 API 回调不受 ctx 控制，可能在销毁后到达 | `cmd.go:85-87`、`caller.go:221-231` |

### 关键代码
```go
// pkg/common/cmd.go:71-90
func DoListener(ctx context.Context, li goroutine) {
    defer func() { recover() ... }()
    for {
        select {
        case cmd := <-li.GetCh():
            li.Work(cmd)              // ← 同步执行，含所有 listener 回调
        case <-ctx.Done():
            return
        }
    }
}
```

## 8.5 连接类事件

| 事件 | 触发点 | 线程 |
|---|---|---|
| `OnConnecting` | `reConn` 拨号前 | readPump 协程 |
| `OnConnectSuccess` | 拨号成功 + 首帧订阅完成 | readPump 协程 |
| `OnConnectFailed` | 拨号失败（非 token 类错误） | readPump 协程 |
| `OnKickedOffline` | WS 收到 `KickOnlineMsg(2002)` 或 errCode=TokenKicked | readPump → `apiErrCallback.OnError` |
| `OnUserTokenExpired/Invalid` | 拨号被拒（HTTP body errCode）或业务错误码 | readPump / API 协程 |

`apiErrCallback` 用 `atomic.CompareAndSwapInt32` 保证三类错误各只回调一次（`apicb.go:31-56`），并在回调后 `TriggerCmdLogOut` 触发本地登出 —— 这是**唯一由 SDK 主动触发的登出路径**。

## 8.6 事件系统问题

| 编号 | 问题 | 级别 | 证据 |
|---|---|---|---|
| E-01 | 单协程串行执行 + 同步回调：慢回调阻塞全部事件（含消息通知），无背压策略 | **P1** | `cmd.go:79-84` |
| E-02 | 入队失败被静默忽略（`_ = common.TriggerCmd*`），UI 可能永久收不到某次会话更新 | P2 | `relation.go:67,76` 等 |
| E-03 | 无注销机制，销毁后 listener 仍被 LoginMgr 引用；宿主需自行置空避免泄漏 | P2 | `userRelated.go:426-433` |
| E-04 | 回调线程不确定且无文档契约，宿主必须自行保证线程安全 | P1（集成成本） | 见 8.4 |
| E-05 | 通知重放会导致回调重复（seq 更新滞后于业务处理） | P3 | `notification.go:136-143` |
| E-06 | 事件类型用字符串常量（`Cmd2Value.Cmd string`）而非枚举，拼写错误只能运行时发现 | P3 | `constant.go:26`、`cmd.go:27-32` |
