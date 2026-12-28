---
title: "数据库迁移指南"
description: "**不得**用迁移文件数量推断线上库状态。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "database/MIGRATION_GUIDE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（机制与文件来自仓库；线上版本未验证，属 BLOCKED）
> 适用范围：Server 开发、发布负责人
> 最后更新时间：2026-12-28

## 1. 迁移机制

| 项 | 值 |
| --- | --- |
| 位置 | `pkg/common/storage/database/pg/migrations/` |
| 命名 | `NNNN_描述.sql`（当前 `0001`–`0036`，4 位补零） |
| 执行时机 | 服务启动时 `migrateOnStart: true` 自动执行；也可用测试 `TestMigrateEmptyDatabase` 验证 |
| 记录表 | `version_logs`、`version_states`（见迁移中的表清单） |
| 顺序 | 按文件名字典序，必须连续，不允许跳号 |
| 幂等要求 | 必须 `create table if not exists` / `create index if not exists`；新增约束用 `do $$ ... $$` 或 `alter ... if not exists` 变体 |

## 2. 版本区分（强制）

| 版本类型 | 当前值 | 验证方式 |
| --- | --- | --- |
| 仓库迁移版本 | `0036` | 文件清单 |
| 测试库迁移版本 | 曾验证到 `0035`（`tables=60 migrations=35` PASS） | `TestMigrateEmptyDatabase`（隔离库 `aim_team_test`，端口 55433） |
| 部署库迁移版本 | **未知（禁止直接查询生产库）** | 需运维在受控窗口用只读账号核对 |

**不得**用迁移文件数量推断线上库状态。

## 3. 从空库初始化

```bash
# 1) 启动依赖（本机开发）
docker compose -f docker-compose.yml up -d postgres redis
# 2) 配置连接（示例值，勿用于生产）
export AIMENV_POSTGRES_HOST=127.0.0.1
export AIMENV_POSTGRES_PORT=15432
export AIMENV_POSTGRES_DATABASE=aim
export AIMENV_POSTGRES_USERNAME=aim
export AIMENV_POSTGRES_PASSWORD=<DB_PASSWORD>
export AIMENV_POSTGRES_SSL_MODE=disable
# 3) 启动任一会触发迁移的服务（aim-api）
go run ./cmd/aim-api
```

```powershell
$env:AIMENV_POSTGRES_PORT="15432"
$env:AIMENV_POSTGRES_PASSWORD="<DB_PASSWORD>"
go run ./cmd/aim-api
```

预期：`version_states` 记录到 `0036`，表数量与迁移一致。

## 4. 隔离测试库（推荐用于验证）

```powershell
$env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
go test ./pkg/common/storage/database/pg/... -run TestMigrateEmptyDatabase -count=1
```

当前状态：**BLOCKED** —— Docker 引擎不可用（`com.docker.service` 未运行），且用户明确禁止为验证文档重启 Docker / 影响 `prod-aim-*` 容器。

## 5. 新增迁移的规则

1. 一个迁移只做一件事（建表 / 加列 / 加索引 / 数据回填分开）。
2. 只做**向前兼容**：加列给默认值、加索引 `concurrently`（大表）、不改既有列类型。
3. 禁止 `drop table`、`drop column`、`rename` 作为常规发布步骤。
4. 数据回填必须可重复执行（`where ... is null` 类条件）。
5. 涉及约束变更（如 0036 给 status 增加 `SENDING`）必须同时提供：
   - 约束先删后建（`drop constraint if exists` + `add constraint`）；
   - 旧数据的合法值兜底；
   - 代码侧在**同一发布**内完成状态机适配。
6. 每个迁移必须在 PR 描述里写：影响表、预估锁时长、回滚策略（通常是"不回滚，向前修复"）。

## 6. 失败处理

| 场景 | 处理 |
| --- | --- |
| 迁移中途失败 | 事务内失败会自动回滚单文件；部分 DDL（如 `create index concurrently`）不在事务内，需人工确认残留并清理后重跑 |
| 约束冲突（脏数据） | 先修数据再重跑；不要跳过迁移版本 |
| 多实例同时启动 | 当前单实例部署无此问题；集群化前必须补分布式锁（见 ADR-0003 后续条件） |
| 需要回滚 | **优先向前修复**；确需回滚只能回滚"未执行破坏性变更"的版本，且必须先备份 |

## 7. 备份要求

- 破坏性变更（约束替换、数据回填）前必须 `pg_dump` 全库或至少目标表。
- 备份验证：恢复到隔离实例并跑 `TestMigrateEmptyDatabase` 对比表数。
- 备份文件不得放在对象存储的公开分组。

## 8. 回滚限制（必须写进发布说明）

1. 已执行 `0036` 后，若代码回退到不含 `SENDING` 的版本，旧代码会读不到在途态而重复投递 → **禁止只回退代码不回退发布计划**，正确做法是保留新代码并修复缺陷。
2. 阅后即焚一旦 `content_purged=true`，内容不可恢复，任何回滚都无法找回。
3. 官方账号 `0035` 为幂等预置，重复执行安全；但不提供"删除内置账号"的回滚脚本。

## 9. 相关文档

[DATABASE_SCHEMA.md](./schema) · [DATA_DICTIONARY.md](./relationships) · [../deployment/UPGRADE_AND_ROLLBACK.md](../deployment/upgrade)