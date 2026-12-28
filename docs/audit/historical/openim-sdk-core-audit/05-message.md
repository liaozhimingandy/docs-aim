---
title: "05 消息系统"
description: "本地表 chat_logs_<conversationID>，结构定义在 pkg/db/model_struct/data_model_struct.go（type LocalChatLog）："
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/05-message.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 5.1 消息数据模型

本地表 `chat_logs_<conversationID>`，结构定义在 `pkg/db/model_struct/data_model_struct.go`（`type LocalChatLog`）：

| 字段 | 说明 | 备注 |
|---|---|---|
| `ClientMsgID` | 客户端消息 ID，**主键**，`char(64)` | 生成算法：`md5(nanoTime + sendID + rand)`（`pkg/utils/utils.go:GetMsgID`），32 位十六进制 |
| `ServerMsgID` | 服务端消息 ID | 发送成功后由 `UserSendMsgResp` 回填 |
| `SendID / RecvID` | 发送者 / 接收者（群聊时 RecvID 为群 ID） | |
| `SessionType` | 1 单聊 / 3 读扩散群 / 4 通知 | `pkg/constant/constant.go:122-126` |
| `ContentType` | 文本/图片/语音/视频/文件/@/引用/合并/自定义… | `pkg/constant/constant.go` 中 `Text/Picture/...` |
| `Content` | JSON 字符串（各 contentType 对应不同结构体） | 由 `MsgStruct` 序列化 |
| `Status` | 1 发送中 / 2 成功 / 3 失败 / 4 已删除 / 5 被过滤 | `constant.go:128-132` |
| `Seq` | **服务端会话内单调递增序号**，本地未同步时为 0 | 唯一排序依据 |
| `SendTime` | 服务端发送时间（毫秒） | 本地未发送成功时为 0 或 createTime |
| `CreateTime` | 客户端创建时间 | |
| `IsRead` | 是否已读 | |
| `AttachedInfo / Ex / LocalEx` | 附加信息、服务端扩展、本地扩展 | `LocalEx` 是"消息扩展"的替代方案 |
| `SenderNickname / SenderFaceURL` | 冗余的发送者资料 | 资料变更时批量回填（`TriggerCmdUpdateMessage`） |

**ID 体系结论**：
- 有 **ClientMsgID**（客户端生成、幂等键）与 **ServerMsgID**（服务端生成）。
- 有 **服务端 Seq**（会话级单调递增），**没有独立的客户端序列号**。WS 层另有 `MsgIncr`，但那是请求-响应关联 ID，不是消息序号（`long_conn_mgr.go:534-535`）。

## 5.2 发送链路

```mermaid
sequenceDiagram
    autonumber
    participant App
    participant Facade as open_im_sdk.SendMessage
    participant Conv as Conversation
    participant DB as SQLite
    participant File as third.file
    participant WS as LongConnMgr
    participant Srv as Server
    participant Ev as 事件队列
    App->>Facade: SendMessage(callback, opID, msgJSON, recvID, groupID, pushInfo, onlineOnly)
    Facade->>Facade: messageCall_（同步执行，不新起协程）
    Facade->>Conv: SendMessage → sendMessage
    Conv->>Conv: checkID（会话类型/ID 校验，必要时创建会话）
    Conv->>DB: GetMessage(ClientMsgID)
    alt 不存在
        Conv->>DB: InsertMessage + InsertSendingMessage
    else 已存在且状态 != SendFailed
        Conv-->>App: ErrMsgRepeated
    else 已存在且 == SendFailed（手动重发）
        Conv->>DB: InsertSendingMessage, status=Sending
    end
    Conv->>Ev: TriggerCmdUpdateConversation(AddConOrUpLatMsg)
    opt 媒体消息（图片/语音/视频/文件）
        Conv->>File: UploadFile（分片+哈希+进度回调 OnProgress）
    end
    Conv->>WS: SendReqWaitResp(sdkws.MsgData, SendMsg=1003)
    WS->>Srv: Gob+protobuf 二进制帧
    Srv-->>WS: UserSendMsgResp{ServerMsgID, SendTime}
    alt 成功
        Conv->>Conv: Status=SendSuccess, ServerMsgID/SendTime 回填
        Conv->>Ev: go updateMsgStatusAndTriggerConversation（异步）
        Ev->>App: OnSuccess(msgJSON)
    else 超时 ErrNetworkTimeOut
        Conv->>DB: 回查本地是否已 Success（防"服务端已收但响应丢"）
        alt 已 Success
            Conv->>Conv: 用本地 ServerMsgID/SendTime 视为成功
        else
            Conv->>DB: Status=SendFailed
            Conv->>App: OnError
        end
    else 其他错误
        Conv->>DB: Status=SendFailed
        Conv->>App: OnError
    end
```

