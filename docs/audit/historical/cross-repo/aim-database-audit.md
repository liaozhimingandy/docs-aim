---
title: "AIM_DATABASE_AUDIT"
description: "在**独立新建库** aim_ephemeral_test（容器 aim-postgres）上从空库执行全部迁移： AIM_TEST_DSN=... go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDat"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_DATABASE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 迁移完整性（已验证）

* 在**独立新建库** `aim_ephemeral_test`（容器 `aim-postgres`）上从空库执行全部迁移：
  `AIM_TEST_DSN=... go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase -v`
  → **PASS，`tables=47 migrations=30`**
* 迁移脚本 0001–0030 顺序执行无缺失、无重复字段、无外键类型不一致导致的失败；
* 迁移可重复执行（第二次只做版本校验）；
* 校验和对 CRLF/LF/BOM 归一化（`migration_checksum_test.go` 三个用例通过），Windows 本地构建与 Linux CI 不会互相误判。

## 2. 新增表（0030，本轮引入）

`im_conversation_lifecycle_policy`、`im_message_lifecycle`、`im_message_lifecycle_receipt`、
`im_media_view_once`、`im_view_once_payload`。详见 `AIM_EPHEMERAL_MESSAGE_DATABASE.md`。

## 3. 索引评审

| 表 | 索引 | 用途 | 判断 |
|---|---|---|---|
| im_message_lifecycle | `(expire_at) where status='active' and expire_at is not null` | 过期扫描 | 合理（部分索引，避免全表） |
| im_message_lifecycle | `(conversation_id, seq)` | 按会话查状态 | 合理 |
| im_message_lifecycle_receipt | `(expire_at) where expired_at is null` | 群回执扫描 | 合理 |
| im_media_view_once | `(expires_at)` | 清理授权窗口 | 合理 |

## 4. 未验证 / 风险

* **生产库 Schema 漂移**：不允许连接生产库，**未比对**仓库迁移与线上结构是否一致。
* **索引真实收益**：没有在真实数据量上跑 `EXPLAIN`，索引判断基于结构与查询形状，不是实测执行计划。
* `im_message` 的过期行会长期保留（`content` 置空），历史分页不会跳过它们；
  若某会话被大量阅后即焚消息占满，分页会多扫空行 —— 属于已知设计取舍，未做基数评估。
