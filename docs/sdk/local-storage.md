---
title: "SDK 本地存储"
description: "SDK Core 的 SQLite 本地库：表结构来源、离线可读范围、写入串行化与清理策略"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "storage/sqlite/、localstore/、docs/architecture/AIM_LOCAL_STORAGE_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# SDK 本地存储

## 1. 定位

本地 SQLite 是**客户端读数据的唯一入口**：客户端拿会话、消息、表情、设备等数据都通过 SDK 的 `Storage()` / `IM()` 方法，不允许绕过 SDK 直连本地库。

## 2. 表结构

- 表名**与服务端对齐**（含 `im_` 前缀），便于排查与迁移。
- 逐表字段见 [客户端 SQLite](/database/client-sqlite)。
- Schema 由 SDK 内迁移管理，升级 SDK 时自动建表/加列。

## 3. 离线可读范围

| 数据 | 离线可用 |
| --- | --- |
| 会话列表与最近消息 | 是（快照） |
| 历史消息（已同步部分） | 是 |
| 已下载媒体（图片/视频/语音/附件） | 是（磁盘缓存） |
| 已安装表情（含目录元数据与素材） | 是，且不参与淘汰 |
| 好友 / 群资料 | 是（上次同步结果） |
| 未同步的新消息 | 否 |

## 4. 并发与一致性

| 项 | 约定 |
| --- | --- |
| 写入 | SDK 内部串行化，外部并发调用安全 |
| 事务 | 消息 + 会话未读在同一次写入里收敛，避免出现"有消息没未读" |
| 幂等 | 按 `client_msg_id` / `serverMsgID` 去重后再落库 |
| 冲突 | 服务端 seq 优先；本地乐观状态被事件纠正 |

## 5. 缓存与清理

- 媒体缓存键用稳定对象地址，不用预签名 URL。
- 聊天媒体服务端保留 15 天，客户端可更早清理，但要保留消息记录本身。
- 已安装表情素材不清理；卸载表情时才删素材。
- 登出**不删**本地消息（支持离线查看），但必须清 Token 与在线态。

## 6. 已知限制

1. 本地检索（`im.search`）受限于已同步数据，换设备需先同步。
2. 大会话（数万条）首次同步耗时明显，需要分批与进度提示。
3. 平台侧若自行打开数据库文件，会出现 `database is locked`——这是禁止行为，不是 SDK bug。