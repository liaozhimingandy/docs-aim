---
title: "客户端本地表结构（SDK Core · SQLite / IndexedDB）"
description: "SDK Core 本地 SQLite 持久化表与同步/离线缓存约定"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "database/CLIENT_SQLITE_SCHEMA.md"
  commit: UNKNOWN
lastVerified: 2026-12-29
---


> 状态：**IMPLEMENTED（静态生成）**
>
> 生成方式：`docs/scripts/gen-client-schema.ps1` 静态解析 SDK Core 源码中的 GORM 模型与建表语句，未打开任何本地 SQLite 文件、未连真机数据库。
> 权威源为源码本身；每会话消息表、阅后即焚表、KV 表是代码内联 DDL，其余表由 GORM `AutoMigrate` 按模型标签生成，实际列类型以设备上 `PRAGMA table_info` 为准（本轮未执行）。
> 生成日期：2026-12-28

## 1. 客户端存储形态

| 端 | 本地库 | 实现位置 | 建表方式 |
| --- | --- | --- | --- |
| Android / iOS / macOS / Windows | SQLite（单文件，按登录用户隔离） | `pkg/db/db_init.go`（`gorm.io/driver/sqlite`） | `AutoMigrate` 迁移 15 个模型 + 代码内联 DDL 补充表 |
| Web（wASM） | IndexedDB | `wasm/indexdb/`（16 个模型文件，与 SQLite 端同构） | 由 wasm 侧 `exec` 建库，模型清单与 SQLite 端一一对应 |

SQLite 库文件路径由 `DataBase.dbPath` 决定，每个登录账号独立（`databaseFilePath` 在 `dbPath` 为空时直接报错 `no database path prepared for this account`）。

## 2. 表清单

| # | 表名 | 模型结构体 | 字段数 | 来源 |
| --- | --- | --- | --- | --- |
| 1 | `im_admin_group_request` | `LocalAdminGroupRequest` | 0 | AutoMigrate / GORM 模型 |
| 2 | `im_app_sdk_version` | `LocalAppSDKVersion` | 2 | AutoMigrate / GORM 模型 |
| 3 | `im_blacklist` | `LocalBlack` | 9 | AutoMigrate / GORM 模型 |
| 4 | `im_conversation` | `LocalConversation` | 24 | AutoMigrate / GORM 模型 |
| 5 | `im_conversation_unread_message` | `LocalConversationUnreadMessage` | 4 | AutoMigrate / GORM 模型 |
| 6 | `im_friend` | `LocalFriend` | 11 | AutoMigrate / GORM 模型 |
| 7 | `im_friend_request` | `LocalFriendRequest` | 14 | AutoMigrate / GORM 模型 |
| 8 | `im_group` | `LocalGroup` | 18 | AutoMigrate / GORM 模型 |
| 9 | `im_group_member` | `LocalGroupMember` | 12 | AutoMigrate / GORM 模型 |
| 10 | `im_group_request` | `LocalGroupRequest` | 24 | AutoMigrate / GORM 模型 |
| 11 | `im_message` | `LocalChatLog` | 19 | AutoMigrate / GORM 模型 |
| 12 | `im_message_reaction_extension` | `LocalChatLogReactionExtensions` | 2 | AutoMigrate / GORM 模型 |
| 13 | `im_notification_seq` | `NotificationSeqs` | 2 | AutoMigrate / GORM 模型 |
| 14 | `im_sending_message` | `LocalSendingMessages` | 3 | AutoMigrate / GORM 模型 |
| 15 | `im_seq` | `LocalSeq` | 2 | AutoMigrate / GORM 模型 |
| 16 | `im_seq_data` | `LocalSeqData` | 2 | AutoMigrate / GORM 模型 |
| 17 | `im_stranger` | `LocalStranger` | 9 | AutoMigrate / GORM 模型 |
| 18 | `im_sync_version` | `LocalVersionSync` | 6 | AutoMigrate / GORM 模型 |
| 19 | `im_upload` | `LocalUpload` | 5 | AutoMigrate / GORM 模型 |
| 20 | `im_user` | `LocalUser` | 9 | AutoMigrate / GORM 模型 |
| 21 | `im_user_command` | `LocalUserCommand` | 6 | AutoMigrate / GORM 模型 |
| 22 | `im_message_<conversationID>` | — | — | 代码内联 DDL（每会话一张） |
| 23 | `im_message_err_<conversationID>` | — | — | 代码内联 DDL（每会话一张，失败消息） |
| 24 | `im_message_lifecycle` | — | — | 代码内联 DDL（阅后即焚生命周期） |
| 25 | `im_ephemeral_policy` | — | — | 代码内联 DDL（会话级焚毁策略） |
| 26 | `aim_storage_kv` | — | — | 代码内联 DDL（通用 KV） |

