---
title: "数据字典（核心表关系与语义）"
description: "核心表的人工核对语义、写入读取入口与敏感等级；最终表名以迁移静态解析口径为准"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/database/relationships.md"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# 核心表关系与语义

> 全量 59 张最终表的逐字段定义见 [表字典](./data-dictionary)（静态生成，含历史表标注）；客户端本地库见 [客户端 SQLite](./client-sqlite)。表定义以 `migrations/*.sql` 为权威。

## 1. `im_message`（消息主表，`0001_init.sql` 创建，经 `0013`/`0014` 重命名）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `server_msg_id` | text | 服务端消息 ID（UUIDv7） |
| `conversation_id` | text | 会话 ID；单聊 `si_<a>$<b>` |
| `seq` | bigint | 会话内单调序号，JSON/WS 以字符串传输 |
| `client_msg_id` | text | 客户端幂等键 |
| `sender_id` / `recv_id` / `group_id` | text | 发送者/接收者/群标识 |
| `session_type` / `msg_from` / `content_type` | int | 会话/来源/内容类型 |
| `content` | text | JSON 字符串 |
| `status` / `is_read` | int / bool | 状态与兼容已读列 |
| `options` / `offline_push` | jsonb | 扩展与离线推送配置 |
| `at_user_id_list` | text[] | @ 列表 |
| `send_time` / `create_time` / `update_time` | bigint | 毫秒时间戳 |

写入入口：`/msg/send_msg`（经 RPC/msgtransfer）。读取入口：`/msg/pull_msg_by_seq`、`/msg/search_msg`、增量同步。敏感等级：高（正文）。

## 2. `im_device`（登录设备，`0012_logto_auth.sql` 创建，经重命名）

关键列：`id`（内部主键，不对外暴露）、`user_id`、`device_id`（唯一）、`device_type`、`device_name`/`platform`/`os_version`/`app_version`、`status`（active/revoked）、`first_login_at`/`last_login_at`/`last_active_at`、`created_at`/`updated_at`。

## 3. `im_official_account`（官方账号主体）

关键列：`official_account_id`、`username`/`name`、`avatar_url`/`description`、`category`（不用于权限判断）、`verification_status`、`account_status`、`owner_type`/`owner_id`/`owner_name`、`im_user_id`、`capabilities`（post/broadcast/direct_message/auto_reply/menu/service_team/open_api/analytics）、`verified_at`/`verification_expires_at`、`follower_count`/`post_count`、`recommended`、`sort_weight`、审计时间列。

## 4. `im_official_account_broadcast_delivery`（广播投递台账）

主键 `(broadcast_id, user_id)`；状态 `PENDING/SENDING/DELIVERED/FAILED/SKIPPED`（`0036` 扩充 `SENDING` 与租约/更新时间）；`attempts`、`last_error`、`delivered_at`、`created_at`、`updated_at`。

状态机：`PENDING → SENDING`（10 分钟租约）`→ DELIVERED | FAILED`；取关时 `PENDING → SKIPPED`。

## 5. `im_message_lifecycle`（阅后即焚策略）

关键列：`message_id`（PK）、`conversation_id`/`seq`、`mode`（none/after_send/after_read/view_once）、`duration_seconds`、`policy_version`、`view_once`、`status`（active/expired/purged）、`read_at`/`expire_at`/`expired_at`、`content_purged`、时间列。

## 6. 其余最终表速查

| 表 | 用途 | 关键点 |
| --- | --- | --- |
| `im_user` | 用户主档 | `ex` 为 text 列，取 JSON 用 `ex::jsonb->>'is_system'` |
| `im_conversation` | 会话 | 单聊 ID `si_<a>$<b>` 可推导 |
| `seq_conversation` / `seq_user` | seq 分配 | BIGINT，对外字符串 |
| `msg_idempotency` | 发送幂等 | 与 `client_msg_id` 配套 |
| `im_message_revoke` / `im_message_reaction` | 撤回/Reaction | 与消息绑定 |
| `im_view_once_payload` | 一次性内容保险箱 | 仅一次成功读取 |
| `im_sticker_*`（6） | 表情体系 | 素材在对象存储，DB 只存元数据 |
| `rtc_call` / `rtc_group_call` | 通话业务态 | 与 LiveKit 媒体态双轨 |
| `rtc_reconcile_lease` | 对账选主 | 多实例协调 |
| `im_account_event` | 账户事件 | 安全通知源 |

## 7. 敏感数据与访问控制

| 表 | 敏感等级 | 客户端可访问 | 说明 |
| --- | --- | --- | --- |
| `im_message` | 高 | 经授权 API | 阅后即焚销毁后不可恢复 |
| `auth_refresh_token` / `auth_session` | 高 | 否 | 仅服务端 |
| `im_device` | 中 | 经 `/auth/devices` 脱敏 | 内部 `id` 不外露 |
| `im_official_account_audit_log` | 中 | 否 | 只追加 |
| `im_view_once_payload` | 高 | 一次性 | 读取即失效 |

## 8. 相关文档

[数据库概览](./overview) · [服务端表结构](./schema) · [表字典](./data-dictionary) · [迁移与版本](./migrations)
