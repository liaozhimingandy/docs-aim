---
title: "消息链路与可靠性"
description: "一条消息从 WebSocket 发送到对端可见的完整链路，以及 Seq 分配、幂等、Kafka 消费确认的可靠性设计"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "docs/MESSAGE_FLOW.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 消息链路与可靠性

本页是 `aim-server/docs/MESSAGE_FLOW.md` 的整理版，结论与当前代码一致；原文见 `server/reference/MESSAGE_FLOW.md`。

## 1. 在线单聊发送路径

::: warning 两条入口，客户端实际走 REST
服务端同时支持 **REST `POST /msg/send_msg`** 与 **WebSocket 指令 `1003 (WSSendMsg)`**。
当前 SDK Core 封装的是 **REST `POST /msg/send_msg`**（`api.go` 中的 `SendMsg`），WS 下行只用于收消息与事件。下面的时序以 REST 为主链路。
:::

```mermaid
sequenceDiagram
  participant C as 客户端
  participant API as aim-api
  participant RPC as msg-rpc
  participant KF as Kafka
  participant MT as aim-msgtransfer
  participant PG as PostgreSQL
  participant RD as Redis
  participant GW as aim-msggateway
  participant P as aim-push
  C->>API: POST /msg/send_msg（clientMsgID / conversationID / content）
  API->>RPC: 关系校验 + 幂等抢占 + Seq 分配
  RPC->>KF: toRedis / toPG / toPush
  KF->>MT: toPG 消费
  MT->>PG: 写 im_messages
  KF->>MT: toRedis 消费
  MT->>RD: 更新会话 Seq / 未读
  RPC-->>C: send_msg 响应（serverMsgID + seq）
  RPC->>GW: 在线端经长连接下发
  RPC->>P: 离线走推送
  MT->>C: 客户端按 seq 拉增量补齐
```

## 2. 存储语义

| 位置 | 存什么 |
| --- | --- |
| PostgreSQL | 消息正文（`im_message`）、会话（`im_conversation`）、好友与群、Seq 水位（`seq_conversation` / `seq_user`）、幂等表（`msg_idempotency`） |
| Redis | 会话最新 Seq、未读数、在线状态、Seq 分配缓存（`aim:{env}:` 前缀） |
| Kafka | 异步管道，按分区保证顺序 |

`toRedis` 与 `toPG` 使用**不同消费者组与分区策略**，进度独立，允许短暂不一致。

## 3. Seq 分配规则（重要）

- 分配下界 = `max(Redis 高水位, PostgreSQL 已持久化最大 Seq, seq_conversation.min_seq/max_seq)`，**绝不低于已持久化值**。
- Redis 与 PostgreSQL 高水位不一致时**拒绝分配**并告警，不再从初始值重来。
- Redis 缓存丢失时从 PostgreSQL 恢复，而不是从 0 开始。
- 允许 Seq 空洞（并发/重试），**不允许复用**已持久化 Seq。

已知限制（真实存在，未解决）：`seq_conversation` 水位记录缺失需人工介入；跨分片会话的全局单调性未额外保证。

## 4. 消费确认

| Topic | 策略 | 代价 |
| --- | --- | --- |
| `toPG` | 写失败不提交 offset | 重放期间可能重复写，靠唯一键与幂等状态收敛 |
| `toRedis` | 按分区独立提交 | 单分区失败不回退其他分区，避免整批重复放大 |

## 5. ClientMsgID 幂等

- 业务键：`conversation_id + sender_id + client_msg_id`，唯一约束。
- 状态机：`RESERVED` → `SEQ_ASSIGNED` → `PERSISTED`。
- 重复到达时：已 `PERSISTED` 直接返回原 `serverMsgID` 与 `Seq`；中间态等待/复用已分配 Seq；写入失败回退状态以便重试复用同一 Seq。

已知限制：超时残留的 `RESERVED` 记录目前**没有自动回收任务**，需要清理策略；跨实例极端并发依赖唯一索引冲突兜底。

## 6. 媒体消息

1. 客户端先经 `third-rpc` 拿上传凭证/预签名地址，**直传 RustFS**，不经服务端中转。
2. 上传成功后把对象地址、大小、哈希写入消息 content，按普通消息发送。
3. 接收方从 RustFS 下载；非公开读时用预签名地址。
4. 上传中断、对象不存在（404）、凭证无权限（403）返回明确错误码，**不落半成品消息**。

## 7. 客户端需要配合的点

- `client_msg_id` 必须稳定（重发复用同一个），否则会产生重复消息。
- 本地状态：发送中 / 失败可重发 / 成功无指示，见 [消息气泡与状态](/clients/android/design-system)。
- 增量拉取用 `seq`，不要用时间戳翻页。