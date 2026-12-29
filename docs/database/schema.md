---
title: "数据库结构与表关系"
description: "迁移最终表清单、关键关系与索引设计要点；静态解析口径与未验证项"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/database/pg/migrations/0001-0036"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# 数据库结构与表关系

> 本文按 `migrations/0001`–`0036` 静态解析（按语句顺序应用 CREATE / RENAME / DROP）；未连接生产库，未执行隔离空库迁移（空库最终表数 **NOT_VERIFIED**）。

## 1. 基线

| 项 | 值 |
| --- | --- |
| 数据库 | PostgreSQL（配置驱动；版本以部署环境为准） |
| 迁移文件 | 36 个（`0001`–`0036`） |
| `CREATE TABLE` 语句 | 65 条（含 `if not exists` 重复声明） |
| 曾创建唯一表名 | 64 个 |
| 静态解析最终表 | **59 张** |
| 隔离空库迁移实测 | **NOT_VERIFIED**（本轮未执行） |
| 主键风格 | 业务表用 `text` 存 UUIDv7（带前缀）；序号类用 `bigint` |
| 时间列 | `timestamptz` / 兼容毫秒 `bigint` |
| 删除 | 以状态/位点软删为主，物理删除接口受限 |

## 2. 最终表清单（59 张）

### 2.1 身份与认证
`im_user`、`im_user_ban_record`、`im_device`、`auth_session`、`auth_refresh_token`、`auth_qr_login`、`im_account_event`

### 2.2 关系
`im_friend`、`friend_request`、`im_blacklist`、`stranger_msg_request`、`user_command`

### 2.3 群组
`im_group`、`group_member`、`group_request`、`im_group_ban`、`im_group_id_retired`、`im_invite_code`、`im_invite_usage`

### 2.4 会话与消息
`im_conversation`、`im_message`、`msg_idempotency`、`im_message_revoke`、`im_message_reaction`、`seq_conversation`、`seq_user`

### 2.5 生命周期（阅后即焚）
`im_conversation_lifecycle_policy`、`im_message_lifecycle`、`im_message_lifecycle_receipt`、`im_media_view_once`、`im_view_once_payload`

### 2.6 表情
`im_sticker_pack`、`im_sticker_sticker`、`im_sticker_user_pack`、`im_sticker_favorite`、`im_sticker_recent`、`im_sticker_custom_asset`

### 2.7 RTC
`rtc_call`、`rtc_group_call`、`rtc_group_call_member`、`rtc_webhook_event`、`rtc_room_cleanup`、`rtc_reconcile_anomaly`、`rtc_reconcile_lease`

### 2.8 官方账号
`im_official_account`、`im_official_account_member`、`im_official_account_follower`、`im_official_account_post`、`im_official_account_broadcast`、`im_official_account_broadcast_delivery`、`im_official_account_menu`、`im_official_account_auto_reply`、`im_official_account_verification`、`im_official_account_verification_record`、`im_official_account_report`、`im_official_account_audit_log`

### 2.9 系统与运维
`im_object`、`im_log`、`version_log`

> 历史表（非最终 schema）：`message_deletions`、`version_states`、`subscribe_users`、`user_privacy_settings`、`aim_id_retired`、`im_sticker_object_migration`；`version_logs` 在 `0003` 删除并重建后经 `0013` 重命名为 `version_log`。这些名字不得出现在当前表结构假设中。

## 3. 关键关系

```mermaid
erDiagram
  im_user ||--o{ im_device : "登录设备"
  im_user ||--o{ auth_session : "会话"
  im_user ||--o{ im_friend : "双向关系(两行)"
  im_user ||--o{ im_conversation : "成员"
  im_conversation ||--o{ im_message : "conversation_id + seq"
  im_conversation ||--|| seq_conversation : "seq 分配"
  im_message ||--o| im_message_lifecycle : "message_id"
  im_message_lifecycle ||--o{ im_message_lifecycle_receipt : "每接收者回执"
  im_user ||--o{ im_official_account_follower : "关注"
  im_official_account ||--o{ im_official_account_post : ""
  im_official_account ||--o{ im_official_account_broadcast : ""
  im_official_account_broadcast ||--o{ im_official_account_broadcast_delivery : "broadcast_id"
  rtc_group_call ||--o{ rtc_group_call_member : "call_id"
```

## 4. 索引设计要点

| 表 | 索引/约束 | 目的 |
| --- | --- | --- |
| `im_message` | `(conversation_id, seq)` 唯一 | 按 seq 拉取与唯一性 |
| `im_message` | `(conversation_id, sender_id, client_msg_id)` | 幂等校验 |
| `im_message_lifecycle` | 部分索引 `expire_at where status='active'` | 过期扫描 |
| `im_device` | `device_id` 唯一 + `user_id` | 设备唯一与查询 |
| `im_official_account_broadcast_delivery` | `(broadcast_id, status)`、`(user_id, created_at desc)`、在途态部分索引 | drain 与租约扫描 |

原则：清理/扫描任务必须走部分索引，避免全表 `where status=...`。

## 5. 数据保留

| 数据 | 保留策略 |
| --- | --- |
| 消息正文 | 长期（文本）；聊天媒体对象默认 15 天 |
| 表情素材 | 永久保存（对象存储） |
| 头像 | 独立分组保护 |
| SDK 日志 | 28 天 |
| 阅后即焚内容 | 达条件后 `content_purged=true`；对象物理清理需单独验证 |
| 官方账号审计日志 | 只追加，不更新 |

## 6. 与生产库关系

本轮**未连接生产数据库**，文档统计来自迁移静态解析；生产库实际迁移状态与表数量为 **NOT_VERIFIED**，不得以本文推断线上已执行到 `0036`。

## 7. 相关文档

[数据库概览](./overview) · [表字典（逐字段静态生成）](./data-dictionary) · [表关系说明](./relationships) · [迁移与版本](./migrations)
