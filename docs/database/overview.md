---
title: "数据库概览"
description: "PostgreSQL 迁移统计口径、最终表命名与分组、硬约束及文档入口"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/database/pg/migrations/（0001–0036）"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# 数据库概览

## 1. 现状（静态解析，2026-12-29）

| 项 | 值 | 口径 |
| --- | --- | --- |
| 迁移文件 | **36 个**（`0001_init.sql` → `0036_official_broadcast_delivery_inflight.sql`） | 仓库文件计数 |
| `CREATE TABLE` 语句 | **65** 条 | 静态解析 SQL（去除注释后） |
| 曾创建的唯表名 | **64** 个 | 按名称去重 |
| 静态解析最终表 | **59 张** | 按文件顺序执行 CREATE / ALTER RENAME / DROP 后得到的最终表名 |
| 历史删除/退役表名 | `message_deletions`、`version_states`、`subscribe_users`、`user_privacy_settings`、`aim_id_retired`、`im_sticker_object_migration` 等（`version_logs` 曾删除后重建并重命名为 `version_log`） | — |
| 隔离空库完整迁移后的表数 | **NOT_VERIFIED** | 本轮未启动隔离空库执行全部迁移 |
| 线上数据库表数 | **NOT_VERIFIED** | 本轮禁止连接/查询生产库 |

> 统计差异说明：历史文档中的 60 / 64 / 65 分别来自空库测试旧日志、旧静态解析（未按语句顺序扣除 DROP/RENAME）与不同时间点口径；本文统一以上表为准，并在校验脚本中自动重算。

## 2. 最终表清单（按域分组，共 59 张）

| 分组 | 表 |
| --- | --- |
| 用户与认证（7） | `im_user`、`im_user_ban_record`、`im_device`、`auth_session`、`auth_refresh_token`、`auth_qr_login`、`im_account_event` |
| 好友与关系（5） | `im_friend`、`friend_request`、`im_blacklist`、`stranger_msg_request`、`user_command` |
| 群组（7） | `im_group`、`group_member`、`group_request`、`im_group_ban`、`im_group_id_retired`、`im_invite_code`、`im_invite_usage` |
| 会话与消息（7） | `im_conversation`、`im_message`、`msg_idempotency`、`im_message_revoke`、`im_message_reaction`、`seq_conversation`、`seq_user` |
| 阅后即焚（5） | `im_conversation_lifecycle_policy`、`im_message_lifecycle`、`im_message_lifecycle_receipt`、`im_media_view_once`、`im_view_once_payload` |
| 表情（6） | `im_sticker_pack`、`im_sticker_sticker`、`im_sticker_user_pack`、`im_sticker_favorite`、`im_sticker_recent`、`im_sticker_custom_asset` |
| 官方账号（12） | `im_official_account`、`_member`、`_follower`、`_verification`、`_verification_record`、`_post`、`_broadcast`、`_broadcast_delivery`、`_audit_log`、`_report`、`_menu`、`_auto_reply`（均以 `im_official_account` 为前缀） |
| RTC（7） | `rtc_call`、`rtc_group_call`、`rtc_group_call_member`、`rtc_webhook_event`、`rtc_room_cleanup`、`rtc_reconcile_anomaly`、`rtc_reconcile_lease` |
| 对象与日志（3） | `im_object`、`im_log`、`version_log` |

> 命名并非全表统一 `im_` 前缀：`friend_request`、`group_member`、`group_request`、`seq_conversation`、`seq_user`、`msg_idempotency`、`rtc_*`、`auth_*`、`version_log` 等保持各自前缀。SQL 以表字典/最终表清单为准。

详细字段见 [表字典](./data-dictionary)（静态解析生成，含历史表章节标注），关系见 [表关系](./relationships)。

## 3. 硬约束

1. 主键 UUIDv7：用户、群、会话、消息与业务对象主键统一 UUIDv7；`user_id` 带 `u_`、`group_id` 带 `g_`。
2. 大整数以字符串出网：`seq`、`conversation_seq` 库内 BIGINT，API/JSON/WS 一律字符串。
3. 单聊会话 ID 确定性：`si_<a>$<b>`。
4. 迁移只前向：禁止修改历史迁移；线上迁移需评审与回滚/前向修复方案。
5. 不再引入 OpenIM 上游结构。

## 4. 相关入口

- [服务端表结构](./schema) / [表字典](./data-dictionary) / [表关系](./relationships) / [迁移与版本](./migrations) / [客户端 SQLite](./client-sqlite)
- 校验脚本：`node scripts/validate-consistency.mjs`（迁移静态解析与文档统计口径）
