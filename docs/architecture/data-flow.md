---
title: "数据流与一致性边界"
description: "端到端数据流的阅读入口：区分业务时序、持久化边界与一致性补偿，避免与 business-flows 重复"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/architecture/data-flow.md"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# 数据流与一致性边界

本页是数据流主题的**导航与一致性边界说明**；逐步时序图（登录、WS、消息、文件、RTC、多端同步、官方账号、阅后即焚）统一维护在 [核心业务流程（时序）](./business-flows)，本文不再复制同一正文。

## 1. 数据流分层

```mermaid
flowchart LR
  C[客户端 / SDK Core] -->|HTTPS REST| API[aim-api]
  C -->|WSS 10001| GW[msggateway]
  API --> RPC[内部 RPC 服务]
  RPC --> PG[(PostgreSQL)]
  RPC --> RD[(Redis)]
  RPC --> K[(Kafka)]
  RPC --> OSS[(RustFS / S3)]
  RPC --> LK[LiveKit]
  GW --> RD
  LK -->|Webhook /rtc/webhook/livekit| API
```

## 2. 一致性边界

| 链路 | 权威状态 | 补偿/收敛方式 | 证据状态 |
| --- | --- | --- | --- |
| 消息发送 | PostgreSQL `im_message` + 会话 seq | `client_msg_id` 幂等；断线按 seq 补拉 | IMPLEMENTED（代码与路由） |
| 会话/已读 | PostgreSQL 会话与已读位点 | `conversationUpdate` + 增量接口 | IMPLEMENTED |
| 对象媒体 | RustFS + `im_object` 元数据 | 预签名 URL 取对象；客户端本地磁盘缓存 | IMPLEMENTED |
| RTC 业务态 | `rtc_call` / `rtc_group_call` | Webhook + `rtc_reconcile_lease` 对账 | Server 代码存在；媒体网络 PARTIAL/NOT_VERIFIED |
| 官方账号广播 | `im_official_account_broadcast_delivery` 台账 | crontask 租约 drain；`PENDING→SENDING→DELIVERED/FAILED/SKIPPED` | IMPLEMENTED（代码/测试记录；本轮未复跑） |
| 阅后即焚 | `im_message_lifecycle*`、`im_view_once_payload` | 服务端权威计时/销毁；客户端清理本地缓存 | Server/SDK 代码存在；端到端 NOT_VERIFIED |

## 3. 阅读顺序

1. 先看 [核心业务流程（时序）](./business-flows) 对应链路；
2. 再看 [RTC 架构](./rtc-architecture)（网络与媒体边界）、[官方账号](./official-account) 与 [阅后即焚](./ephemeral-message)；
3. 字段与表结构分别以 [API 文档](/api/rest/) 与 [数据库文档](/database/overview) 为准。
