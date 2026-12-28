---
title: "消息与会话"
description: "SDK 侧的消息发送、接收、状态、已读、撤回、本地检索与会话管理的实际行为"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "aim_sdk/、client/、pkg/api/"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 消息与会话

## 1. 发送链路

SDK 的 `SendMsg` 走 **REST `POST /msg/send_msg`**（不是 WS 上行）。调用方必须提供稳定的 `client_msg_id`，SDK 会用它在重试时保持幂等。

```mermaid
sequenceDiagram
  participant UI as 客户端 UI
  participant SDK as SDK Core
  participant SRV as aim-server
  participant DB as 本地 SQLite
  UI->>SDK: SendMsg（client_msg_id 固定）
  SDK->>DB: 落本地消息（状态：发送中）
  SDK->>SRV: POST /msg/send_msg
  alt 成功
    SRV-->>SDK: serverMsgID + seq
    SDK->>DB: 更新为成功（写 seq）
    SDK-->>UI: im.message.send_success
  else 失败
    SDK->>DB: 标记失败（可重发）
    SDK-->>UI: im.message.send_failed（带 error）
  end
```

发送状态展示规则（三端统一）：**发送中显示、失败可重发、成功后无指示**，指示放在气泡左侧。

## 2. 接收

| 来源 | 事件 |
| --- | --- |
| 在线 | `im.message_received` |
| 批量 / 离线补发 | `im.offline_message`、批量监听器 |
| 仅在线消息（阅后即焚等） | `im.online_only_message` |
| 业务通知（系统账号、官方账号） | `im.business.message_received` |

断线重连后**必须**按 `conversation_id + seq` 增量拉取，不要依赖事件补发。

## 3. 已读与撤回

| 能力 | 行为 |
| --- | --- |
| 已读位点 | 上报会话已读 seq；服务端 `CONVERSATION_HAS_READ_SEQ` + `SEQ_USER_READ` |
| 已读回执 | `im.read_receipt` 事件 |
| 撤回 | 发起撤回后本地消息打标记；对端收 `im.message_revoked`；失败消息重发成功后再撤回不得残留旧失败记录 |
| 删除 | 本地删除与服务端删除分离，`im.message_deleted` 只代表服务端 |

## 4. 本地检索（`im.search`）

- 当前检索**以本地 SQLite 为主**（P1-1 已落地），不依赖服务端全文索引。
- 结果包含会话、发送者、命中片段；分页由本地库完成。
- 限制：换设备后历史需先同步才有结果。

## 5. 会话管理

| 能力 | 说明 |
| --- | --- |
| 会话列表 | 置顶在前，其余按最后消息时间倒序；不做聚合置顶 |
| 未读 | 数字角标在头像**右上角**；静音会话有未读只显示红点 |
| 免打扰 | 会话级 + 全局级（`USER_GLOBAL_RECV_MSG_OPT_KEY`） |
| 草稿 / 置顶 | 本地保存，服务端同步置顶状态 |
| 单聊会话 ID | `si_<a>$<b>` 可本地推导，未拉取也能先建列表项 |

## 6. 阅后即焚

- 消息带生命周期字段（TTL / 读取后销毁）；SDK 负责本地计时与销毁，服务端负责下发生命周期与回执。
- 多端一致：一端读取后其他端应同步销毁，不能只焚一端。
- 离线补发不得绕过销毁策略。

## 7. 原始文档

`sdk/reference/` 下的 `architecture/AIM_CLIENT_IM_RTC_ARCHITECTURE.md` 与 `platform/AIM_SDK_API_REFERENCE.md` 给出方法级细节。