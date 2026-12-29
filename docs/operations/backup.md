---
title: "备份与恢复"
description: "PostgreSQL、对象存储与配置的备份策略、恢复顺序与演练要求"
status: PARTIAL
source:
  repository: aim-server
  path: "deploy/、docs/OPERATIONS_GUIDE.md"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 备份与恢复

> 状态 PARTIAL：备份命令可执行，但未在生产环境完成恢复演练，恢复时长未验证。

## 1. 备份什么

| 对象 | 方式 | 频率建议 |
| --- | --- | --- |
| PostgreSQL | `pg_dump -Fc` 全量 + WAL 归档（若需要 PITR） | 每日全量，关键变更前手动一次 |
| RustFS 对象 | 桶级复制 / 版本化 | 每日增量 |
| Redis | **不备份业务数据**，只备份配置 | — |
| 配置与密钥 | 独立密钥库 / Secrets，不进 Git | 变更即存 |
| Nginx 与证书 | 配置目录 + 证书文件 | 变更即存 |

## 2. 备份

```powershell
docker exec aim-postgres pg_dump -U aim -d aim -Fc -f /tmp/aim.dump
docker cp aim-postgres:/tmp/aim.dump .\backup\aim-$(Get-Date -Format yyyyMMdd).dump
```

备份文件必须落到**另一台机器或对象存储**，与数据库同盘等于没备份。

## 3. 恢复顺序

1. 停业务进程（`aim-api`、网关、transfer、crontask），避免写入；
2. 恢复 PostgreSQL；
3. 校验迁移版本与表数量（`\dt`；静态解析最终表为 59 张，线上实际数量须记录为实测值，本轮未连接生产库验证）；
4. 恢复对象存储；
5. 起 `aim-rpc` → `aim-api` → 网关 / transfer / push / crontask；
6. 验证：`/readyz`、登录、发消息、拉媒体、通话。

## 4. 铁律

- **恢复演练必须做过**才算有备份能力；没演练过的备份只能在出事时才发现不可用。
- Redis 不恢复数据：Seq 缓存会从 PG 重建，但要接受一次 Seq 拒绝分配的风险窗口。
- 恢复后要核对 `seq_conversation` 水位与 `im_message` 最大 seq，避免分配下界错误。