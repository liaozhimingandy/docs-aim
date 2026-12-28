---
title: "数据库结构与表关系"
description: "原则：清理/扫描类任务必须走**部分索引**，不要对全表 where status=... 做扫描。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "database/DATABASE_SCHEMA.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（表清单与 DDL 逐条取自 `pkg/common/storage/database/pg/migrations/0001`–`0036`）
> 适用范围：Server 开发、DBA、迁移评审
> 最后更新时间：2026-12-28

## 1. 基线

| 项 | 值 |
| --- | --- |
| 数据库 | PostgreSQL 19（`config/postgres.yml`） |
| 迁移文件 | 36 个（`0001`–`0036`） |
| `CREATE TABLE` 语句数 | 66（含 `if not exists` 重复声明） |
| 空库实测唯一表数 | **60**（`TestMigrateEmptyDatabase` 在 0035 时记录 `tables=60 migrations=35`；0036 之后未复跑 → 见缺口 G-02） |
| 静态解析唯一表数 | **64**（含 `0013`/`0014` 重命名后的库内最终表名，逐字段见 [SERVER_TABLE_DICTIONARY.md](./data-dictionary)；与 60 的差异未核实，同属缺口 G-02） |
| 主键风格 | 业务表用 `text` 存 UUIDv7（带前缀）；序号类用 `bigint` |
| 时间列 | `timestamptz`（PG 侧）/ `bigint` 毫秒（消息兼容列） |
| 删除 | 以状态/位点为主（软删），物理删除接口受限 |

> **禁止**用"迁移文件个数"推断线上库版本。仓库版本、测试库版本、部署库版本必须分别记录（见 [MIGRATION_GUIDE.md](./migrations)）。

## 2. 表清单（按域分组）

### 2.1 身份与认证
`user`、`users`、`devices`、`auth_sessions`、`auth_refresh_tokens`、`auth_qr_logins`、`blacklist`、`im_user_ban_record`

### 2.2 关系
`friends`、`friend_requests`、`subscribe_users`、`user_commands`、`stranger_msg_requests`、`user_privacy_settings`

### 2.3 群组
`groups`、`group_members`、`group_requests`、`im_group_ban`、`im_group_id_retired`、`im_invite_code`、`im_invite_usage`

### 2.4 会话与消息
`conversations`、`seq_conversations`、`seq_users`、`messages`、`msg_idempotency`、`message_deletions`、`im_message_revoke`、`im_message_reaction`

### 2.5 生命周期（阅后即焚）
`im_message_lifecycle`、`im_message_lifecycle_receipt`、`im_conversation_lifecycle_policy`、`im_media_view_once`、`im_view_once_payload`

### 2.6 表情
`im_sticker_pack`、`im_sticker_sticker`、`im_sticker_user_pack`、`im_sticker_favorite`、`im_sticker_recent`、`im_sticker_custom_asset`、`im_sticker_object_migration`

### 2.7 RTC
`rtc_calls`、`rtc_group_calls`、`rtc_group_call_members`、`rtc_webhook_events`、`rtc_room_cleanup`、`rtc_reconcile_lease`、`rtc_reconcile_anomalies`

### 2.8 官方账号
`im_official_account`、`im_official_account_member`、`im_official_account_follower`、`im_official_account_post`、`im_official_account_broadcast`、`im_official_account_broadcast_delivery`、`im_official_account_menu`、`im_official_account_auto_reply`、`im_official_account_verification`、`im_official_account_verification_record`、`im_official_account_report`、`im_official_account_audit_log`

### 2.9 系统与运维
`im_account_event`、`objects`、`logs`、`version_logs`、`version_states`

## 3. 关键关系

```mermaid
erDiagram
  user ||--o{ devices : "登录设备"
  user ||--o{ auth_sessions : "会话"
  user ||--o{ friends : "双向关系(两行)"
  user ||--o{ conversations : "成员"
  conversations ||--o{ messages : "conv_id + seq"
  conversations ||--|| seq_conversations : "seq 分配"
  messages ||--o| im_message_lifecycle : "message_id"
  im_message_lifecycle ||--o{ im_message_lifecycle_receipt : "每接收者回执"
  user ||--o{ im_official_account_follower : "关注"
  im_official_account ||--o{ im_official_account_follower : ""
  im_official_account ||--o{ im_official_account_post : ""
  im_official_account ||--o{ im_official_account_broadcast : ""
  im_official_account_broadcast ||--o{ im_official_account_broadcast_delivery : "broadcast_id"
  im_official_account ||--|| user : "im_user_id 传输身份"
  rtc_group_calls ||--o{ rtc_group_call_members : "call_id"
```

## 4. 索引设计要点

| 表 | 索引 | 目的 |
| --- | --- | --- |
| `messages` | `(conversation_id, seq)` 唯一 + 普通 | 按 seq 拉取与唯一性 |
| `messages` | `(conversation_id, sender_id, client_msg_id)` | 幂等校验 |
| `im_message_lifecycle` | `(expire_at) where status='active' and expire_at is not null` | 过期扫描唯一入口 |
| `im_message_lifecycle` | `(conversation_id, seq)` | 会话内状态查询 |
| `devices` | `device_id` 唯一 + `user_id` | 设备唯一与按用户查询 |
| `im_official_account_broadcast_delivery` | `(broadcast_id, status)`、`(user_id, created_at desc)` | drain 取任务、按用户查历史 |
| `im_official_account_broadcast_delivery` | 0036 新增部分索引（在途态） | 租约扫描，避免全表 |

原则：清理/扫描类任务必须走**部分索引**，不要对全表 `where status=...` 做扫描。

## 5. 数据保留

| 数据 | 保留 |
| --- | --- |
| 消息正文 | 长期（文本）；媒体对象 15 天 |
| 阅后即焚内容 | 达条件即 `content_purged=true` |
| 审计日志 `im_official_account_audit_log` | 只追加，不更新 |
| 日志类 `logs`（SDK 日志） | 28 天（对象侧） |
| `rtc_webhook_events` | 供重试与对账，按运维策略清理 |

## 6. 与文档的一致性

- 本文件的表清单来自迁移文件，**与生产库未做对照**（禁止连生产库，见约束 18.2）。
- 生产库结构此前曾导出并为任务 #114 使用，但该导出不在文档目录内，不能作为持续依据。

## 7. 相关文档

[DATA_DICTIONARY.md](./relationships) · [MIGRATION_GUIDE.md](./migrations) · [../architecture/STORAGE_ARCHITECTURE.md](../architecture/storage-architecture)