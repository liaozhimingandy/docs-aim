---
title: "06 会话、联系人、群组"
description: "本章覆盖 internal/conversation_msg（会话）、internal/relation（好友/黑名单）、internal/group（群组/群成员/群申请）、internal/user（用户资料/在线状态/用户命令）、通知与搜索、未读数。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/06-conversation-contact-group.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


本章覆盖 `internal/conversation_msg`（会话）、`internal/relation`（好友/黑名单）、`internal/group`（群组/群成员/群申请）、`internal/user`（用户资料/在线状态/用户命令）、通知与搜索、未读数。

## 6.1 Conversation（会话）

### 数据与标识
- 表：`local_conversations`，主键 `conversation_id`（`data_model_struct.go:LocalConversation`）。
- 会话 ID 由客户端按规则生成，不依赖服务端：`getConversationIDBySessionType(sourceID, sessionType)`（`internal/conversation_msg/api.go:248-268`）。单聊为双方 ID 排序拼接，群聊为群 ID，通知为固定 ID。
- 关键字段：`ConversationType`、`UnreadCount`、`LatestMsg`、`LatestMsgSendTime`、`DraftText`、`IsPinned`、`RecvMsgOpt`、`GroupAtType`、`IsNotInGroup`。

### 主要调用链
| 能力 | 入口 | 实现 |
|---|---|---|
| 拉会话列表 | `GetAllConversationList` | 本地库直接查（`api.go:36`） |
| 分页 | `GetConversationListSplit` | 本地库 offset/limit（`api.go:40`） |
| 获取/创建单聊会话 | `GetOneConversation` | 本地算 ID → 查库 → 不存在则 `setConversation` 调服务端 `/conversation/set_conversations`（`api.go:56-90`、`conversation.go:45-53`） |
| 置顶/免打扰/草稿 | `SetConversation` / `SetConversationDraft` | 本地更新 + 服务端同步 |
| 隐藏/删除 | `HideConversation` / `DeleteConversationAndDeleteAllMsg` | 本地 + 服务端 |
| 未读总数 | `GetTotalUnreadMsgCount` | 遍历本地会话累加（`api.go:141`） |

### 未读数机制
1. **客户端权威公式**：`UnreadCount = MaxSeq - HasReadSeq`（同步时重算，`internal/conversation_msg/sync.go:67-115`）。
2. **新消息自增**：会话处理新消息时 `oldC.UnreadCount = oldC.UnreadCount + lc.UnreadCount`（`conversation_msg.go:886-891`），首条消息直接置 1（`:373-374`）。
3. **已读清零**：`markConversationMessageAsRead` 先算 peer maxSeq / maxSeq，调服务端 `/msg/mark_conversation_as_read`，再本地 `MarkConversationMessageAsReadDB` + `unread_count=0`，最后 `unreadChangeTrigger` 通知 UI（`read_drawing.go:46-104`）。
4. **单条已读**：`markMessagesAsReadByMsgID` 上报 seq 列表 + 本地递减（`read_drawing.go:107-141`）。
5. **群/通知会话**只上报 `maxSeq`，不逐条标记（`read_drawing.go:91-96`）。

> 风险：已读操作全程持有 `conversationSyncMutex`（`read_drawing.go:47-48`），大批量已读时会阻塞其他会话同步。

### 消息与会话的关联
- 会话表只存 `LatestMsg`（JSON 快照）与 `LatestMsgSendTime`，不存消息列表；消息在 `chat_logs_<conversationID>` 独立表。
- 关联键是 `conversation_id`（消息表名后缀），并非外键；**删除会话与删消息是两步操作**，可能中途失败（无事务，见 07 章）。

## 6.2 Contact / Friend 与 Blacklist

### 数据
- `local_friends`：主键复合 `(owner_user_id, friend_user_id)`（`relation.go:57-59` UUID）。
- `local_blacks`：`(owner_user_id, block_user_id)`。
- 好友申请：`local_friend_requests`（收/发两个方向，由 API 分页返回）。

### 同步策略（全量 vs 增量）
```mermaid
flowchart LR
    A[登录/同步触发] --> B{Syncer 模式}
    B -->|增量| C["/friend/get_incremental_friends<br/>带 version"]
    C --> D["Syncer.Sync：insert/update/delete + notice"]
    B -->|全量| E["Syncer.FullSync：DeleteAllFriend + 分页拉取<br/>/friend/get_friend_list（每页 100，上限 10000）"]
    D --> F[回调 OnFriendAdded/Changed/Deleted]
```
证据：`relation.go:45-132`（`friendSyncLimit = 10000`、`WithBatchPageReq` 每页 100）、`pkg/syncer/syncer.go:245-379`。

### 一致性设计
- 好友变更会顺带 ①删用户缓存 ②触发会话"头像/昵称"更新 ③触发消息发送者资料回填（`relation.go:53-56, 60-112`）。
- 黑名单变更只落库 + 回调（`relation.go:134-150`），不联动会话。

