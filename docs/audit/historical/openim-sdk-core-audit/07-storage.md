---
title: "07 本地存储架构"
description: "初始化时一次性 AutoMigrate 的表（db_init.go:173-189）："
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/07-storage.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 7.1 数据库选型与初始化

| 项 | 值 | 证据 |
|---|---|---|
| 引擎 | SQLite（`gorm.io/driver/sqlite` → `mattn/go-sqlite3`，**依赖 CGO**） | `go.mod`、`pkg/db/db_init.go:31,137` |
| 文件 | `<DataDir>/OpenIM_<BigVersion>_<userID>.db`，即 `OpenIM_v3_<uid>.db`；**每个账号一个库** | `db_init.go:121`、`constant.BigVersion="v3"`（`:240`） |
| 连接池 | `sqlDB.SetMaxOpenConns(5)`（未设 MaxIdle/ConnMaxLifetime） | `db_init.go:149` |
| 日志 | GORM SlowLog >200ms 才输出（`log.NewSqlLogger(..., 200ms)`） | `db_init.go:137` |
| 创建时机 | **不是 InitSDK，而是 Login**（`db.NewDataBase`） | `userRelated.go:341` |
| 关闭时机 | Logout（`db.Close`） | `userRelated.go:451` |

> CGO 是平台矩阵的关键约束：桌面必须 `CGO_ENABLED=1` + C 编译器；Android/iOS 依赖 NDK/Xcode；WASM 不能走此路径（见 7.6）。

## 7.2 表结构

初始化时一次性 AutoMigrate 的表（`db_init.go:173-189`）：

| 表 | 用途 | 主键 |
|---|---|---|
| `local_app_sdk_versions` | 记录当前 SDK 版本（迁移判据） | — |
| `local_friends` | 好友 | `(owner_user_id, friend_user_id)` |
| `local_groups` | 群资料 | `group_id` |
| `local_group_members` | 群成员 | `(group_id, user_id)` |
| `local_users` | 用户资料 | `user_id` |
| `local_blacks` | 黑名单 | `(owner_user_id, block_user_id)` |
| `local_conversations` | 会话 | `conversation_id` |
| `notification_seqs` | 通知会话已处理 seq | `conversation_id` |
| `local_chat_logs` | **模板表**（实际按会话分表） | `client_msg_id` |
| `local_chat_log_reaction_extensions` | 消息表情回复 | — |
| `local_uploads` | 上传任务（分片进度） | — |
| `local_strangers` | 陌生人 | — |
| `local_sending_messages` | 未完成发送的消息（重启补偿） | `(conversation_id, client_msg_id)` |
| `local_user_commands` | 用户命令 | — |
| `local_version_syncs` | 通用版本号（群/成员等增量同步） | — |

运行中动态创建：
- `chat_logs_<conversationID>`：首次访问某会话时 `initChatLog` 建表（`chat_log_model.go` 中 `d.initChatLog`），表名 `constant.ChatLogsTableNamePre + conversationID`（`pkg/utils/utils.go:180-182`）。**表数量 ≈ 会话数量**。
- 会话变更类表（`local_conversation_unread_messages`、`local_friend_requests`、`local_group_requests`、`local_admin_group_requests`、`local_notifications` 等）：由各自 model 文件在首次使用时建表（`pkg/db/*_model.go` 中的 `init*` 方法）。

### 关系模型

```mermaid
erDiagram
    LOCAL_CONVERSATIONS ||--o{ CHAT_LOGS_PER_CONV : "表名后缀 = conversation_id（逻辑关系，无外键）"
    LOCAL_USERS ||--o{ LOCAL_FRIENDS : "friend_user_id"
    LOCAL_GROUPS ||--o{ LOCAL_GROUP_MEMBERS : "group_id"
    LOCAL_CONVERSATIONS }o--|| LOCAL_GROUPS : "group_id（群会话）"
    LOCAL_CONVERSATIONS }o--|| LOCAL_USERS : "user_id（单聊对方）"
    LOCAL_CONVERSATIONS ||--|| NOTIFICATION_SEQS : "conversation_id"
```

**没有外键、没有级联删除**。删除会话与删除消息是两条独立 SQL，可能只成功一半。

## 7.3 DAO / Repository 设计

- 抽象接口：`pkg/db/db_interface.DataBase`（业务层只依赖接口，便于 WASM 替换）。
- 实现：`pkg/db.DataBase` 内嵌各 `*_model.go` 的方法集合（Go 的"按文件分模块"而非按聚合根）。
- 业务层**不直接写 SQL**：`internal/*` 只调用 `db_interface` 方法；但 `conversation_msg` 直接 import `pkg/db/model_struct` 使用实体类型 —— 实体与存储强耦合。

```
internal/*  →  db_interface.DataBase  →  pkg/db.DataBase  →  gorm  →  sqlite
                     ↑
             wasm/indexdb.IndexDB（另一实现）
```

## 7.4 并发访问与锁

- 全库一把 `sync.RWMutex`（`DataBase.mRWMutex`），**283 处引用、141 处加锁**。
- 读锁 61 处、写锁 80 处 —— 大量"读操作"也用了写锁（`Lock`），读并发被削弱。
- 事务仅 3 处：`chat_log_model.go:157,299`、`conversation_model.go:220`。
- 连接池 5，但业务层串行化程度高，实际并发度受锁限制。