## 3. GORM 模型表（逐字段）

### `im_admin_group_request`

结构体嵌入：`LocalGroupRequest`，字段与对应表一致。

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `group_id` | varchar(64) | 主键 | string |
| `group_name` | string | — | string |
| `notification` | varchar(255) | — | string |
| `introduction` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `status` | int32 | — | int32 |
| `creator_user_id` | varchar(64) | — | string |
| `group_type` | int32 | — | int32 |
| `owner_user_id` | varchar(64) | — | string |
| `member_count` | int32 | — | int32 |
| `user_id` | varchar(64) | 主键 | string |
| `nickname` | varchar(255) | — | string |
| `user_face_url` | varchar(255) | — | string |
| `handle_result` | int32 | — | int32 |
| `req_msg` | varchar(255) | — | string |
| `handle_msg` | varchar(255) | — | string |
| `req_time` | int64 | — | int64 |
| `handle_user_id` | varchar(64) | — | string |
| `handle_time` | int64 | — | int64 |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |
| `join_source` | int32 | — | int32 |
| `inviter_user_id` | string | — | string |

### `im_app_sdk_version`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `version` | varchar(255) | 主键 | string |
| `installed` | bool | — | bool |

### `im_blacklist`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `owner_user_id` | varchar(64) | 主键 | string |
| `block_user_id` | varchar(64) | 主键 | string |
| `nickname` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `add_source` | int32 | — | int32 |
| `operator_user_id` | varchar(64) | — | string |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |

### `im_conversation`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `conversation_id` | char(128) | 主键 | string |
| `conversation_type` | int32 | — | int32 |
| `user_id` | char(64) | — | string |
| `group_id` | char(128) | — | string |
| `show_name` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `recv_msg_opt` | int32 | — | int32 |
| `unread_count` | int32 | — | int32 |
| `group_at_type` | int32 | — | int32 |
| `latest_msg` | varchar(1000) | — | string |
| `latest_msg_send_time` | int64 | 索引 index_latest_msg_send_time | int64 |
| `draft_text` | string | — | string |
| `draft_text_time` | int64 | — | int64 |
| `is_pinned` | bool | — | bool |
| `is_private_chat` | bool | — | bool |
| `burn_duration` | int32 | 默认 30 | int32 |
| `is_not_in_group` | bool | — | bool |
| `update_unread_count_time` | int64 | — | int64 |
| `attached_info` | varchar(1024) | — | string |
| `ex` | varchar(1024) | — | string |
| `max_seq` | int64 | — | int64 |
| `min_seq` | int64 | — | int64 |
| `msg_destruct_time` | int64 | 默认 604800 | int64 |
| `is_msg_destruct` | bool | 默认 false | bool |

### `im_conversation_unread_message`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `conversation_id` | char(128) | 主键 | string |
| `client_msg_id` | char(64) | 主键 | string |
| `send_time` | int64 | — | int64 |
| `ex` | varchar(1024) | — | string |

### `im_friend`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `owner_user_id` | varchar(64) | 主键 | string |
| `friend_user_id` | varchar(64) | 主键 | string |
| `remark` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `add_source` | int32 | — | int32 |
| `operator_user_id` | varchar(64) | — | string |
| `name` | varchar | — | string |
| `face_url` | varchar | — | string |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |
| `is_pinned` | bool | — | bool |

### `im_friend_request`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `from_user_id` | varchar(64) | 主键 | string |
| `from_nickname` | varchar | — | string |
| `from_face_url` | varchar | — | string |
| `to_user_id` | varchar(64) | 主键 | string |
| `to_nickname` | varchar | — | string |
| `to_face_url` | varchar | — | string |
| `handle_result` | int32 | — | int32 |
| `req_msg` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `handler_user_id` | varchar(64) | — | string |
| `handle_msg` | varchar(255) | — | string |
| `handle_time` | int64 | — | int64 |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |

### `im_group`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `group_id` | varchar(64) | 主键 | string |
| `name` | string | — | string |
| `notification` | varchar(255) | — | string |
| `introduction` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `status` | int32 | — | int32 |
| `creator_user_id` | varchar(64) | — | string |
| `group_type` | int32 | — | int32 |
| `owner_user_id` | varchar(64) | — | string |
| `member_count` | int32 | — | int32 |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |
| `need_verification` | int32 | — | int32 |
| `look_member_info` | int32 | — | int32 |
| `apply_member_friend` | int32 | — | int32 |
| `notification_update_time` | int64 | — | int64 |
| `notification_user_id` | string | — | string |

### `im_group_member`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `group_id` | varchar(64) | 主键 | string |
| `user_id` | varchar(64) | 主键 | string |
| `nickname` | varchar(255) | — | string |
| `user_group_face_url` | varchar(255) | — | string |
| `role_level` | int32 | 索引 index_role_level | int32 |
| `join_time` | int64 | 索引 index_join_time | int64 |
| `join_source` | int32 | — | int32 |
| `inviter_user_id` | string | — | string |
| `mute_end_time` | int64 | 默认 0 | int64 |
| `operator_user_id` | varchar(64) | — | string |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |

### `im_group_request`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `group_id` | varchar(64) | 主键 | string |
| `group_name` | string | — | string |
| `notification` | varchar(255) | — | string |
| `introduction` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `status` | int32 | — | int32 |
| `creator_user_id` | varchar(64) | — | string |
| `group_type` | int32 | — | int32 |
| `owner_user_id` | varchar(64) | — | string |
| `member_count` | int32 | — | int32 |
| `user_id` | varchar(64) | 主键 | string |
| `nickname` | varchar(255) | — | string |
| `user_face_url` | varchar(255) | — | string |
| `handle_result` | int32 | — | int32 |
| `req_msg` | varchar(255) | — | string |
| `handle_msg` | varchar(255) | — | string |
| `req_time` | int64 | — | int64 |
| `handle_user_id` | varchar(64) | — | string |
| `handle_time` | int64 | — | int64 |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |
| `join_source` | int32 | — | int32 |
| `inviter_user_id` | string | — | string |

### `im_message`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `client_msg_id` | char(64) | 主键 | string |
| `server_msg_id` | char(64) | — | string |
| `send_id` | char(64) | — | string |
| `recv_id` | char(64) | 索引 index_recv_id | string |
| `sender_platform_id` | int32 | — | int32 |
| `sender_nick_name` | varchar(255) | — | string |
| `sender_face_url` | varchar(255) | — | string |
| `session_type` | int32 | — | int32 |
| `msg_from` | int32 | — | int32 |
| `content_type` | int32 | 索引 content_type_alone | int32 |
| `content` | varchar(1000) | — | string |
| `is_read` | bool | — | bool |
| `status` | int32 | — | int32 |
| `seq` | int64 | 默认 0；索引 index_seq | int64 |
| `send_time` | int64 | 索引 index_send_time | int64 |
| `create_time` | int64 | — | int64 |
| `attached_info` | varchar(1024) | — | string |
| `ex` | varchar(1024) | — | string |
| `local_ex` | varchar(1024) | — | string |

### `im_message_reaction_extension`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `client_msg_id` | char(64) | 主键 | string |
| `local_reaction_extensions` | []byte | — | []byte |

### `im_notification_seq`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `conversation_id` | char(128) | 主键 | string |
| `seq` | int64 | — | int64 |

### `im_sending_message`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `conversation_id` | char(128) | 主键 | string |
| `client_msg_id` | char(64) | 主键 | string |
| `ex` | varchar(1024) | — | string |

### `im_seq`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `id` | varchar(64) | 主键 | string |
| `min_seq` | uint32 | — | uint32 |

### `im_seq_data`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `user_id` | varchar(64) | 主键 | string |
| `seq` | uint32 | — | uint32 |