## 6.3 Group（群组/群成员/群申请）

### 数据
- `local_groups`（`group_id` 主键）、`local_group_members`（`(group_id, user_id)`）、`local_group_requests`、`local_admin_group_requests`。
- 版本表：`groupAndMemberVersionTableName()`（`group.go:89`），按群记录版本，用于增量判断。

### 同步
- 群列表：`/group/get_incremental_join_groups` / `/group/get_joined_group_list`，`groupSyncLimit` 上限（`group.go:164`）。
- 群成员：`/group/get_incremental_group_members_batch` / `/group/get_group_member_list`，`groupMemberSyncLimit` 上限（`group.go:227`）。
- 群成员变更通知：服务端通过 `GroupNotification`（contentType 1500-1599）下发，`conversation_msg` 按区间路由到 `group.DoNotification`（`notification.go:129-131`），group 内部更新成员表、触发会话（如群名/群头像变更）。

### 主要能力
建群、邀请、踢人、退群、解散、转让、禁言（群/成员）、设置群资料、群申请审批、搜索群/群成员、判断是否在群（`open_im_sdk/group.go` 27 个导出函数）。

## 6.4 User

| 能力 | 说明 |
|---|---|
| 自身资料 `getSelfUserInfo` / `setSelfInfo` | 本地库 + `/user/update_user_info` |
| 批量资料 `getUsersInfo` | 先本地缓存，未命中再 `/user/get_users_info`（`pkg/cache` LRU） |
| 在线状态订阅 | WS `WsSubUserOnlineStatus`（`long_conn_mgr.go:570-595`、`subscription.go`） |
| 用户命令 | `/user/process_user_command_*`，回调 `OnUserCommandAdd/Delete/Update` |

## 6.5 Notification（通知）

- 通知数据不走消息表？——**走**：通知以 `contentType` 区间标识，作为消息进入 `notification` 会话，由 `doNotificationManager` 统一处理（`notification.go:116-149`）。
- 分发规则（`notification.go:125-132`）：

| contentType 区间 | 处理方 |
|---|---|
| 1200–1299 好友通知 | `relation.DoNotification` |
| 1301–1399 用户通知 | `user.DoNotification` |
| 1500–1599 群通知 | `group.DoNotification` |
| 其他（会话变更 1701/1703、撤回 2101、已读回执 2200、删消息等） | `conversation.DoNotification`（`notification.go:157-171`） |

- 处理完统一 `SetNotificationSeq` 落 seq（`notification.go:136-143`），保证不重复处理。
- 顺序保证：先处理全部通知，再更新 seq —— 若中途崩溃，重启后会重复处理（幂等由各业务保证）。

## 6.6 Search

| 能力 | 实现 |
|---|---|
| 本地消息搜索 `SearchLocalMessages` | SQLite `LIKE`（`api.go:924`） |
| 会话搜索 `SearchConversation` | 调服务端（`api.go:987`） |
| 好友/群/群成员搜索 | 本地库过滤（`relation`/`group`） |

## 6.7 本地与服务端一致性

```mermaid
flowchart TB
    S[(Server<br/>MySQL/Mongo/Redis)] -->|HTTP 增量/全量| SY[Syncer]
    SY -->|insert/update/delete| L[(SQLite 本地表)]
    S -->|WS 通知/推送| N[Notification/Push]
    N -->|按 contentType 路由| B[relation/user/group/conversation]
    B -->|更新本地表 + 回调| L
    L -->|事件| UI[宿主 UI]
```

一致性要点：
1. **拉取为主**：好友/群/群成员用版本号（incremental）+ 全量兜底（FullSync 先删后拉）。
2. **推送为辅**：通知消息带来增量变更。
3. **无冲突合并**：本地写操作（如改备注）先写本地再调服务端，服务端失败时本地不会回滚 —— 见 12 章 C-03。

## 6.8 本章问题

| 编号 | 问题 | 级别 | 证据 |
|---|---|---|---|
| G-01 | 通知路由按 contentType 数值区间硬编码，新增业务类型需改 `notification.go` | P2（架构） | `notification.go:125-132` |
| G-02 | 已读操作持全局 `conversationSyncMutex`，大批量已读阻塞同步 | P2 | `read_drawing.go:47-48` |
| G-03 | 好友/群资料变更没有独立的"资料中心"，同一逻辑在 relation/group/user 三处重复 | P2 | `relation.go:60-112`、`group.go`、`user` |
| G-04 | 全量同步 `FullSync` 先 `DeleteAll` 再分页插入，**中途失败会导致本地好友/群数据为空** | **P1** | `syncer.go:347-379` |
| G-05 | `GetTotalUnreadMsgCount` 遍历全部会话（无索引聚合），会话量大时耗时 | P3 | `api.go:141` |
