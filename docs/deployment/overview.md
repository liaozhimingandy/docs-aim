---
title: "部署总览"
description: "**禁止**：混用环境配置与数据目录；测试写生产库；生产使用默认口令（aim123、aim12345 只允许本机开发）。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "deployment/DEPLOYMENT_OVERVIEW.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（Compose、配置、域名、端口均来自仓库真实文件）；生产侧 Nginx 未入库 → 相关细节 PARTIAL
> 适用范围：部署、发布、环境维护
> 最后更新时间：2026-12-28

## 1. 环境划分

| 环境 | 用途 | 配置来源 | 数据 | 域名 |
| --- | --- | --- | --- | --- |
| local | 本机开发 | `config/*.yml` + 环境变量 | 本机 Compose（PG 15432 / Redis 16379 / Kafka 19094-19095 / RustFS 10005） | `127.0.0.1` |
| test | 独立测试 | 需独立 PG/Redis/桶 + 独立 `aim:{env}:` 前缀 | 不得与生产共用 | 测试域名（未在仓库固化） |
| staging | 预发布 | **PLANNED（当前不存在）** | — | — |
| production | 生产 | 环境变量注入（密钥不入库） | 独立 PG/Redis/RustFS | `aim` / `api` / `ws` / `file` / `rtc` `.aim.alsoapp.com` + `account.alsoapp.com` |

**禁止**：混用环境配置与数据目录；测试写生产库；生产使用默认口令（`aim123`、`aim12345` 只允许本机开发）。

## 2. 部署拓扑

```mermaid
graph TB
  U["客户端"] -->|HTTPS/WSS 443| NX["Nginx（TLS 终止）"]
  NX --> API["aim-api:10002"]
  NX --> GW["aim-msggateway:10001"]
  NX --> RF["RustFS:9000（file 域）"]
  NX --> LK["LiveKit 信令:7880"]
  API --> PG[("PostgreSQL 19")]
  API --> RD[("Redis")]
  API --> RF
  API --> LK
  MT["aim-msgtransfer"] --> KF[("Kafka")]
  CRON["aim-crontask"] --> PG
  PUSH["aim-push"] --> PG
  LK -->|Webhook| API
```

AIM Server 采用"单镜像多进程"（`publish-image.yml` 产镜像）；`docker-compose.yml` 只编排**基础设施**（postgres/redis/kafka/rustfs），不包含业务进程。

## 3. 启动顺序

1. PostgreSQL（迁移由 `aim-api` 启动时执行）
2. Redis
3. Kafka（若启用消息投递链路）
4. RustFS（若启用文件/表情）
5. LiveKit（若启用通话）
6. aim-api → aim-rpc-* → aim-msggateway → aim-msgtransfer → aim-push → aim-crontask
7. Nginx（最后接流量）

## 4. 首次部署步骤（可执行版）

| 步骤 | 前置 | 操作 | 预期 | 验证 |
| --- | --- | --- | --- | --- |
| 1 主机准备 | 服务器、Docker | 安装 Docker/Compose，创建 `DATA_DIR` | 目录可写 | `docker version` |
| 2 DNS | 域名托管 | 配置 `aim/api/ws/file/rtc` A/AAAA 记录 | 解析到目标 IP | `nslookup api.aim.alsoapp.com` |
| 3 证书 | 自签 CA | 生成 CA + 服务端证书，客户端内置 CA | Nginx 可用证书 | `openssl s_client -connect api...:443` |
| 4 基础设施 | Compose 文件 | `$env:DATA_DIR="D:\aim-data"; docker compose up -d postgres redis kafka rustfs` | 4 个容器 healthy | `docker compose ps` |
| 5 数据库 | PG 就绪 | 由 `aim-api` 启动自动迁移 | `version_states` 到 `0036` | 见 [MIGRATION_GUIDE](../database/migrations) |
| 6 RustFS | 容器就绪 | 创建桶 `aim`，配置 AK/SK | 桶存在 | 控制台 19001 或 `aws s3 ls`（path-style） |
| 7 Logto | 账户中心 | 注册移动端 App，取 clientId/issuer | `/auth/logto/exchange` 可用 | 见 [INTEGRATIONS](../integration/index) |
| 8 LiveKit | 证书/端口 | 部署 LiveKit，配置 key/secret，放行 7880/7881/UDP | 信令可达 | `wss://rtc...` 握手 |
| 9 AIM Server | 镜像 + 环境变量 | 注入 `RTC_LIVEKITAPISECRET`、`AIMENV_OBJECT_STORAGE_SECRETACCESSKEY`、`AIMENV_POSTGRES_*` 等后启动 | 无启动失败 | 见 §5 健康检查 |
| 10 Nginx | 上游就绪 | 按域名分发（api→10002、ws→10001、file→9000、rtc→7880） | 443 可达 | `curl -I https://api...` |
| 11 Web | 构建产物 | `npm run build` 后静态托管在 `aim.alsoapp.com` | 页面可打开 | 浏览器 |
| 12 客户端联调 | AAR/XCFramework | 装最新产物，配置域名 | 登录成功 | 扫码登录 |
| 13 消息验证 | 两个账号 | 互发消息、撤回、已读 | 正常 | 客户端 + `/msg/newest_seq` |
| 14 文件验证 | 桶可用 | 上传头像/图片 | 可回读 | `file.aim.alsoapp.com` |
| 15 通话验证 | LiveKit 可达 | 双端通话 | 双向音视频 | 客户端 |
| 16 监控 | Prometheus | 抓 `:12002`、Grafana `:13000` | 指标有数据 | 见 [OPS](../operations/index) |

## 5. 健康检查

| 组件 | 检查 |
| --- | --- |
| PostgreSQL | `pg_isready -U aim -d aim`（compose healthcheck） |
| Redis | `redis-cli -p 16379 -a <PASSWORD> ping` |
| Kafka | `nc -z localhost 9092`（容器内）/ 宿主机 `19094` |
| RustFS | `curl -fsS http://127.0.0.1:10005/health` |
| aim-api | `GET /third/prometheus`、Nginx 层 `curl -I https://api...` |
| msggateway | WS 握手成功（子协议正确） |
| 二维码服务 | `GET /qr/healthz`、`/qr/readyz` |

## 6. 部署检查清单（发布前必过）

- [ ] 环境变量齐全（LiveKit secret、对象存储 secret、PG 口令、JWT secret）
- [ ] 生产未使用默认口令
- [ ] 迁移版本已知且已备份
- [ ] 10001 未被其他服务占用
- [ ] file 域只经 Nginx，RustFS 9001 控制台不对外
- [ ] PG/Redis 端口未暴露公网
- [ ] LiveKit UDP/TURN 安全组已放行
- [ ] 客户端内置 CA 与服务器证书一致
- [ ] Web 构建产物 `base_url=/chat/` 正确
- [ ] 回滚方案已写（见 [UPGRADE_AND_ROLLBACK.md](./upgrade)）

## 7. 相关文档

[PORTS_DOMAINS_TLS.md](./domains) · [COMPOSE_AND_INFRA.md](./docker) · [CONFIGURATION_REFERENCE.md](./environment)