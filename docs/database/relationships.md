---
title: "数据字典（核心表逐字段）"
description: "索引：messages_conv_seq_idx (conversation_id, seq)、messages_client_idx (conversation_id, sender_id, client_msg_id)。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "database/DATA_DICTIONARY.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（字段逐条抄自迁移文件，未改写）
> 适用范围：Server 开发、客户端数据消费、排障
> 最后更新时间：2026-12-28

> 说明：本文只保留**人工核对过语义**的核心表（写入方/读取方/敏感等级）。全量 64 张表的逐字段定义由 [SERVER_TABLE_DICTIONARY.md](./data-dictionary) 自动生成；客户端本地库见 [CLIENT_SQLITE_SCHEMA.md](./client-sqlite)。表定义仍以 `migrations/*.sql` 为权威；新增表必须同时更新自动生成字典与本文（规则见 [../DOCUMENTATION_STANDARDS.md](../development/coding-standards) §7）。
>
> 表名口径：本文小节标题沿用建表时的表名（`messages`、`devices`…），库内最终表名经 `0013`（复数→单数）与 `0014`（9 张核心表加 `im_` 前缀）重命名后为 `im_message`、`im_device` 等，对应关系见自动生成字典各表小节。

## 1. `messages`（消息主表，`0001_init.sql`）

| 字段 | 类型 | 空 | 默认 | 约束 | 说明 |
| --- | --- | --- | --- | --- | --- |
| server_msg_id | text | N | - | PK | 服务端消息 ID（UUIDv7） |
| conversation_id | text | N | - | 与 seq 联合唯一 | 会话 ID；单聊 `si_<a>$<b>` |
| seq | bigint | N | - | `(conversation_id, seq)` 唯一 | 会话内单调序号 |
| client_msg_id | text | N | '' | - | 客户端幂等键 |
| sender_id | text | N | - | - | 发送者 user_id |
| recv_id | text | N | '' | - | 接收者（单聊） |
| group_id | text | N | '' | - | 群 ID（群聊） |
| session_type | int | N | 0 | - | 会话类型 |
| msg_from | int | N | 0 | - | 来源端 |
| content_type | int | N | 0 | - | 内容类型（101 文本等） |
| content | text | N | '' | - | JSON 字符串 |
| sender_platform_id | int | N | 0 | - | 发送平台 |
| sender_nickname / sender_face_url | text | N | '' | - | 冗余展示字段 |
| status | int | N | 0 | - | 发送状态 |
| is_read | bool | N | false | - | 是否已读（兼容列） |
| options | jsonb | Y | - | - | 消息选项 |
| offline_push | jsonb | Y | - | - | 离线推送配置 |
| at_user_id_list | text[] | Y | - | - | @ 列表 |
| attached_info / ex | text | N | '' | - | 扩展 |
| send_time / create_time / update_time | bigint | N | 0 | - | 毫秒时间戳 |

索引：`messages_conv_seq_idx (conversation_id, seq)`、`messages_client_idx (conversation_id, sender_id, client_msg_id)`。

写入入口：`/msg/send_msg`（经 rpc-msg → msgtransfer）。读取入口：`/msg/pull_msg_by_seq`、`/msg/search_msg`、增量同步。敏感等级：高（正文）。客户端可访问：是（经 API 授权）。

## 2. `devices`（登录设备，`0012_logto_auth.sql`）

| 字段 | 类型 | 空 | 默认 | 约束 | 说明 |
| --- | --- | --- | --- | --- | --- |
| id | text | N | - | PK | 内部设备主键，**不对外暴露** |
| user_id | text | N | - | 索引 | 所属用户 |
| device_id | text | N | - | 唯一索引 | 客户端生成并持久化，全局唯一 |
| device_type | text | N | - | check：android/ios/web/desktop | 设备类型 |
| device_name / platform / os_version / app_version | text | N | '' | - | 展示与排障 |
| status | text | N | 'active' | check：active/revoked | 可用/已撤销 |
| first_login_at / last_login_at / last_active_at | timestamptz | N | now() | - | 时间线 |
| created_at / updated_at | timestamptz | N | now() | - | - |

## 3. `im_official_account`（官方账号主体）

| 字段 | 类型 | 空 | 默认 | 约束 | 说明 |
| --- | --- | --- | --- | --- | --- |
| official_account_id | text | N | - | PK | 如 `oa_aim_security` |
| username / name | text | N | - | - | 唯一用户名/展示名 |
| avatar_url / description | text | N | '' | - | 头像与简介（内置账号当前为空串） |
| category | text | N | 'BUSINESS' | check：PLATFORM/BUSINESS/BRAND/MEDIA/ORGANIZATION/CREATOR | 分类，**不用于权限判断** |
| verification_status | text | N | 'UNVERIFIED' | check | 认证状态 |
| account_status | text | N | 'ACTIVE' | check | 账号状态 |
| owner_type / owner_id / owner_name | text | N | PLATFORM/'' | - | 归属主体 |
| im_user_id | text | N | '' | - | 消息传输身份；空则拒绝代发 |
| capabilities | jsonb | N | '{}' | - | 能力位：post/broadcast/direct_message/auto_reply/menu/service_team/open_api/analytics |
| verified_at / verification_expires_at | timestamptz | Y | - | - | 认证有效期 |
| follower_count / post_count | bigint | N | 0 | - | 冗余计数 |
| recommended | bool | N | false | - | 推荐位 |
| sort_weight | int | N | 0 | - | 排序权重（内置：1000/900/800/700） |
| created_by / created_at / updated_at | - | - | - | - | - |

