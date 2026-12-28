---
title: "缓存与 Redis Key 规范"
description: "AIM Redis 命名空间前缀规则、各类键的作用，以及多环境隔离与常见误用"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/cache/cachekey/namespace.go 及同目录 *.go"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 缓存与 Redis Key 规范

## 1. 命名空间前缀（强制）

所有业务键以 **`aim:{environment}:`** 开头，`environment ∈ dev | test | staging | prod`。

实现位于 `pkg/common/storage/cache/cachekey/namespace.go`：

| `AIM_ENV` 取值 | 实际前缀 |
| --- | --- |
| 未设置 / 空 | `aim:dev:` |
| `test` / `testing` | `aim:test:` |
| `staging` / `stage` | `aim:staging:` |
| `prod` / `production` | `aim:prod:` |
| 其他任意值 | `aim:<原值>:`（原样拼接，**绝不退化为无前缀**） |

前缀在包初始化时计算一次，`Prefix + 固定名` 的常量与 `Get*Key()` 构造函数结果一致。

> 注意：`QR_FRIEND_TOKEN:`、`AIM_ACCOUNT_GUARD:`、`AIM_SESSION_REVOKED:` 三个键**不走** `Prefix`，属于设计上的例外，改动前先确认调用方。

## 2. 键清单（按领域）

| 领域 | 键（省略 `aim:{env}:`） | 用途 |
| --- | --- | --- |
| 在线状态 | `ONLINE:<userID>` | 在线用户与网关映射 |
| 长连接令牌 | `UID_PID_TOKEN_STATUS:<userID>:<platformID>` | 各端 Token 状态，单端在线与互踢依据 |
| 会话 | `CONVERSATION:…`、`CONVERSATION_IDS:…`、`CONVERSATION_IDS_HASH:…`、`PINNED_CONVERSATION_IDS:…`、`NOT_NOTIFY_CONVERSATION_IDS:…`、`RECV_MSG_OPT:…`、`CONVERSATION_HAS_READ_SEQ:…` | 会话列表、免打扰、置顶、已读位点 |
| 群接收控制 | `SUPER_GROUP_RECV_MSG_NOT_NOTIFY_USER_IDS(_HASH):…`、`CONVERSATION_NOT_RECEIVE_MESSAGE_USER_IDS:…` | 大群免打扰与按会话屏蔽 |
| Seq | `MALLOC_SEQ:…`、`MALLOC_MIN_SEQ:…`、`SEQ_USER_MAX/MIN/READ:…` | Seq 分配与每人水位/已读 |
| 消息 | `MSG_CACHE:<conversationID>:<seq>`、`SEND_MSG_FAILED_FLAG:…` | 消息短期缓存、发送失败标记 |
| 用户 | `USER_INFO:…`、`USER_GLOBAL_RECV_MSG_OPT_KEY:…` | 用户资料与全局免打扰 |
| 好友 | `FRIEND_IDS:…`、`COMMON_FRIENDS_IDS:…`、`FRIEND_INFO:…`、`IS_FRIEND:…`、`FRIEND_MAX_VERSION:…` | 好友关系与增量版本 |
| 群 | `GROUP_INFO:…`、`GROUP_MEMBER_IDS:…`、`GROUP_MEMBERS_HASH2:…`、`GROUP_MEMBER_INFO:…`、`JOIN_GROUPS_KEY:…`、`GROUP_MEMBER_NUM_CACHE:…`、`GROUP_ROLE_LEVEL_MEMBER_IDS:…`、`GROUP_ADMIN_LEVEL_MEMBER_IDS:…`、`GROUP_MEMBER_MAX_VERSION:…`、`GROUP_JOIN_MAX_VERSION:…` | 群资料、成员、角色、增量版本 |
| 黑名单 | `BLACK_IDS:…`、`IS_BLACK:…` | 拉黑关系 |
| 对象存储 | `OBJECT:…`、`S3:…`、`S3:IMAGE:…`、`S3:THUMBNAIL:…` | 对象元信息、图片信息与缩略图缓存 |
| 推送 | `GETUI_TOKEN`、`GETUI_TASK_ID`、`FCM_TOKEN:…`、`USER_BADGE_UNREAD_COUNT_SUM:…` | 推送凭证与角标未读聚合 |
| 账号管控 | `AIM_ACCOUNT_GUARD:<userID>` | 禁用/恢复的状态快照，**最终以 PostgreSQL 为准** |
| 会话撤销 | `AIM_SESSION_REVOKED:<sessionID>` | 设备被踢后 Token 提前失效的黑名单 |

## 3. 设计约束

1. **缓存不是真相**：账号状态、Seq 水位等关键判定缓存缺失或异常必须回源 PostgreSQL，禁止仅凭缓存放行。
2. **不可复用已持久化 Seq**：Seq 相关键丢失时从数据库恢复，不从 0 重新开始（见 [消息链路](./messaging.md)）。
3. **多环境不共用实例**：`aim:dev:` 与 `aim:prod:` 必须落在不同 Redis 实例/库，避免本地进程误连。
4. **键里不放敏感明文**：会话撤销键只带随机 `session_id`，不带用户身份。

## 4. 常见误用

| 误用 | 后果 |
| --- | --- |
| 手工 `KEYS aim:*` 扫描 | 阻塞线上 Redis，用 `SCAN` |
| 直接改 `MALLOC_SEQ` 值 | 触发高水位不一致，服务端拒绝分配 |
| 新增键不带 `Prefix` | 切换环境时串数据 |
| 把用户资料永久缓存不设 TTL | 昵称/头像改动不生效 |