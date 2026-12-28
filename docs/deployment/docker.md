---
title: "Compose 与基础设施服务"
description: "网络：aim（bridge）。命名卷：data_kafka。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "deployment/COMPOSE_AND_INFRA.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（逐行核对 `workspace/aim-server/docker-compose.yml`）；LiveKit 部署为 PARTIAL（不在该 Compose 内）
> 适用范围：部署、运维、容量规划
> 最后更新时间：2026-12-28

## 1. Compose 服务清单（`workspace/aim-server/docker-compose.yml`）

| 服务 | 镜像 | 容器名 | 端口 | 卷 | 健康检查 | restart |
| --- | --- | --- | --- | --- | --- | --- |
| postgres | `${POSTGRES_IMAGE:-postgres:19.0}` | aim-postgres | 15432→5432 | `${DATA_DIR}/components/postgresql/data:/var/lib/postgresql` | `pg_isready -U aim -d aim`（5s/10 次） | always |
| redis | `${REDIS_IMAGE}` | redis | 16379→6379 | `${DATA_DIR}/components/redis/data:/data` + `redis.conf` | 无 | always |
| kafka | `${KAFKA_IMAGE}` | kafka | 19094→9094、19095→9095 | `data_kafka:/var/lib/kafka/data` | `nc -z localhost 9092`（30s/5 次） | always |
| rustfs | `${RUSTFS_IMAGE}` | rustfs | 10005→9000、19001→9001 | 卷被注释（未持久化） | `curl -fsS http://127.0.0.1:9000/health` | always |

网络：`aim`（bridge）。命名卷：`data_kafka`。

> 业务进程（aim-api / msggateway / rpc-* / crontask / push / msgtransfer）**不在**本 Compose 内，由 `publish-image.yml` 产出的镜像单独运行。

## 2. 关键实现细节（改之前必须读）

| 项 | 细节 | 原因 |
| --- | --- | --- |
| PG 镜像 tag | 固定 `19.0`，禁止 `latest` | 18+ 镜像要求单挂载点 `/var/lib/postgresql` |
| PG 凭据 | `POSTGRES_USER=aim`、`POSTGRES_DB=aim`、密码 `${POSTGRES_PASSWORD:-aim123}` | 默认值仅本机 |
| Redis | `--requirepass aim123 --appendonly yes --aof-use-rdb-preamble yes --save ""` | AOF 持久化，关闭 RDB 快照 |
| Redis sysctl | `net.core.somaxconn=1024` | 高并发连接 |
| Kafka listeners | INTERNAL 9092（容器内 `kafka:9092`）、EXTERNAL 19094（`localhost`）、HOST 19095（`KAFKA_HOST_ADDRESS`） | 通告地址错误会导致客户端拿到容器 ID |
| Kafka 复制因子 | 全部 1，单节点 | 单机部署 |
| Kafka 消息上限 | 10485760 | 大消息场景 |
| RustFS 桶 | 全项目唯一桶 `aim`，path-style | **禁止** `RUSTFS_SERVER_DOMAINS`（会把 Host 子域当桶名） |
| RustFS 卷 | 当前注释掉 | **风险：容器重建丢对象**，生产必须挂载持久卷 |
| RustFS 凭据 | `RUSTFS_ACCESS_KEY=root` / `RUSTFS_SECRET_KEY=aim12345` | 生产必须替换 |

## 3. 常用命令

```powershell
cd D:\temp\im\workspace\aim-server
$env:DATA_DIR="D:\aim-data"
docker compose up -d
docker compose ps
docker compose logs -f --tail=200 rustfs
docker compose restart redis
docker compose down            # 保留卷
```

> **不要**把 `down -v`（删卷）写进常规重启/升级步骤——会删除 Kafka 数据；RustFS 若已挂卷同样会被删。

## 4. 各服务部署要点

### 4.1 PostgreSQL

- 外部连接必须 `sslmode=require`（含证书校验）；仓库默认 `disable` 仅本机。
- 连接池：`maxOpenConns=10`、`maxIdleConns=2`、`connMaxLifeTime=30m`、`connMaxIdleTime=10m`（可 env 覆盖）。
- 备份：`pg_dump` + 恢复演练（见 [OPS](../operations/index)）。

### 4.2 Redis

- 单机 `standalone`；生产建议开 `requirepass` 并绑定内网。
- Key 前缀 `aim:{env}:`，禁止跨环境共用实例。
- 在线态、限流、Token 黑名单依赖它；不可用时业务降级但状态类功能异常。

### 4.3 Kafka

- 单节点、3 分区；`msgtransfer` 消费。
- 跨机访问需把 `KAFKA_HOST_ADDRESS` 设为宿主机局域网 IP，并在消费端加 `--add-host host.docker.internal:host-gateway`。
- 积压会造成消息延迟，靠 seq 补拉兜底。

### 4.4 RustFS（S3）

- 桶 `aim`；`forcePathStyle: true`；`publicRead: false`。
- 服务端 `endpoint` 走内网 `:9000`，客户端 `publicEndpoint` 走 `https://file.aim.alsoapp.com`。
- 保留策略：媒体 15 天、日志 28 天、表情/头像永久。
- **必须挂持久卷**（当前 compose 注释掉，属待修项）。

### 4.5 LiveKit（RTC）

- 不在 Compose 内，需独立部署；服务端只在 `aim-api` 侧签发 Token。
- 信令 7880 经 Nginx；媒体 7881 TCP + UDP 段 + TURN 需安全组放行。
- 配置项：`RTC_LIVEKITURL`、`RTC_LIVEKITAPIURL`、`RTC_LIVEKITAPIKEY`、`RTC_LIVEKITAPISECRET`（缺失且启用即启动失败）。
- Webhook 指向 `https://api.aim.alsoapp.com/rtc/webhook/livekit`。
- 详见 [../architecture/RTC_ARCHITECTURE.md](../architecture/rtc-architecture)。

### 4.6 Logto（账户中心）

- 外部托管于 `account.alsoapp.com`；AIM 只做 OIDC 客户端。
- 移动端 App `clientId=tgepy9wjp0tufuwnkl4o7`；issuer 必须带 `/oidc`。
- 详见 [../integration/THIRD_PARTY_INTEGRATIONS.md](../integration/index)。

## 5. 资源与容量建议

| 服务 | 建议 |
| --- | --- |
| PostgreSQL | ≥ 2C4G，磁盘按消息增长规划；SSD |
| Redis | ≥ 1G，`maxmemory-policy` 需评估（当前未设置） |
| Kafka | ≥ 2G，日志目录独立盘 |
| RustFS | 按"峰值日上传 × 15 天"估算，另加表情/头像净增长 |
| LiveKit | 带宽为主，按并发房间数与分辨率估算 |

## 6. 相关文档

[DEPLOYMENT_OVERVIEW.md](./overview) · [PORTS_DOMAINS_TLS.md](./domains) · [CONFIGURATION_REFERENCE.md](./environment)