**结论**：数据库访问集中封装（接口 + 统一锁），但**锁粒度是库级**，与"消息按会话分表"的天然并行能力相矛盾；高消息吞吐场景下会成为瓶颈（12 章 S-01）。

## 7.5 迁移与升级

```go
// pkg/db/db_init.go:170-214
verModel, err := d.GetAppSDKVersion(ctx)
if errors.Is(err, ErrRecordNotFound) {
    AutoMigrate(全部 15 张表)          // 首次建库
    SetAppSDKVersion(version.Version)
    return nil
}
if verModel.Version != version.Version {
    switch version.Version {
    case "3.8.0": AutoMigrate(&LocalAppSDKVersion{})   // 唯一特例
    }
    SetAppSDKVersion(version.Version)  // 仅更新版本号
}
```

**结论：没有通用迁移框架**。
- 首次建库：全量 AutoMigrate。
- 版本变化：除针对 `"3.8.0"` 的单一特例外，**不做任何 schema 变更**，只把版本号改掉。
- 影响：字段增删（如新增索引/字段）在老库上不会生效；SQLite 的 AutoMigrate 本身也不做删列/改类型。
- 兼容性策略：实际上靠"字段只增不改"+ GORM 容忍缺列查询。**升级兼容性未验证**（需真机老库升级测试）。

## 7.6 WASM 分支（IndexedDB 桥接）

- `pkg/db/*.go` 有 `//go:build !js`，WASM 下由 `wasm/indexdb` 提供同签名实现（`wasm/indexdb/init.go:42-65`）。
- 每个 DB 方法体形如：
  ```go
  func (i *LocalChatLogs) getMessage(conversationID, clientMsgID string) (...) {
      msg, err := exec.Exec(conversationID, clientMsgID)   // 调 JS
  }
  ```
  `exec.Exec` 通过 `runtime.Caller` 取当前 Go 函数名，转小驼峰后调用 `window.<funcName>(...)`，等于**在 JS 侧重新实现一遍全部 DAO 语义**（`wasm/exec/executor.go:47-142`，5s 超时，超时 panic）。
- 影响：WASM 的"本地存储"完全依赖一份**未随仓库提供的 JS 实现**（仓库仅含 Go 侧桥），升级/排障成本高（12 章 S-03）。

## 7.7 缓存与清理

| 项 | 实现 |
|---|---|
| 用户资料缓存 | `pkg/cache`（LRU / go-cache），好友变更时主动删（`relation.go:54`） |
| 会话对象缓存 | `pkg/cache` 会话级缓存 + `messagePullForwardEndSeqMap`（分页游标，`conversation.go:104-137`） |
| 表存在性缓存 | `TableChecker`（`db_init.go:44-66`），避免每次 `HasTable` 查库 |
| 消息清理 | `DeleteAllMsgFromLocal(AndServer)`、`ClearConversationAndDeleteAllMsg`、`DeleteMessageFromLocalStorage`；**无自动过期/TTL/容量上限** |
| 上传临时文件 | 发送成功后 `go func(){ os.Remove(tmp) }`（`api.go:696-707`） |
| 日志 | zap 文件， rotate 1 份 / 24h（`init_login.go:39-42`） |

## 7.8 逐条回答

| 问题 | 结论 |
|---|---|
| SQLite 是否主库？ | 是（Native 全平台）。WASM 用 IndexedDB（JS 实现）替代 |
| 访问是否集中封装？ | 是，`db_interface` + 单实现，业务不写 SQL |
| 业务是否直接操作 DB？ | 不直接执行 SQL，但直接 import 实体模型，耦合在类型层 |
| 是否支持并发？ | 连接池 5 + 库级读写锁；逻辑上并发，实际串行度高 |
| 迁移如何实现？ | 仅首次建库 AutoMigrate；版本变化只有一个 3.8.0 特例，无通用迁移 |
| 升级兼容性？ | **未验证**。代码层面无保障机制，需实测老库升级 |

## 7.9 存储层问题

| 编号 | 问题 | 级别 | 证据 |
|---|---|---|---|
| S-01 | 库级单锁 + 大量读用写锁，消息表分表带来的并行度被锁抵消 | P1 | `pkg/db/*`（283 处 `mRWMutex`，61 RLock / 80 Lock） |
| S-02 | 事务仅 3 处；批量插入/删除、会话+消息联动更新非原子，中途失败产生"半状态" | P1 | `chat_log_model.go:157,299`、`conversation_model.go:220` |
| S-03 | WASM 的 DAO 语义由仓库外的 JS 实现承担，升级不可控、错误难定位 | **P1**（对 Web 端） | `wasm/exec/executor.go`、`wasm/indexdb/*` |
| S-04 | 会话分表无上限、无归档，长期使用库文件持续膨胀（每条会话至少一张表） | P1 | `utils.GetTableName`、`initChatLog` |
| S-05 | 无通用 schema 迁移；老库加字段/加索引不生效 | P2【未验证】 | `db_init.go:202-211` |
| S-06 | `MaxOpenConns=5` 但无空闲连接/生命周期配置，长事务或锁等待时易排队 | P3 | `db_init.go:149` |
| S-07 | SQLite 未显式开启 WAL / synchronous 调优，写入频繁时 fsync 抖动 | P3【推断】 | 无 PRAGMA 设置（`db_init.go` 未见） |