权限判断只看 `capabilities` + 成员角色，**绝不依据 category 硬编码**。

## 4. `im_official_account_broadcast_delivery`（广播投递台账）

| 字段 | 类型 | 空 | 默认 | 约束 | 说明 |
| --- | --- | --- | --- | --- | --- |
| broadcast_id | text | N | - | PK(1/2)、FK→broadcast on delete cascade | 广播 ID |
| official_account_id | text | N | - | - | 账号 |
| user_id | text | N | - | PK(2/2) | 目标用户 |
| status | text | N | 'PENDING' | check：PENDING/**SENDING**/DELIVERED/FAILED/SKIPPED（0036 扩充） | 投递状态 |
| attempts | int | N | 0 | - | 尝试次数 |
| last_error | text | N | '' | - | 失败原因（取关写 `unfollowed`） |
| delivered_at | timestamptz | Y | - | - | 送达时间 |
| created_at | timestamptz | N | now() | - | - |
| updated_at | timestamptz | N | now() | 0036 新增 | 租约与在途判定依据 |

索引：`(broadcast_id, status)`、`(user_id, created_at desc)`、0036 新增在途态部分索引。

状态机：`PENDING → SENDING`（claim，10 分钟租约）`→ DELIVERED | FAILED`；取关时 `PENDING → SKIPPED`。

## 5. `im_message_lifecycle`（阅后即焚策略）

| 字段 | 类型 | 空 | 默认 | 约束 | 说明 |
| --- | --- | --- | --- | --- | --- |
| message_id | text | N | - | PK | 对应 `messages.server_msg_id` |
| conversation_id / seq | text / bigint | N | 0 | 索引 | 定位 |
| mode | text | N | - | check：none/after_send/after_read/view_once | 生命周期模式 |
| duration_seconds | int | N | 0 | - | 倒计时秒数 |
| policy_version | int | N | 0 | - | 策略版本 |
| view_once | bool | N | false | - | 与倒计时**分开表达**，客户端不能只看 expire_at |
| status | text | N | 'active' | check：active/expired/purged | 状态 |
| read_at / expire_at / expired_at | timestamptz | Y | - | - | 计时与销毁时间 |
| content_purged | bool | N | false | - | 内容是否已清空 |
| created_at / updated_at | timestamptz | N | now() | - | - |

索引：`im_message_lifecycle_due_idx (expire_at) where status='active' and expire_at is not null`（过期扫描唯一入口）、`(conversation_id, seq)`。

## 6. 其余表速查

| 表 | 主键 | 用途 | 关键点 |
| --- | --- | --- | --- |
| `user` / `users` | `user_id` | 用户主档 | `ex` 为 **text 列**，取 JSON 字段须 `ex::jsonb->>'is_system'` |
| `conversations` | `conversation_id` | 会话 | 单聊 ID `si_<a>$<b>` 可推导 |
| `seq_conversations` | `conversation_id` | 会话 seq 分配 | BIGINT，对外字符串 |
| `msg_idempotency` | 幂等键 | 发送幂等 | 与 `client_msg_id` 配套 |
| `im_message_revoke` | 消息 ID | 撤回记录 | 保留痕迹 |
| `im_message_reaction` | 组合键 | Reaction | 与消息绑定 |
| `im_view_once_payload` | 载荷 ID | 一次性内容保险箱 | 仅一次成功读取 |
| `im_sticker_*` | 各自 ID | 表情包体系 | 素材在对象存储，DB 只存元数据 |
| `rtc_calls` / `rtc_group_calls` | call_id | 通话业务态 | 与 LiveKit 媒体态双轨 |
| `rtc_reconcile_lease` | 租约键 | 对账选主 | 多实例协调 |
| `im_account_event` | 事件 ID | 账户事件（安全通知源） | 投递给 `u_aim_team` |

## 7. 敏感数据与访问控制

| 表 | 敏感等级 | 客户端可访问 | 说明 |
| --- | --- | --- | --- |
| `messages` | 高 | 经授权 API | 阅后即焚内容销毁后不可恢复 |
| `auth_refresh_tokens` / `auth_sessions` | 高 | 否 | 仅服务端 |
| `devices` | 中 | 经 `/devices` 脱敏返回 | `devices.id` 不外露 |
| `im_official_account_audit_log` | 中 | 否（仅管理端） | 只追加 |
| `im_view_once_payload` | 高 | 一次性 | 读取即失效 |

## 8. 相关文档

[DATABASE_SCHEMA.md](./schema) · [MIGRATION_GUIDE.md](./migrations)