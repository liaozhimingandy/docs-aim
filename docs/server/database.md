---
title: "数据库与迁移（服务端视角）"
description: "从改代码的角度看 aim-server 的 PostgreSQL：迁移怎么加、表怎么定位、常见坑"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/database/pg/、config/postgres.yml"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 数据库与迁移（服务端视角）

本页只讲**改代码时怎么操作**；表清单与字段看 [数据库概览](/database/overview) 与 [表字典](/database/data-dictionary)。

## 1. 位置

| 内容 | 路径 |
| --- | --- |
| 迁移文件 | `pkg/common/storage/database/pg/migrations/0001..0036_*.sql` |
| 存储实现 | `pkg/common/storage/database/pg/` |
| 连接配置 | `config/postgres.yml` + `POSTGRES_*` 环境变量 |
| 启动自动迁移 | `POSTGRES_MIGRATE_ON_START` |

## 2. 新增迁移的步骤

```sql
-- 0037_add_xxx.sql
create table if not exists im_xxx ( ... );           -- 建表/改表都用幂等写法
create index if not exists im_xxx_user_idx on im_xxx (user_id);
```

1. 文件名继续递增四位序号，**不要改历史文件**。
2. 全部语句幂等（`if not exists` / `add column if not exists`），保证重复执行不炸。
3. 大表加列/建索引要评估锁：线上需要 `concurrently` 时单独拆一个迁移并说明。
4. 同步更新 [表字典](/database/data-dictionary) 与 [迁移与版本](/database/migrations)。
5. 空库重建验证（`docker compose down -v` 后启动）与存量库升级**都要跑**。

## 3. 命名约定

| 场景 | 约定 |
| --- | --- |
| 核心业务表 | `im_` 前缀（`im_user`、`im_message`、`im_group`…） |
| 新功能域 | 同样用 `im_` 前缀（`im_sticker_*`、`im_official_account_*`、`im_message_lifecycle`） |
| 历史遗留 | `seq_conversation`、`seq_user`、`msg_idempotency`、`rtc_*`、`auth_*`、`version_*` 无前缀，沿用不改 |
| 索引 | `<表名>_<列或用途>_idx` |
| 唯一约束 | `<表名>_uq` 或 `<表名>_<列>_key` |

## 4. 常见坑

| 坑 | 现象 | 处理 |
| --- | --- | --- |
| 改历史迁移 | 新环境结构正确、老环境缺列 | 永远新增迁移 |
| 忘记 `im_` 前缀 | 与遗留表混用后 join 报错 | 查 [表字典](/database/data-dictionary) |
| 大表直接建索引 | 迁移期锁表，API 卡住 | 用 `concurrently` 或分步 |
| Seq 水位表被手工改 | 服务端拒绝分配 Seq | 见 [消息链路](/server/messaging) 的恢复流程 |
| 迁移顺序依赖 | 本地 `go test` 通过、容器启动失败 | 迁移必须能在空库顺序执行 |

## 5. 验证命令

```powershell
# 空库重建（会清数据，只在本地/测试环境执行）
docker compose -f deploy/standalone/docker-compose.yml down -v
docker compose -f deploy/standalone/docker-compose.yml up -d

# 检查迁移是否全部应用
docker exec -it aim-postgres psql -U aim -d aim -c "\dt" | Select-String im_
```