证据：`internal/conversation_msg/api.go:270-318`（落库与重复校验）、`338-520`（媒体上传）、`645-710`（发服务端与状态回写）、`open_im_sdk/caller.go:360-366`（同步执行）。

**关键行为**：
1. **先落库后发送**，本地先行可见（状态"发送中"）。
2. **`InsertSendingMessage` 是"未完成发送"的持久化标记**（`sending_messages` 表），进程被杀后下次登录会把它们统一改为"发送失败"，**不会自动重发**（`userRelated.go:285-326`）。
3. **发送是同步阻塞调用**：`messageCall_` 直接在调用方线程执行，直到拿到响应/超时（最长 10s）。移动端若在主线程调用会卡 UI。
4. 有**手动重试**（同一 ClientMsgID 再发一次，要求上一条状态为 SendFailed），**没有自动重试**。
5. 超时场景做了"查库补偿"（`api.go:672-692`），这是防重复的关键设计。

## 5.3 接收链路

```mermaid
sequenceDiagram
    autonumber
    participant Srv as Server
    participant WS as readPump
    participant MB as MessageBatcher
    participant Syn as MsgSyncer
    participant Conv as Conversation(DoListener)
    participant DB as SQLite
    participant App as Listener
    Srv->>WS: PushMsg(2001) 帧（Gob）
    WS->>WS: handleMessage → doPushMsg
    WS->>MB: 聚合（50ms 起，最高 1s；低负载窗口 10s）
    MB->>Syn: TriggerCmdPushMsg → msgSyncerCh
    Syn->>Syn: doPushMsg → pushTriggerAndSync
    Syn->>Syn: 校验 seq 连续性（syncedMaxSeq + len == lastSeq）
    alt seq 连续
        Syn->>Conv: TriggerCmdNewMsgCome
    else 存在缺口
        Syn->>Srv: PullMsgBySeqList(1005) 按 seq 拉取（分批 100）
        Syn->>Conv: TriggerCmdNewMsgCome（补拉结果 + 推送）
    end
    Conv->>DB: pullMessageIntoTable（去重/占位/插入/更新）
    Conv->>DB: 更新会话 latest_msg / unread_count / at 类型
    Conv->>App: OnRecvNewMessage / OnRecvNewMessages / OnNewConversation / OnConversationChanged
```

证据：`internal/interaction/message_batcher.go:11-15`（聚合参数）、`long_conn_mgr.go:646-650`（PushMsg 分发）、`msg_sync.go:314-369`（连续性与补拉）、`conversation_msg.go:215-504`（doMsgNew）、`message_check.go:621-705`（落库去重）。

### 去重机制（本仓最有价值的设计之一）

`message_check.go:571-619` 的 `handleExceptionMessages`，以 **ClientMsgID 为幂等键**，把异常消息改写成"占位删除消息"，既保住 seq 连续性，又不产生重复正文：

| 场景 | 判定 | 处理 |
|---|---|---|
| 服务端标记删除且 ClientMsgID 为空 | 服务端宕机/长期离线造成 seq 空洞 | ClientMsgID 改为 `[SEQ_GAP_+<seq>]` + 随机后缀，Status=HasDeleted |
| 服务端标记删除且 ClientMsgID 非空 | 正常撤回/删除 | 前缀 `[DELETED]` + 随机后缀 |
| ClientMsgID 重复且 seq 相同 | 并发补洞重复处理 | 前缀 `[SEQ_DUP]` |
| ClientMsgID 重复但 seq 不同 | 客户端重发 / 服务端重复投递 | 前缀 `[CLIENT_DUP]` |

副作用：这些占位记录会以"已删除消息"形态存在于本地库；若产品层不做过滤，用户可能看到空白气泡（`conversation_msg.go:320` 有 `MsgStatusFiltered` 过滤分支）。

## 5.4 消息状态流转

```mermaid
stateDiagram-v2
    [*] --> Sending: 创建消息并落库 + 写 sending_messages
    Sending --> SendSuccess: WS 返回 ServerMsgID/SendTime
    Sending --> SendFailed: 网络错误 / 服务端错误 / 10s 超时且查库未成功
    Sending --> SendFailed: 进程重启后 checkSendingMessage 统一置失败
    SendFailed --> Sending: 用户手动重发（同 ClientMsgID）
    SendSuccess --> HasDeleted: 撤回 / 删除（本地删除或服务端 Revoke 通知）
    Sending --> HasDeleted: 撤回自身消息
    HasDeleted --> [*]
```