### `im_stranger`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `user_id` | varchar(64) | 主键 | string |
| `name` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `app_manger_level` | int32 | — | int32 |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |
| `global_recv_msg_opt` | int32 | — | int32 |
| `user_name` | varchar(32) | — | string |

### `im_sync_version`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `table_name` | varchar(255) | 主键 | string |
| `entity_id` | varchar(255) | 主键 | string |
| `version_id` | string | — | string |
| `version` | uint64 | — | uint64 |
| `create_time` | int64 | — | int64 |
| `id_list` | text | — | StringArray |

### `im_upload`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `part_hash` | string | 主键 | string |
| `upload_id` | varchar(1000) | — | string |
| `upload_info` | varchar(2000) | — | string |
| `expire_time` | int64 | — | int64 |
| `create_time` | int64 | — | int64 |

### `im_user`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `user_id` | varchar(64) | 主键 | string |
| `name` | varchar(255) | — | string |
| `face_url` | varchar(255) | — | string |
| `create_time` | int64 | — | int64 |
| `app_manger_level` | int32 | — | int32 |
| `ex` | varchar(1024) | — | string |
| `attached_info` | varchar(1024) | — | string |
| `global_recv_msg_opt` | int32 | — | int32 |
| `user_name` | varchar(32) | — | string |

### `im_user_command`

| 字段 | 类型 | 约束 | Go 类型 |
| --- | --- | --- | --- |
| `user_id` | char(128) | 主键 | string |
| `type` | int32 | 主键 | int32 |
| `uuid` | varchar(255) | 主键 | string |
| `create_time` | int64 | — | int64 |
| `value` | varchar(255) | — | string |
| `ex` | varchar(1024) | — | string |

## 4. 每会话消息表 `im_message_<conversationID>`

来源：`pkg/db/chat_log_model.go`（`GetTableName` = `constant.ChatLogsTableNamePre + conversationID`，前缀 `im_message_`），首次进入会话时按需创建；失败消息表前缀为 `im_message_err_`。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `client_msg_id` | CHAR(64) | 主键，客户端消息 ID |
| `server_msg_id` | CHAR(64) | 服务端消息 ID |
| `send_id` | CHAR(64) | 发送者 ID |
| `recv_id` | CHAR(64) | 接收者 ID |
| `sender_platform_id` | INTEGER | 发送者平台 |
| `sender_nick_name` | VARCHAR(255) | 发送者昵称快照 |
| `sender_face_url` | VARCHAR(255) | 发送者头像快照 |
| `session_type` | INTEGER | 会话类型（单聊/群聊） |
| `msg_from` | INTEGER | 消息来源 |
| `content_type` | INTEGER | 消息类型 |
| `content` | VARCHAR(1000) | 消息体 |
| `is_read` | NUMERIC | 已读标记 |
| `status` | INTEGER | 发送/处理状态 |
| `seq` | INTEGER DEFAULT 0 | 会话内序号，索引 index_seq_&lt;conversationID> |
| `send_time` | INTEGER | 发送时间，索引 index_send_time_&lt;conversationID> |
| `create_time` | INTEGER | 入库时间 |
| `attached_info` | VARCHAR(1024) | 附加信息 |
| `ex` | VARCHAR(1024) | 扩展字段 |
| `local_ex` | VARCHAR(1024) | 本地扩展字段 |
| `is_react` | NUMERIC | 是否有 Reaction |
| `is_external_extensions` | NUMERIC | 是否外部扩展消息 |
| `msg_first_modify_time` | INTEGER | 首次修改时间（编辑消息） |

## 5. 阅后即焚与 KV 表

### `im_message_lifecycle`（`pkg/db/ephemeral_model.go`）

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `message_id` | CHAR(64) | PRIMARY KEY |
| `conversation_id` | CHAR(128) | — |
| `mode` | VARCHAR(32) | — |
| `duration_seconds` | INTEGER | DEFAULT 0 |
| `policy_version` | INTEGER | DEFAULT 0 |
| `view_once` | NUMERIC | DEFAULT 0 |
| `status` | VARCHAR(16) | — |
| `expire_at_ms` | INTEGER | DEFAULT 0 |
| `read_at_ms` | INTEGER | DEFAULT 0 |
| `consumed` | NUMERIC | DEFAULT 0 |
| `purged` | NUMERIC | DEFAULT 0 |
| `updated_at_ms` | INTEGER | DEFAULT 0 |

