---
title: "PostgreSQL"
description: "AIM 的唯一真相存储：连接配置、池化参数、迁移、环境隔离与运维要点"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "config/postgres.yml、deploy/standalone/.env.example"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# PostgreSQL

## 1. 连接配置

| 变量 | 说明 |
| --- | --- |
| `POSTGRES_HOST` / `POSTGRES_PORT` | 地址，仅内网 |
| `POSTGRES_DATABASE` / `POSTGRES_USERNAME` / `POSTGRES_PASSWORD` | 库与账号 |
| `POSTGRES_SSL_MODE` | 内网通常 `disable`；跨机时启用并要求 `POSTGRES_SSL_ROOT_CERT` |
| `POSTGRES_MAX_OPEN_CONNS` | 最大连接数，按实例数 × 分片调 |
| `POSTGRES_MAX_IDLE_CONNS` | 空闲连接 |
| `POSTGRES_CONN_MAX_LIFE_TIME` / `POSTGRES_CONN_MAX_IDLE_TIME` | 连接寿命，避免长连接被中间件掐断后失效 |
| `POSTGRES_MIGRATE_ON_START` | 启动时执行迁移 |

## 2. 使用约束

1. **唯一真相**：消息、账号状态、Seq 水位的最终判定都在 PG；Redis 只是加速。
2. **迁移只前向**：见 [迁移与版本](/database/migrations)。
3. **环境隔离**：不同环境用不同库/实例，禁止共库靠 schema 区分。
4. **大整数**：`seq` 等列是 `BIGINT`，出网转字符串。

## 3. 关键表与热点

| 表 | 特点 |
| --- | --- |
| `im_message` | 写多读多，按会话 + seq 索引 |
| `im_conversation` | 每用户每会话一行，更新频繁 |
| `seq_conversation` / `seq_user` | 高并发自增水位，是分配热点 |
| `msg_idempotency` | 幂等抢占，注意残留 `RESERVED` |
| `im_official_account_broadcast_delivery` | 广播台账，量大，注意清理策略 |

## 4. 运维

```powershell
# 备份（示例，按实际容器名调整）
docker exec aim-postgres pg_dump -U aim -d aim -Fc -f /tmp/aim.dump
docker cp aim-postgres:/tmp/aim.dump .\aim.dump

# 查看连接与慢查询
docker exec -it aim-postgres psql -U aim -d aim -c "select count(*) from pg_stat_activity;"
```

- 备份与恢复流程见 [备份与恢复](/operations/backup)。
- 慢查询优先看 `im_message` 历史回溯与 `im_conversation` 列表查询。