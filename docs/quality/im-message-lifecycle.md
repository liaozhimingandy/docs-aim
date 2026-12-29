---
title: AIM 即时通讯消息生命周期与核心模块
---

# 消息完整生命周期与真实代码链路

> 基线 Commit：`aim-server@386986a`（修复前）/ `9f9e510`（本轮修复后）；`aim-core-sdk@9ec1bc9` / `527b3e0`；Android `chat@6827e24`；iOS `chat-ios@b1d6d68`；Web `aim-web@28853e3`（云主机）。  
> 说明：以下行号对应修复后提交；链路依据真实源码静态追踪，未经双账号真实端到端复现的部分均标注。

## 1. 端到端链路（以文本消息为例）

```text
用户输入
  │
  ▼
Android / iOS / Web UI  （各端 compose/screen/component）
  │  调用平台适配层（AAR / XCFramework / WASM）
  ▼
SDK Core
  Conversation.SendMessage / SendMessageNotOss
    ├─ 构造/校验 MsgStruct（ClientMsgID 由 SDK 侧生成）
    ├─ 本地 DB 写入（发送中状态）
    ├─ 会话/消息事件派发（本地 UI 先行更新）
    └─ 进入发送流程 sendMessage → sendMessageToServer
  │
  ▼
WebSocket / REST 网关
  AIM Server internal/msggateway/message_handler.go::GrpcHandler.SendMessage
    ├─ 反序列化 sdkws.MsgData
    ├─ 参数校验
    ├─ 用连接认证上下文强制覆盖 SendID / MsgFrom / 限制 SessionType
    └─ gRPC 调用 internal/rpc/msg::SendMsg
  │
  ▼
AIM Server 消息 RPC
  internal/rpc/msg/send.go::SendMsg
    ├─ messageVerification（权限：好友/群成员/禁言/@/黑名单等）
    ├─ 单聊 sendMsgSingleChat / 群聊 sendMsgGroupChat
    ├─ 生成/分配消息 ID、会话与 Seq（按会话维度）
    ├─ 写入存储（PostgreSQL/Redis 等，具体以内部实现为准）
    └─ 写入 MQ / 触发在线投递链路
  │
  ▼
消息汇聚与在线推送
  internal/msgtransfer/online_history_msg_handler.go
    ├─ do → doSetReadSeq → categorizeMessageLists
    ├─ handleMsg / handleNotification
    ├─ 持久化消息（MsgToPGMQ）与已读 Seq（SetHasReadSeqs）
    ├─ 投递推送 Topic（toPushTopic → MsgToPushMQ）
    └─ conversationUserHasReadChan 更新会话已读
  │
  ▼
接收端 WebSocket / 推送
  AIM Server 推送服务 → 接收端 WS 连接
  │
  ▼
SDK Core 接收
  Conversation.doMsgNew / 消息同步与去重
    ├─ 按 ConversationID/Seq 校验与补洞
    ├─ 写入本地 SQLite
    └─ 派发新消息/会话变更/已读事件
  │
  ▼
Android / iOS / Web UI
  ├─ 会话列表更新（最后消息、未读、排序）
  ├─ 聊天窗口插入/滚动
  └─ 已送达 / 已读回执回传与多端同步
```

## 2. 关键问题逐项定位

