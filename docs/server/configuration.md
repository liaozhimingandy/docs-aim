---
title: "配置项"
description: "aim-server 的配置分层（YAML + 环境变量）、按文件划分的配置域，以及认证/对象存储/清理策略的关键默认值"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "config/*.yml、pkg/common/config/config.go、deploy/standalone/.env.example"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 配置项

## 1. 配置分层

| 层 | 位置 | 说明 |
| --- | --- | --- |
| YAML 主配置 | `config/*.yml` | 每个进程一份（`aim-api.yml`、`aim-msggateway.yml`、`aim-rpc-*.yml`…）加共享文件（`share.yml`、`postgres.yml`、`redis.yml`、`kafka.yml`、`object-storage.yml`、`log.yml`、`notification.yml`） |
| 环境变量 | `deploy/standalone/.env`、容器环境 | 覆盖 YAML 中的同名字段（viper `AutomaticEnv` + 前缀） |
| 配置样例 | `deploy/standalone/.env.example` | 74 个变量，不含真实密钥 |

> 配置文件名与进程一一对应，改 `aim-rpc-msg.yml` 只影响消息 RPC，不会影响网关。

## 2. 配置域一览（`config/` 实测 33 个文件）

| 文件 | 管什么 |
| --- | --- |
| `aim-api.yml` | HTTP 服务：`listenIP`、`ports`、`compressionLevel`、`authn`（Logto + Token 策略 + 扫码登录）、Prometheus |
| `aim-msggateway.yml` | 长连接：端口 10001、握手超时、最大连接数、多端策略 |
| `aim-msgtransfer.yml` | Kafka 消费组、批处理 |
| `aim-rpc-*.yml` | 各领域 RPC 的端口与依赖 |
| `aim-crontask.yml` | 清理与定时任务（见下） |
| `aim-push.yml` / `notification.yml` | 推送与通知模板 |
| `postgres.yml` / `redis.yml` / `kafka.yml` | 中间件连接与池化 |
| `object-storage.yml` | RustFS / S3 端点、桶、公开读 |
| `share.yml` | 共享项：`secret`、`imAdminUserID`、多端登录策略 |
| `discovery.yml` | 服务发现 |
| `prometheus.yml`、`alertmanager.yml`、`instance-down-rules.yml` | 监控 |
| `webhooks.yml`、`email.tmpl` | 回调与邮件模板 |

## 3. 关键配置（易踩）

### 3.1 认证（`aim-api.yml → authn`）

```yaml
authn:
  autoProvision: true            # Logto 首次登录自动建 AIM 用户
  logto:
    issuer: https://<logto-issuer>
    clientId: <移动端 Application ID>   # 只允许该应用签发的令牌换 AIM Token
    audiences: [<API Resource indicator>]
    requireAudience: true
    allowOpaqueToken: false      # true 时改用 userinfo 校验
  tokenPolicy:
    accessTokenMinutes: 120      # AIM Access Token 有效期
    refreshTokenDays: 30         # Refresh Token 有效期
  qrLogin:
    expireSeconds: 120           # 扫码有效期
    pollIntervalMillis: 2000     # 建议轮询间隔
    ticketPrefix: "aim://login"  # 二维码内容前缀，供 App Links 拦截
```

`clientId` 是**安全边界**：只配置移动端应用的 App ID，Web/Desktop 应用即使存在也无法登录。

### 3.2 环境隔离（`AIM_ENV`）

Redis Key 前缀由 `AIM_ENV` 决定（`pkg/common/storage/cache/cachekey/namespace.go`）：

| `AIM_ENV` | 前缀 |
| --- | --- |
| 未设置 | `aim:dev:` |
| `test` / `testing` | `aim:test:` |
| `staging` / `stage` | `aim:staging:` |
| `prod` / `production` | `aim:prod:` |

**未设置默认 dev**：生产容器必须显式设置 `AIM_ENV=prod`，否则会和测试数据混在同一个前缀空间。

### 3.3 对象保留与清理（`aim-crontask.yml`）

| 字段 | 含义 |
| --- | --- |
| `cronExecuteTime` | 清理任务执行时间 |
| `retainChatRecords` | 聊天记录保留天数 |
| `fileExpireTime` | 聊天媒体（图片/语音/视频/封面/文件）保留天数，默认 15 天 |
| `deleteObjectType` | 参与清理的对象分组；**头像分组不在其中，长期保留** |

### 3.4 关键环境变量（节选，共 74 个）

| 分类 | 变量 |
| --- | --- |
| 进程 | `AIM_API_BIND_ADDR`、`AIM_API_PORT`、`AIM_WS_BIND_ADDR`、`AIM_WS_PORT` |
| PostgreSQL | `POSTGRES_HOST/PORT/DATABASE/USERNAME/PASSWORD/SSL_MODE`、`POSTGRES_MAX_OPEN_CONNS`、`POSTGRES_MIGRATE_ON_START` |
| Redis | `REDIS_ADDRESS/USERNAME/PASSWORD/MODE/DB`、`REDIS_POOL_SIZE` |
| Kafka | `KAFKA_ADDRESS`、`KAFKA_TO_REDIS_TOPIC`、`KAFKA_TO_PG_TOPIC`、`KAFKA_TO_PUSH_TOPIC`、`KAFKA_TO_DLQ_TOPIC`、`KAFKA_TLS_*` |
| RTC | `RTC_ENABLE`、`RTC_LIVEKITURL`、`RTC_LIVEKITAPIURL`、`RTC_LIVEKITAPIKEY`、`RTC_LIVEKITAPISECRET` |
| 推送 | `PUSH_ENABLE`、`PUSH_GETUI_*`、`PUSH_JPUSH_*` |
| 其他 | `SHARE_SECRET`、`IM_ADMIN_USER_ID`、`AIM_QR_BASE_URL`、`AIM_OBJECT_URL_PREFIX`、`LOG_LEVEL`、`LOG_JSON` |

## 4. 配置管理规则

1. 密钥只放环境变量或 Secrets，**不进 Git**；`.env.example` 只留变量名。
2. 改配置必须同步本页与 [环境与配置](/deployment/environment)，避免文档与运行态漂移。
3. 新配置项要有默认值，缺失时启动失败必须给出明确错误，不要静默降级。
4. `SHARE_SECRET` 变更会使已签发的 AIM Token 全部失效，属于破坏性操作。