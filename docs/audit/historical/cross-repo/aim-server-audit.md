---
title: "AIM_SERVER_AUDIT"
description: "逐文件阅读：internal/api/{msg,ephemeral,router,avatar,sticker}.go、internal/rpc/msg/{send,revoke,ephemeral,server}.go、 internal/msgtransfer/online_"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_SERVER_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 审计范围与方法

逐文件阅读：`internal/api/{msg,ephemeral,router,avatar,sticker}.go`、`internal/rpc/msg/{send,revoke,ephemeral,server}.go`、
`internal/msgtransfer/online_msg_to_pg_handler.go`、`pkg/common/storage/database/{ephemeral,*.go}`、
`pkg/common/storage/database/pg/{ephemeral,msg_store,conversation,msg_idempotency}.go`、`pkg/notification/msg.go`、
迁移目录 0001–0030，并用真实 PostgreSQL 跑通全部迁移与 7 项集成测试。

## 2. 发现

### SER-01（P1，已修复）一次性查看可跨会话取正文

* 位置：`internal/api/ephemeral.go` `OpenViewOnce`
* 触发：任意登录用户，属于会话 A，携带 `conversation_id=A` 与属于会话 B 的 `message_id`
* 影响：通过一次性打开接口读取**其它会话**的一次性媒体正文 —— 跨用户数据泄露
* 根因：只做了「调用者在 conversation_id 里」的成员校验，没有校验 message 的归属
* 修复：新增 `GetMessageSender(messageID) -> (senderID, conversationID)`（`pg/ephemeral.go`），
  在读取保险箱前比对 `conversationID != req.ConversationID` 直接 403
* 测试：`TestEphemeralMessageSenderLookup`（存在/不存在两种分支）+ 接口层逻辑审查

### SER-02（P1，已修复）发送方打开自己的 view_once 媒体会消耗额度

* 位置：`internal/api/ephemeral.go` `OpenViewOnce`
* 影响：自己发的「仅查看一次」图片，自己也只能看一次，第二次 403 —— 产品上明显错误
* 修复：`caller == senderID` 时直接返回正文（60s 窗口），不写 `im_media_view_once`，广播也不发
* 测试：集成测试覆盖「不同用户各自一次」；发送方分支由代码路径保证（不落记录）

### SER-03（P2，已修复）生命周期查询缺会话过滤

* 位置：`MarkRead`、`GetStatus`
* 影响：可用别的会话的 `message_id` 探测其生命周期状态（时间戳、是否被读）
* 修复：结果集按 `rec.ConversationID != req.ConversationID` 过滤掉

### SER-04（P2，已修复）过期清除正文时残留推送/附件扩展

* 位置：`pg/ephemeral.go` `PurgeMessageContent`
* 影响：过期只清了 `content`/`ex`，`offline_push`（含标题描述）、`attached_info`、`at_user_id_list` 仍在库里
* 修复：一并置空，仅保留 `server_msg_id/seq/content_type/send_time/status/options`

### SER-05（P2，未修复）生命周期事件通知会落成消息行并消耗 seq

* 位置：`internal/api/ephemeral.go` `broadcastLifecycleEvent`
* 现状：事件通过 `Client.SendMsg` 发出，字段带 `history=false`，但链路仍会分配 seq 并写 `im_message`
* 影响：读一次消息可能产生一条 2103 行；会话 `max_seq` 被无意义推进；历史分页会见到 2103 行（与 2101 撤回通知同样的既有代价）
* 未修原因：要改成「只推网关不进 Kafka」需要动 gateway 的投递入口，属架构变更，按规则先出方案不动手
* 建议：短期在客户端按 content_type 过滤；中期给 gateway 增加 `push_only` 通道

## 3. 未发现问题的检查项（明确写出，避免"只看了一半"）

* SQL 注入：`fmt.Sprintf` 拼 SQL 的 7 处全部是「列名白名单 + 值走参数」（`conversation.go:95`、`friend.go:92/216`、`group.go:84`、`group_member.go:119`、`user.go:60`、`friend_request.go:85`），未发现注入面。
* 幂等：`reserveIdempotency` 的 `RESERVED` 租约语义与 `on conflict (server_msg_id) do nothing` + `ErrDuplicateKey` 组合正确。

## 4. 未验证

* RTC/LiveKit：本轮只读配置，**没有验证 ICE/SDP 公布的地址是否含真实服务器 IP**，也没有跑通话。
* 生产库 Schema 漂移：不允许连生产库，**未比对**。
* 多实例并发领取：逻辑用 `SKIP LOCKED`，但**没有做多实例压测**。