| 问题 | 真实代码结论 | 代码位置 |
| --- | --- | --- |
| 消息在哪一层创建 | 客户端业务层创建 `MsgStruct` 并调用 SDK Core；SDK 在发送前补全字段、生成 `ClientMsgID`（本地幂等键）；服务端只补服务端字段（如 ServerMsgID/Seq） | SDK `internal/conversation_msg/api.go::sendMessage`（L264）、`SendMessage`（L614）；Server `internal/msggateway/message_handler.go::SendMessage`（L154） |
| 消息 ID 在哪一层生成 | 客户端 `ClientMsgID` 为发送端幂等 ID；服务端 `ServerMsgID` 与 `Seq` 服务端分配（本轮未改动分配器） | SDK `api.go`；Server `internal/rpc/msg/send.go::SendMsg`（L113）、`sendMsgSingleChat`（L270）、`sendMsgGroupChat`（L146） |
| 客户端是否先写本地数据库 | 是。发送流程先写本地消息并更新会话，然后 `sendMessageToServer` 发往服务端；发送失败会回写状态 | SDK `api.go::sendMessage`、`sendMessageToServer`（L643） |
| 发送队列是否持久化 | 本地 SQLite 持久化消息及其发送状态；队列恢复依赖 SDK 启动后对未成功消息的扫描/重发逻辑。**本轮未完成进程杀死后的真实恢复验证** | SDK `internal/conversation_msg/conversation_msg.go::doMsgNew`（L224）、`batchInsertMessageList`（L743） |
| 断网时消息如何保存 | 消息已先落本地，发送失败保持失败/待重试状态 | SDK `api.go::sendMessageToServer`；真实断网未执行 |
| 消息何时被认为发送成功 | `sendMessageToServer` 收到服务端成功响应后更新 SDK/本地消息状态为成功；超时情况下会回查本地 DB 是否已成功写入（本轮修复 nil/DB 错误防护） | SDK `api.go::sendMessageToServer`（L643 起，超时回查分支约 L666） |
| 服务端何时确认接收 | 服务端完成消息校验、存储与入队后返回 `SendMsgResp`；单测未覆盖真实存储事务与 ACK 时序，**不能确认所有存储路径均持久化后才 ACK** | Server `internal/rpc/msg/send.go::SendMsg`；`internal/msgtransfer/online_history_msg_handler.go::do`（L103） |
| 服务端是否保证消息持久化后才 ACK | **NOT_VERIFIED**：本轮未完成 PostgreSQL 落库与 `SendMsg` 返回时序的集成验证；静态上 `SendMsg` 与后续消费/持久化分布在 RPC 与 msgtransfer 两阶段，需隔离环境验证 | Server `send.go`、`online_history_msg_handler.go` |
| 消息如何分配 Seq | 按会话独立分配，服务端维护会话最大 Seq；客户端以服务端下发 `Seq` 为会话内顺序依据 | Server `internal/rpc/msg/send.go`；SDK `internal/conversation_msg/sync.go::SyncAllConversationHashReadSeqs`（L30） |
| 接收端如何处理消息 | 接收端通过 WS 收到新消息事件，由 `doMsgNew` 解析并写入本地、派发事件；收到乱序/缺口时通过缺失 Seq 补拉 | SDK `conversation_msg.go::doMsgNew`；`message_check.go::getLostSeqListWithLimitLength`（L182） |
| 接收端 ACK 如何产生 | 接收端处理消息后回传已收/已读位置；服务端通过 `SetConversationHasReadSeq` / `MarkMsgsAsRead` / `MarkConversationAsRead` 更新已读位，由 msgtransfer 持久化 | Server `internal/rpc/msg/as_read.go`；`internal/msgtransfer/online_history_msg_handler.go` |
| 已读状态如何同步 | 客户端上报已读 Seq 或消息列表；服务端校验身份与上界（本轮修复），写 DB 并失效缓存（本轮修复），多端通过会话同步读取 | Server `as_read.go`、`seq_user.go`；SDK `sync.go` |
| 失败消息如何重试 | 发送失败保留本地失败状态，由 SDK 重试或用户手动重发；**重试退避/最大次数/重启恢复的真实行为未完成动态验证** | SDK `api.go::sendMessage`、`sendMessageToServer` |
| 重试时如何保证幂等 | 通过客户端 `ClientMsgID` 作为幂等键；服务端重复消息判定与客户端 `[SEQ_DUP]` 分支存在，但重复提交端到端未执行 | SDK `api.go`、`conversation_msg.go::doMsgNew`；Server `send.go` |
| 消息如何补拉 | 通过 `PullMessageBySeqs`（WS）按会话 Seq 区间补拉；SDK 发现本地 Seq 缺口时生成缺失列表再补拉（本轮限制列表上限） | Server `internal/msggateway/message_handler.go::PullMessageBySeqList`（L208）、`internal/rpc/msg/sync_msg.go::PullMessageBySeqs`（L124）；SDK `message_check.go` |
| 多设备如何同步 | 同一用户多设备通过会话/消息同步与已读位置同步；本轮补齐新补拉会话进入变更列表，避免 UI 不刷新 | SDK `sync.go::SyncAllConversationHashReadSeqs`（L30，修复点约 L119）；多设备实测 NOT_EXECUTED |
| 重复消息如何去重 | 以 `ClientMsgID`/`ServerMsgID`/`Seq` 为主；服务端与 SDK 存在重复处理分支；本轮未做重复注入测试 | SDK `conversation_msg.go::doMsgNew`；Server `send.go` |
| 乱序消息如何处理 | 以服务端 `Seq` 为准；SDK 通过 `getLostSeqListWithLimitLength` 识别缺失 Seq 并补拉；历史列表查询在 SDK 内存在 `send_time` 优先排序风险（未修复） | SDK `message_check.go`；`api.go::GetAdvancedHistoryMessageList`（L765） |

## 3. 核心模块真实状态

