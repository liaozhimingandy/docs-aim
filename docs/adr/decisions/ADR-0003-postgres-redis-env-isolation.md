---
title: "ADR-0003：PostgreSQL 存储与 Redis 环境隔离"
description: "状态：已接受 - 日期：2026-12-28 - 决策归属：Server / 基础设施"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/adr/ADR-0003-postgres-redis-env-isolation.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：已接受
- 日期：2026-12-28
- 决策归属：Server / 基础设施

## 背景与问题

多环境（local / test / production）若共用同一 PostgreSQL 实例或同一 Redis DB，极易出现测试写脏生产、缓存串环境、Key 冲突。

## 决策

1. 业务持久化统一使用 **PostgreSQL**（当前 19），Schema 由仓库内迁移管理（`0001`–`0036`），启动时 `migrateOnStart: true` 自动执行。
2. 所有连接参数支持环境变量覆盖：`AIMENV_POSTGRES_HOST/PORT/DATABASE/USERNAME/PASSWORD/SSL_MODE/MAX_OPEN_CONNS/MAX_IDLE_CONNS/CONN_MAX_LIFE_TIME/CONN_MAX_IDLE_TIME/MIGRATE_ON_START`。
3. 外部连接必须显式 `sslMode=require`（含证书校验）；仓库默认 `disable` 仅用于本机开发。
4. 缓存/在线态/限流统一使用 **Redis**，Key 统一前缀 `aim:{env}:` 做环境隔离；`redisMode` 支持 `standalone/cluster/sentinel`。
5. 环境之间的数据库、Redis、对象存储、数据目录不得混用。

## 选择原因

- PostgreSQL 提供强约束、部分索引、JSONB（如 `im_user.ex` 为 text 列，取字段需 `ex::jsonb->>'is_system'`），适合 IM 复杂关系。
- 迁移内置于仓库，空库可一键初始化，版本可审计。
- Key 前缀隔离成本极低，能避免绝大多数跨环境事故。

## 考虑过的替代方案

| 方案 | 否决原因 |
| --- | --- |
| MongoDB | 关系与约束需求强（群成员、已读、投递台账） |
| 每环境独立 Redis 实例 | 成本高，前缀隔离已足够 |
| ORM 自动建表 | 无法审计 DDL 变更，回滚不可控 |

## 优缺点

- 优点：约束完备；迁移可审计；环境隔离明确。
- 缺点：迁移只能前进（见下），破坏性变更需向前兼容；`migrateOnStart` 在多副本同时启动时需要外部锁协调（当前单实例部署不暴露该问题）。

## 实施状态

IMPLEMENTED。证据：`config/postgres.yml`、`config/redis.yml`、`pkg/common/storage/database/pg/migrations/`（36 个文件）、迁移测试 `TestMigrateEmptyDatabase`（曾 PASS：`tables=60 migrations=35`；0036 之后的复跑受 Docker 引擎不可用阻塞）。

## 后续调整条件

引入多副本部署前，必须先补迁移分布式锁与只读副本策略，并新增 ADR。