---
title: "Redis"
description: "AIM 的在线态、Seq 分配缓存、Token 状态与未读都依赖 Redis：键规范、失效影响与容量评估"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/cache/、config/redis.yml"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# Redis

## 1. 配置

| 变量 | 说明 |
| --- | --- |
| `REDIS_ADDRESS` | `host:port` |
| `REDIS_USERNAME` / `REDIS_PASSWORD` | ACL 账号 |
| `REDIS_MODE` | 单机 / 集群 |
| `REDIS_DB` | 库号（同实例不同环境仍要靠前缀隔离） |
| `REDIS_MAX_RETRY` / `REDIS_POOL_SIZE` | 重试与连接池 |

## 2. 键规范（强制）

所有业务键以 **`aim:{environment}:`** 开头，`environment` 由 `AIM_ENV` 决定（缺省 `dev`）。

| 类型 | 代表键 |
| --- | --- |
| 在线态 | `ONLINE:<userID>` |
| Token 槽位 | `UID_PID_TOKEN_STATUS:<userID>:<platformID>` |
| 会话 | `CONVERSATION:*`、`CONVERSATION_IDS:*`、`PINNED_CONVERSATION_IDS:*` |
| Seq | `MALLOC_SEQ:*`、`SEQ_USER_MAX/MIN/READ:*` |
| 消息缓存 | `MSG_CACHE:<convID>:<seq>` |
| 未读角标 | `USER_BADGE_UNREAD_COUNT_SUM:*` |
| 撤销/状态 | `AIM_SESSION_REVOKED:*`、`AIM_ACCOUNT_GUARD:*` |

完整清单见 [缓存与 Redis Key](/server/cache)。

## 3. 失效影响

| 丢失内容 | 后果 |
| --- | --- |
| Seq 相关键 | 服务端拒绝分配（高水位不一致），需人工核对后从 PG 恢复 |
| 在线态 / Token 槽位 | 用户被判定离线或需要重新登录 |
| 未读计数 | 角标回退为 0，重新拉取后恢复 |
| 会话缓存 | 变慢，不影响正确性 |

## 4. 容量与操作

- **禁止 `KEYS *`**，用 `SCAN`。
- 大 Key 排查：`ONLINE:*` 与 `CONVERSATION_IDS:*` 是集合/哈希类，注意成员数量。
- 清空按键前缀做，不要 `FLUSHALL`（会连带清掉其他环境）。

```powershell
# 只清测试环境前缀（示例）
docker exec -it aim-redis redis-cli --scan --pattern "aim:dev:*" | Select-Object -First 10
```