| 模块 | 状态 | 证据/说明 |
| --- | --- | --- |
| 登录认证和 Token 更新 | IMPLEMENTED_NOT_VERIFIED | 源码存在；本轮未执行认证端到端 |
| WebSocket 建立和鉴权 | IMPLEMENTED_NOT_VERIFIED | 网关 `SendMessage` 已基于连接认证上下文覆盖身份；未做真实握手/越权 E2E |
| WebSocket 连接状态管理 | IMPLEMENTED_NOT_VERIFIED | 移动端/Web 有连接状态，未做弱网与状态机动态验证 |
| 心跳机制 | IMPLEMENTED_NOT_VERIFIED | 源码存在，未做心跳超时与半开连接注入 |
| ACK 机制 | PARTIAL | 发送响应/已读上报/推送链路存在；本轮修复错误吞没；ACK 丢失/重复端到端未验证 |
| 消息发送 | IMPLEMENTED_NOT_VERIFIED | SDK/Server 源码存在；单测覆盖部分纯逻辑；双账号 E2E NOT_EXECUTED |
| 消息接收 | IMPLEMENTED_NOT_VERIFIED | `doMsgNew` 存在；E2E NOT_EXECUTED |
| 消息持久化 | IMPLEMENTED_NOT_VERIFIED | Server/SDK 均有 DB 层；真实 PostgreSQL/SQLite 崩溃恢复未验证 |
| 消息序列 | IMPLEMENTED_NOT_VERIFIED | 服务端分配 Seq；未做并发 Seq 冲突压测 |
| 消息补拉 | IMPLEMENTED_NOT_VERIFIED | `PullMessageBySeqs` + SDK 缺口检测；本轮修复内存上限；未做补拉 E2E |
| 断线重连 | IMPLEMENTED_NOT_VERIFIED | 源码存在；未做弱网注入 |
| 多设备同步 | PARTIAL | SDK 修复新会话变更事件；未做多设备实测 |
| 会话列表 | PARTIAL | SDK 同步修复；会话排序/未读真实一致性未验证 |
| 会话未读数 | PARTIAL | 服务端已读边界校验、缓存失效修复；未做未读数对账 |
| 消息已读状态 | PARTIAL | 服务端越权、边界、缓存失效修复；未做端到端已读同步 |
| 好友关系 | IMPLEMENTED_NOT_VERIFIED | 源码存在；本轮未动态验证 |
| 群组关系 | PARTIAL | SuperGroup 权限绕过已修；群成员变化、禁言、退群链路未动态验证 |
| 群成员变化 | IMPLEMENTED_NOT_VERIFIED | 源码存在；未动态验证 |
| 消息撤回 | IMPLEMENTED_NOT_VERIFIED | 源码与 Web 单测存在；跨端撤回 E2E 未执行 |
| 消息编辑 | NOT_IMPLEMENTED / 未发现完整链路 | 本轮未发现独立消息编辑业务链路 |
| 消息引用 | PARTIAL | SDK Quote 发送空指针已修；引用 E2E 未验证 |
| 消息回复 | IMPLEMENTED_NOT_VERIFIED | 复用引用/发送链路；未 E2E |
| 消息 Reaction | IMPLEMENTED_NOT_VERIFIED | 源码存在（Web 有单测）；服务端/跨端未动态验证 |
| @ 群成员 | PARTIAL | 服务端 @ 校验在 SuperGroup 分支曾被绕过，本轮已修；专项测试未执行 |
| 阅后即焚 | IMPLEMENTED_NOT_VERIFIED | 源码与文档存在；本轮未做跨端销毁验证 |
| 文件和图片消息 | IMPLEMENTED_NOT_VERIFIED | 源码存在；上传/下载弱网与对象存储未验证 |
| 音频消息 | IMPLEMENTED_NOT_VERIFIED | 源码存在；未验证 |
| 视频消息 | IMPLEMENTED_NOT_VERIFIED | 源码存在；未验证 |
| 系统通知 | PARTIAL | AIM 团队/通知会话源码存在；本轮修复推送错误吞没；E2E 未执行 |
| 本地数据库 | IMPLEMENTED_NOT_VERIFIED | SDK SQLite 源码存在；进程杀死恢复未执行 |
| 事件监听器 | PARTIAL | Android/iOS 中心化事件适配已静态审计；慢消费者风险见已知问题 |
| SDK 生命周期 | PARTIAL | 退出/资源释放代码存在；未做泄漏与重连长稳验证 |
| 退出登录和资源释放 | IMPLEMENTED_NOT_VERIFIED | 源码存在；未做 Token 失效/资源释放动态验证 |

## 4. 关键边界说明

- **ClientMsgID 只代表客户端幂等键，不代表会话顺序**；会话顺序以服务端 `Seq` 为准。
- **WebSocket 已连接 ≠ 消息送达**：发送成功以服务端持久化与响应为准，接收成功以接收端持久化与 ACK/已读为准；本轮未验证全链路四方对账。
- **本地已展示 ≠ 服务端已持久化**：SDK 先写本地再发送，发送中的本地记录不能作为服务端成功凭据。
- **单测通过 ≠ 端到端可靠**：本轮单测仅覆盖权限辅助、边界计算、缺口生成等纯逻辑，不能覆盖数据库事务、MQ 重复消费、WS 乱序等系统行为。