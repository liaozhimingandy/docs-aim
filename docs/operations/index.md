---
title: "运维与故障排查"
description: "AIM 运维健康检查、监控指标、日志位置与故障速查；响应体不含 reqID，排障使用 operationID/errCode/errDlt"
status: PARTIAL
source:
  repository: aim-docs-legacy
  path: "operations/OPERATIONS_AND_TROUBLESHOOTING.md"
  commit: UNKNOWN
lastVerified: 2026-12-29
---


> 文档状态：IMPLEMENTED（命令与配置基于真实 compose/config）；部分监控指标未实际采集 → NOT_VERIFIED
> 适用范围：运维、值班、开发自查
> 最后更新时间：2026-12-28

## 1. 日常健康检查

| 对象 | 命令 | 期望 |
| --- | --- | --- |
| 容器 | `docker ps --format "table &#123;&#123;.Names}}\t&#123;&#123;.Status}}"` | 基础设施 + `prod-aim-*` 均 Up/healthy |
| PostgreSQL | `pg_isready -U aim -d aim` | accepting connections |
| Redis | `redis-cli -p 16379 -a <PASSWORD> ping` | PONG |
| RustFS | `curl -fsS http://127.0.0.1:10005/health` | 200 |
| Kafka | `nc -z localhost 19094` | succeeded |
| API | `curl -I https://api.aim.alsoapp.com/third/prometheus` | 200 |
| 探针 | `curl https://api.aim.alsoapp.com/healthz` 与 `/readyz` | 200（无需 token） |
| WS | 客户端连 `wss://ws.aim.alsoapp.com` | 握手成功 |
| 证书 | 见 §6 | 未过期 |

## 2. 资源监控项

| 指标 | 来源 | 关注阈值（建议） |
| --- | --- | --- |
| CPU/内存/磁盘 | 主机监控 | 磁盘 > 80% 告警（RustFS 增长快） |
| PG 连接数 | `maxOpenConns=10` + 实际 | 接近上限需扩容 |
| PG 慢查询 | `pg_stat_statements`（如启用） | > 1s 排查 |
| Redis 内存 | `INFO memory` | 接近 maxmemory |
| Kafka 积压 | consumer lag | 持续增长 → 消费异常 |
| RustFS 容量 | 目录/桶统计 | 按 15 天保留估算 |
| WS 连接数 | 网关指标 | 接近 10 万/实例 |
| 消息延迟 | `send_time` 与落库时间差 | 秒级 |
| RTC 质量 | LiveKit 面板 + `group.media.*` 事件 | 断连率 |
| Push 失败率 | `aim-push` 日志 | 突增排查 |

## 3. 日志位置

| 组件 | 位置 |
| --- | --- |
| AIM Server | 容器 stdout（`docker logs <prod-aim-*>`）+ `config/log.yml` 配置 |
| Nginx | 服务器 `/var/log/nginx/`（access/error） |
| PostgreSQL | 容器日志 / `DATA_DIR/components/postgresql` |
| Redis | 容器 stdout |
| SDK | 客户端本地 + 上报 `/logs/upload`（保留 28 天） |

日志检索：请求追踪使用中间件 `operationID` 等字段；响应体只含 `errCode`/`errMsg`/`errDlt`/`data`，不含 `reqID`。排障先记录时间、用户/设备、接口路径、`errCode` 与 `errDlt`，再按容器日志关联。

## 4. 故障速查表

| 症状 | 可能原因 | 检查 | 处理 |
| --- | --- | --- | --- |
| 全站 502/504 | 上游挂了 / Nginx 配置错 | `docker ps`、`nginx -t`、上游端口 | 恢复上游；回滚 Nginx 配置 |
| 登录全部失败 | Logto issuer/clientId 不匹配 / Logto 故障 | `aim-api` 日志、Discovery 文档 | 修正配置；等待 Logto |
| 换 token 报 1501/1506 | token 过期/被踢 | 客户端 token 时间、设备列表 | 刷新/重新登录 |
| WS 连不上 | 子协议错误、10001 被占、Nginx 未代理 | 握手日志、`netstat -ano \| findstr 10001` | 修正子协议/端口 |
| 消息不实时 | Redis 在线态异常、网关连接断 | Redis、网关日志、`/msg/newest_seq` | 重启网关；客户端补拉 |
| 消息延迟/丢失 | Kafka 积压/通告地址错 | lag、`kafka.yml` | 修监听地址；扩容 |
| 上传失败 | RustFS 不可用/卷丢失/签名错 | `/health`、桶、`publicEndpoint` | 恢复存储；修正 publicEndpoint |
| 图片 404/410 | 对象过期（15 天）或被清理 | 对象列表 | 属预期；客户端占位 |
| 通话进不去 | UDP 未放行、node_ip 错、secret 不一致 | LiveKit 日志、安全组 | 放行端口/修配置 |
| 通话卡在 Accepted | 对账未跑、webhook 4xx | `rtc_reconcile_lease`、webhook 日志 | 释放租约；修签名 |
| 迁移失败 | 脏数据违反约束 | 启动日志 | 修数据后重跑，勿跳版本 |
| 磁盘满 | 对象/日志增长、Go 缓存 | `df -h` | 清缓存；调整保留策略 |
| 证书过期 | 未轮换 | `openssl s_client` | 换证书 + reload；换 CA 需发版 |
| DNS 解析失败 | 测试期解析到内网 IP | `nslookup` | 属预期，不要改 DNS |
| 官方账号广播未送达 | drain 未跑/在途卡住 | 台账 `status`、cron 日志 | 释放租约；重跑 drain |

## 5. 回滚与恢复

| 场景 | 动作 |
| --- | --- |
| 新版本异常 | 回滚镜像（见 [UPGRADE_AND_ROLLBACK](../deployment/upgrade)） |
| 数据误删 | 从 `pg_dump` 恢复；对象从备份恢复 |
| Redis 数据丢失 | 在线态自动重建；限流计数重置（可接受） |
| Kafka 数据丢失 | 消息靠 DB 补拉，不致命 |

## 6. 证书到期检查

```bash
echo | openssl s_client -servername api.aim.alsoapp.com -connect api.aim.alsoapp.com:443 2>/dev/null | openssl x509 -noout -dates
```

```powershell
$r=[Net.HttpWebRequest]::Create("https://api.aim.alsoapp.com"); $r.GetResponse().Dispose()
$r.ServicePoint.Certificate.GetExpirationDateString()
```

## 7. 严禁操作（生产）

- 连接/修改生产数据库做"验证"
- 重启/停止 `prod-aim-*` 容器
- 重启 Docker Desktop 或 Docker 服务
- 修改生产 Nginx/环境变量
- 触发生产部署
- `docker compose down -v`（删卷）

上述任一需求都必须走变更流程，不在文档/排障过程中执行。

## 8. 相关文档

[../deployment/DEPLOYMENT_OVERVIEW.md](../deployment/overview) · [../deployment/PORTS_DOMAINS_TLS.md](../deployment/domains) · [../development/DEVELOPMENT_AND_BUILD.md](../development/build)