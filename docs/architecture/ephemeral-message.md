---
title: "阅后即焚与一次性查看架构"
description: "Server 生命周期表、6 个 /msg/ephemeral 接口、销毁语义与各端证据状态"
status: PARTIAL
source:
  repository: aim-server
  path: "pkg/common/storage/database/pg/migrations/0030_ephemeral_message.sql、internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# 阅后即焚与一次性查看架构

> Server 侧表与接口已存在；客户端/端到端销毁链路未在本轮重新验证，整体状态为 **PARTIAL**。

## 1. 数据模型（迁移 `0030_ephemeral_message.sql`）

| 表 | 作用 |
| --- | --- |
| `im_conversation_lifecycle_policy` | 会话级默认生命周期策略 |
| `im_message_lifecycle` | 每条消息的生命周期策略（TTL、最大查看次数、触发方式、销毁状态） |
| `im_message_lifecycle_receipt` | 每个接收者的已读/查看回执（计时起点） |
| `im_media_view_once` | 媒体一次性查看状态 |
| `im_view_once_payload` | 一次性查看内容保险箱 |

## 2. 接口（`/msg/ephemeral` 6 个）

`get_policy`、`set_policy`、`read`、`get_status`、`open_view_once`、`view_once_status`。它们计入 `/msg` 一级前缀 27 条之内。

## 3. 语义约束

- 已读即开始计时（或达到次数上限）；销毁后内容不可恢复，服务端与客户端本地库/缓存都必须清理。
- 断网/多设备场景以服务端权威状态收敛，客户端不得自行延长生命周期。
- 离线消息、Push、多设备同步与新增通道都必须尊重生命周期状态。
- 媒体对象仍受对象存储保留策略约束；阅后即焚的状态字段不等同于对象已在对象存储物理删除（物理清理链路需单独验证）。

## 4. 证据与未验证项

| 层 | 状态 | 说明 |
| --- | --- | --- |
| Server 表/接口 | IMPLEMENTED | 迁移 `0030`、路由 6 条存在 |
| SDK Core | PARTIAL | 有相关实现/调用；本轮未复跑全量测试 |
| Android/iOS/Web | PARTIAL | 有代码入口/历史实现记录；本轮未做端到端销毁抓包与真机复验 |
| 断网/多设备/异常恢复 | NOT_VERIFIED | 缺少本轮实测证据 |

## 5. 相关文档

[API 专项接口](/api/rest/official-rtc-sticker) · [数据库概览](/database/overview) · [官方账号架构](./official-account)
