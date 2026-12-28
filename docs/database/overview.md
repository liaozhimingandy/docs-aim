---
title: "数据库概览"
description: "AIM 服务端 PostgreSQL 的迁移现状、表命名约定、核心表分组，以及表字典与客户端 SQLite 的入口"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/database/pg/migrations/（0001–0036）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 数据库概览

## 1. 现状（实测）

| 项 | 值 |
| --- | --- |
| 迁移文件 | **36 个**（`0001_init.sql` → `0036_official_broadcast_delivery_inflight.sql`） |
| 建表语句涉及表名 | 66 处，去重后 **65 个** |
| 命名演进 | `0001`–`0012` 复数名 → `0013` 改单数（`users`→`app_user`）→ `0014` 加 `im_` 前缀（`app_user`→`im_user`） |
| 迁移执行 | 服务端启动时按文件名顺序执行（`POSTGRES_MIGRATE_ON_START`），不可回滚，只能前向修复 |

> 命名**并非全表统一 `im_` 前缀**：核心业务表是 `im_*`，而 `seq_conversation`、`seq_user`、`msg_idempotency` 以及 `rtc_*`、`auth_*`、`version_*` 保持无前缀。写 SQL 时以表字典为准，不要凭前缀猜。

## 2. 表分组

| 分组 | 代表表 |
| --- | --- |
| 用户与账号 | `im_user`、`im_user_ban_record`、`im_user_privacy_settings`、`im_account_event`、`im_device` |
| 认证 | `auth_session`、`auth_refresh_token`、`auth_qr_login` |
| 好友与关系 | `im_friend`、`im_friend_request`、`im_blacklist`、`stranger_msg_request`、`subscribe_users` |
| 群组 | `im_group`、`im_group_member`、`im_group_request`、`im_group_ban`、`im_group_id_retired` |
| 会话与消息 | `im_conversation`、`im_message`、`msg_idempotency`、`im_message_revoke`、`im_message_reaction`、`im_conversation_lifecycle_policy` |
| Seq | `seq_conversation`、`seq_user` |
| 阅后即焚 | `im_message_lifecycle`、`im_message_lifecycle_receipt`、`im_view_once_payload`、`im_media_view_once` |
| 表情 | `im_sticker_pack`、`im_sticker_sticker`、`im_sticker_user_pack`、`im_sticker_favorite`、`im_sticker_recent`、`im_sticker_custom_asset`、`im_sticker_object_migration` |
| 官方账号 | `im_official_account` 及 `member` / `follower` / `post` / `broadcast` / `broadcast_delivery` / `menu` / `auto_reply` / `report` / `audit_log` / `verification(_record)` |
| RTC | `rtc_call`、`rtc_group_call`、`rtc_group_call_member`、`rtc_webhook_event`、`rtc_room_cleanup`、`rtc_reconcile_anomaly`、`rtc_reconcile_lease` |
| 对象与日志 | `im_object`、`im_log`、`version_log`、`version_state` |

详细字段见 [表字典](./data-dictionary)（由生产库导出的 74KB 字段说明），关系图见 [表关系](./relationships)。

## 3. 硬约束

1. **主键 UUIDv7**：用户、群、会话、消息与业务对象主键统一 UUIDv7；`user_id` 带 `u_`、`group_id` 带 `g_`。
2. **大整数以字符串出网**：`seq`、`conversation_seq` 库内 `BIGINT`，API/JSON/WS 一律字符串。
3. **单聊会话 ID 确定性**：`si_<a>$<b>`，两端可本地推导。
4. **迁移只前向**：变更必须新增迁移文件，禁止改历史迁移；已上线迁移的修订会与现存库结构分叉。
5. **不再引入 OpenIM 上游结构**：表结构以 AIM 自身定义为准。

## 4. 相关入口

- [服务端表结构](./schema) / [表字典](./data-dictionary) / [表关系](./relationships)
- [迁移与版本](./migrations)
- [客户端 SQLite](./client-sqlite)（SDK 本地库，表名与服务端对齐）
- 服务端侧说明：[服务端数据库与迁移](/server/database)