常量：`MsgStatusSending=1, SendSuccess=2, SendFailed=3, HasDeleted=4, Filtered=5`（`pkg/constant/constant.go:128-132`）。

## 5.5 逐条回答

| 问题 | 结论 | 证据 |
|---|---|---|
| 消息模型 | `MsgStruct`（对外）↔ `LocalChatLog`（本地）↔ `sdkws.MsgData`（协议），三态通过 `copier.Copy` + 手工字段赋值转换 | `api.go:656-668`、`converter` |
| 消息 ID | ClientMsgID（md5）+ ServerMsgID | `utils.GetMsgID` |
| 客户端序列号 | **不存在**；WS 的 `MsgIncr` 仅用于请求关联 | `long_conn_mgr.go:534` |
| 服务端序列号 | `Seq`，会话级单调递增，跨端一致 | `msg_sync.go:85-161`（loadSeq） |
| 发送状态 | 五态（含 Filtered） | `constant.go:128-132` |
| 接收确认 | 服务端推送到达即视为接收；客户端不回 ACK。已读由 `markConversationMessageAsRead` 单独上报 | `read_drawing.go:46-104` |
| 消息去重 | 基于 ClientMsgID + 占位改写 | `message_check.go:571-619` |
| 消息撤回 | 本地删库 + 触发 `TriggerCmdConversationRevoke` + 服务端 `RevokeMsg`；接收端收到 `RevokeNotification` 后删本地 | `revoke.go`、`notification.go:165` |
| 消息编辑 | **不支持服务端编辑**；仅 `SetMessageLocalEx`（本地扩展字段，不改变服务端内容）。`wasm/event_listener/listener.go:139` 有 `OnRecvMessageModified`，但原生 `OnAdvancedMsgListener` 未定义该方法，且仓库内无调用点 | `api.go:929`、`open_im_sdk_callback/callback_client.go:70-77` |
| 历史查询 | 本地优先：`GetAdvancedHistoryMessageList` 读本地 + 缺口检测 + 必要时拉服务端补洞，最多递归 3 层 | `conversation.go:55-139`、`MaxRecursionDepth=3` |
| 离线同步 | 登录/重连后 `GetNewestSeq` → 与本地 seq 比对 → 分批 `PullMsgBySeqList` | `msg_sync.go:371-392, 222-289` |
| 多端同步 | 依赖服务端 `IsSenderSync` 选项 + seq；本端发送的消息在其他端 seq=0 时会被更新为正确 seq（`message_check.go:663-666`） | 同左 |
| 消息排序 | 历史列表按 `send_time DESC, seq DESC`（正序反之）；未同步消息 send_time=0 会排到末尾 | `pkg/db/chat_log_model.go:GetMessageList` |
| 失败重试 | 有手动重试；无自动重试；**重试不会产生重复正文**（ClientMsgID 相同，服务端若重复投递会被 `[CLIENT_DUP]` 占位） | `api.go:302-313`、`message_check.go:591-599` |

## 5.6 消息层问题清单

| 编号 | 问题 | 级别 | 证据 |
|---|---|---|---|
| M-01 | `SendMessage` 在调用方线程同步阻塞（最长 10s），移动端主线程调用会 ANR/卡顿 | **P0**（对 YourIM 集成） | `open_im_sdk/caller.go:360-366`、`api.go:671` |
| M-02 | 无自动重试；进程重启后 sending 一律置失败，弱网下用户体验差 | P1 | `userRelated.go:285-308` |
| M-03 | 排序依赖服务端 `send_time`，本地未同步消息 `send_time=0`，多端时钟不一致时会出现"消息跳到列表底部" | P2【推断】 | `chat_log_model.go:GetMessageList` |
| M-04 | 去重占位消息会持久化在本地，需要产品层额外过滤，否则 UI 出现空消息 | P2 | `message_check.go:571-619` |
| M-05 | `handleExceptionMessages` 用随机后缀改写 ClientMsgID，**破坏了 ClientMsgID 的业务可追溯性**（如需与业务系统对账，无法映射） | P2 | 同上 |
| M-06 | 消息编辑缺失，只有 `LocalEx`，若产品需要"编辑已发送消息"必须自研（服务端也无接口） | P3（需求相关） | `api.go:929` |
| M-07 | 消息按会话分表，**表数量随会话数线性增长**，无归档/合并策略；长期使用后 SQLite 文件膨胀 | P1 | `utils.GetTableName`、`chat_log_model.go:initChatLog` |