索引：`idx_ephemeral_due`（`purged`, `expire_at_ms`）、`idx_ephemeral_conv`（`conversation_id`）。

### `im_ephemeral_policy`（`pkg/db/ephemeral_model.go`）

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `conversation_id` | CHAR(128) | PRIMARY KEY |
| `mode` | VARCHAR(32) | — |
| `duration_seconds` | INTEGER | DEFAULT 0 |
| `policy_version` | INTEGER | DEFAULT 0 |
| `updated_by` | CHAR(64) | — |
| `updated_at_ms` | INTEGER | DEFAULT 0 |
| `server_time_ms` | INTEGER | DEFAULT 0 |

### `aim_storage_kv`（`storage/sqlite/sqlite.go`）

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `client_id` | TEXT | NOT NULL，复合主键 |
| `key` | TEXT | NOT NULL，复合主键 |
| `value` | BLOB | NOT NULL |

## 6. 历史表名重命名（兼容旧版本升级）

来源：`pkg/db/legacy_table_migration.go`，启动时按 `sqlite_master` 扫描并 `ALTER TABLE ... RENAME TO`，幂等，仅改已知旧表名。

| 旧表名 | 新表名 |
| --- | --- |
| `local_friends` | `im_friend` |
| `local_friend_requests` | `im_friend_request` |
| `local_groups` | `im_group` |
| `local_group_members` | `im_group_member` |
| `local_group_requests` | `im_group_request` |
| `local_admin_group_requests` | `im_admin_group_request` |
| `local_users` | `im_user` |
| `local_blacks` | `im_blacklist` |
| `local_conversations` | `im_conversation` |
| `local_conversation_unread_messages` | `im_conversation_unread_message` |
| `local_notification_seqs` | `im_notification_seq` |
| `local_uploads` | `im_upload` |
| `local_stranger` | `im_stranger` |
| `local_sending_messages` | `im_sending_message` |
| `local_user_command` | `im_user_command` |
| `local_sync_version` | `im_sync_version` |
| `local_app_sdk_version` | `im_app_sdk_version` |
| `local_seq_data` | `im_seq_data` |
| `local_seqs` | `im_seq` |
| `local_chat_logs` | `im_message` |
| `local_chat_log_reaction_extensions` | `im_message_reaction_extension` |

另有前缀重写：`chat_logs_*` → `im_message_*`，`local_sg_err_chat_logs_*` → `im_message_err_*`。

## 7. 与服务端表的对应关系

- 同名同义：`im_user`、`im_group`、`im_friend`、`im_conversation`、`im_message_lifecycle`（字段不完全相同）。
- 语义对应但表名不同：客户端 `im_group_member` ↔ 服务端 `group_member`；服务端 `friend_request`、`group_request` 未加 `im_` 前缀（`0014` 只重命名了 9 张核心表）。
- 客户端没有表情（`im_sticker_*`）本地表；表情包由服务端下发后按需下载缓存到文件目录，不建 SQLite 表。
- 仅服务端存在（客户端不落地）：官方账号 12 张表、`im_device`/`auth_*`、`rtc_*`、`im_object`、`im_log`、`version_*`、`msg_idempotency`、`message_deletions`、`im_sticker_*`、`seq_*`、`subscribe_users`、`user_privacy_settings`、`stranger_msg_request`。
- 仅客户端存在：`im_seq`、`im_seq_data`、`im_sending_message`、`im_upload`、`im_stranger`、`im_user_command`、`im_sync_version`、`im_app_sdk_version`、`im_notification_seq`、`im_admin_group_request`、`im_message_reaction_extension`、`aim_storage_kv`。
- 字段并非一一对应：客户端表字段更少（如 `im_user` 只保留展示所需字段），以各自源码为准，不做跨端字段等价假设。

## 8. 未验证项

- 未在真机/模拟器上执行 `PRAGMA table_info` 核对 GORM 实际生成的列类型与索引（需可运行的客户端环境）。
- IndexedDB 端的对象存储名与索引未逐项核对，仅确认模型清单与 SQLite 端同构。
- 未连接任何生产或本地数据库实例。


