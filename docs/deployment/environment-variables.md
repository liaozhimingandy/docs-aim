---
title: "AIM Server 环境变量覆盖清单"
description: "AIM Server 镜像内置 config 与全部环境变量覆盖项：配置优先级、docker-compose 必填项、PostgreSQL/Redis/Kafka/S3/RTC/Share/Push/Cron/日志及运行期直读变量"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/config/load_config.go、defaults.go、deploy_env.go、postgres_env.go、push_env.go；deploy/standalone/docker-compose.yml；config/*.yml"
  commit: UNKNOWN
lastVerified: 2026-12-30
---

# AIM Server 环境变量覆盖清单

> 适用范围：AIM Server 单容器 Docker Compose 部署及 Go 服务端配置覆盖。
> 默认值来源：仓库根目录 `config/*.yml`（构建镜像时打包到 `/aim-server/config`）与程序默认值。
> 最后核对：2026-12-30，逐项对照 `pkg/common/config/*.go` 与 `config/*.yml`。

## 1. 生效规则

镜像构建时会把仓库根目录 `config/` 复制到镜像内 `/aim-server/config`。`deploy/standalone/docker-compose.yml` **不再挂载宿主机 config 目录**，运行时优先级固定为：

```text
ENV 环境变量（最高）
        ↓ 覆盖
镜像内置 /aim-server/config/*.yml（构建时来自仓库根目录 config/）
        ↓ 覆盖
程序默认值（pkg/common/config/defaults.go，最低）
```

关键规则：

1. **ENV 不存在、为空字符串或纯空白**：视为未设置，保留镜像内置 config 文件值。
2. **ENV 有有效值**：覆盖对应配置项；支持字符串、整数、布尔值、嵌套键和列表（JSON 数组优先，部分逗号分隔字段由 Viper 转换）。
3. **启动校验**：配置类型非法、端口/地址/URL 格式错误、必填凭据缺失或仍为 `change-me` 等占位值、密钥少于 6 位，都会在启动阶段失败并指出对应 ENV。
4. **修改默认配置**：直接改仓库根目录 `config/*.yml`，重新构建并推送镜像；只改部署差异时优先使用 `.env` 覆盖，无需重建镜像。
5. **容器覆盖方式**：`deploy/standalone/docker-compose.yml` 只声明必填变量；其他可选变量写入 `deploy/standalone/.env`，由 `env_file` 原样传入容器。可选变量直接 `export` 到宿主机 Shell 不会自动进入容器（除非也写入 `.env` 或 Compose `environment`）。

## 2. docker-compose.yml 必填变量

以下变量在 `deploy/standalone/docker-compose.yml` 中通过 `${VAR:?...}` 声明，未填写时 `docker compose` 直接报错：

| 环境变量 | 用途 | 镜像内置默认 | 是否必填 |
| --- | --- | --- | --- |
| `POSTGRES_HOST` | PostgreSQL 主机 | `127.0.0.1`（容器内不可用） | 是 |
| `POSTGRES_PORT` | PostgreSQL 端口 | `5432` | 是 |
| `POSTGRES_PASSWORD` | PostgreSQL 密码 | `aim123`（本地开发值，禁止生产使用） | 是 |
| `REDIS_ADDRESS` | Redis 地址 `host:port`，多地址支持 JSON 数组或逗号分隔 | `[localhost:16379]`（容器内不可用） | 是 |
| `REDIS_PASSWORD` | Redis 密码 | `aim123`（本地开发值） | 是 |
| `KAFKA_ADDRESS` | Kafka Broker 地址，多地址支持 JSON 数组或逗号分隔 | `[localhost:19094]`（容器内不可用） | 是 |
| `S3_ENDPOINT` | 服务端访问对象存储的地址 | `http://localhost:10005`（容器内不可用） | 是 |
| `S3_PUBLIC_ENDPOINT` | 客户端访问预签名 URL 的对外地址 | `http://localhost:10005`（客户端不可达） | 是 |
| `S3_ACCESS_KEY` | 对象存储 Access Key | `root`（本地开发值，禁止生产使用） | 是 |
| `S3_SECRET_KEY` | 对象存储 Secret Key | 空（启动校验失败） | 是 |
| `SHARE_SECRET` | 共享签名密钥，至少 6 位 | `aim123`（本地开发值） | 是 |
| `RTC_LIVEKITURL` | LiveKit 客户端连接地址，`ws://` 或 `wss://` | 空 | RTC 启用时必填（`config/aim-rtc.yml` 默认 `enable: true`；`.env` 设置 `RTC_ENABLE=false` 可关闭并留空） |
| `RTC_LIVEKITAPIKEY` | LiveKit API Key | 空 | RTC 启用时必填 |
| `RTC_LIVEKITAPISECRET` | LiveKit API Secret，至少 6 位 | 空 | RTC 启用时必填 |
| `TZ` | 容器时区，部署运行时变量 | `Asia/Shanghai`（Compose 默认） | 否 |

补充：

- `POSTGRES_DATABASE`、`POSTGRES_USERNAME` 默认取 `config/postgres.yml` 的 `aim` / `aim`，需要不同值时在 `.env` 中覆盖。
- `RTC_ENABLE` 默认取 `config/aim-rtc.yml` 的 `true`，在 `.env` 中设置 `RTC_ENABLE=false` 可关闭通话。
- `S3_PUBLIC_ENDPOINT` 为空时应用层允许复用 `endpoint`，但 standalone Compose 要求显式填写，避免把容器内地址写进客户端媒体 URL。

## 3. 配置文件覆盖变量

### 3.1 日志：`config/log.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `LOG_STORAGE_LOCATION` | `storageLocation` | `../../../../logs/` | 相对服务工作目录解析为 `/aim-server/_output/logs`；Compose 将该目录挂到 `./logs` |
| `LOG_ROTATION_TIME` | `rotationTime` | `24` | 日志轮转周期（小时） |
| `LOG_REMAIN_ROTATION_COUNT` | `remainRotationCount` | `2` | 保留轮转文件数 |
| `LOG_LEVEL` | `remainLogLevel` | `6` | 0–6；3 生产、6 调试 |
| `LOG_STDOUT` | `isStdout` | `false` | 是否输出到标准输出 |
| `LOG_JSON` | `isJson` | `false` | 是否 JSON 日志 |
| `LOG_IS_SIMPLIFY` | `isSimplify` | `true` | RPC 日志中长 Value 简化 |

### 3.2 PostgreSQL：`config/postgres.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `POSTGRES_ENABLE` | `enable` | `true` | 是否启用 PostgreSQL |
| `POSTGRES_HOST` | `host` | `127.0.0.1` | Compose 必填覆盖 |
| `POSTGRES_PORT` | `port` | `5432` | Compose 必填覆盖 |
| `POSTGRES_DATABASE` | `database` | `aim` | 数据库名 |
| `POSTGRES_USERNAME` | `username` | `aim` | 用户名 |
| `POSTGRES_PASSWORD` | `password` | `aim123` | Compose 必填覆盖；禁止占位值 |
| `POSTGRES_SSL_MODE` | `sslMode` | `disable` | `disable`/`allow`/`prefer`/`require`/`verify-ca`/`verify-full` |
| `POSTGRES_SSL_ROOT_CERT` | `sslRootCert` | 空 | CA 证书路径 |
| `POSTGRES_MAX_OPEN_CONNS` | `maxOpenConns` | `10` | 最大连接数 |
| `POSTGRES_MAX_IDLE_CONNS` | `maxIdleConns` | `2` | 最大空闲连接数，不得大于最大连接数 |
| `POSTGRES_CONN_MAX_LIFE_TIME` | `connMaxLifeTime` | `30` | 连接最长存活（分钟） |
| `POSTGRES_CONN_MAX_IDLE_TIME` | `connMaxIdleTime` | `10` | 连接最长空闲（分钟） |
| `POSTGRES_MIGRATE_ON_START` | `migrateOnStart` | `true` | 启动时是否执行迁移 |

### 3.3 Redis：`config/redis.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `REDIS_ADDRESS` | `address` | `[localhost:16379]` | Compose 必填覆盖；支持单地址、JSON 数组、逗号分隔 |
| `REDIS_USERNAME` | `username` | 空 | ACL 用户名 |
| `REDIS_PASSWORD` | `password` | `aim123` | Compose 必填覆盖 |
| `REDIS_MODE` | `redisMode` | `standalone` | `standalone`/`sentinel`/`cluster` |
| `REDIS_DB` | `db` | `0` | DB 编号，非负整数 |
| `REDIS_MAX_RETRY` | `maxRetry` | `10` | 最大重试次数，正整数 |
| `REDIS_POOL_SIZE` | `poolSize` | `100` | 连接池大小，正整数 |

### 3.4 Kafka：`config/kafka.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `KAFKA_USERNAME` | `username` | 空 | SASL 用户名 |
| `KAFKA_PASSWORD` | `password` | 空 | SASL 密码 |
| `KAFKA_PRODUCER_ACK` | `producerAck` | 空 | Producer ack 配置 |
| `KAFKA_COMPRESS_TYPE` | `compressType` | `none` | 压缩类型 |
| `KAFKA_ADDRESS` | `address` | `[localhost:19094]` | Compose 必填覆盖；支持多地址 |
| `KAFKA_TO_REDIS_TOPIC` | `toRedisTopic` | `toRedis` | Redis 同步 topic |
| `KAFKA_TO_PG_TOPIC` | `toPGTopic` | `toPG` | PostgreSQL 落库 topic |
| `KAFKA_TO_DLQ_TOPIC` | `toDLQTopic` | `toPG.dlq` | 死信 topic；空表示 `<toPGTopic>.dlq` |
| `KAFKA_TO_PUSH_TOPIC` | `toPushTopic` | `toPush` | 推送 topic |
| `KAFKA_TO_OFFLINE_PUSH_TOPIC` | `toOfflinePushTopic` | `toOfflinePush` | 离线推送 topic |
| `KAFKA_TO_REDIS_GROUP_ID` | `toRedisGroupID` | `redis` | Redis 消费组 |
| `KAFKA_TO_PG_GROUP_ID` | `toPGGroupID` | `aim-pg` | PostgreSQL 消费组 |
| `KAFKA_TO_PUSH_GROUP_ID` | `toPushGroupID` | `push` | 推送消费组 |
| `KAFKA_TO_OFFLINE_PUSH_GROUP_ID` | `toOfflinePushGroupID` | `offlinePush` | 离线推送消费组 |
| `KAFKA_TLS_ENABLE` | `tls.enableTLS` | `false` | 是否启用 Kafka TLS |
| `KAFKA_TLS_CA_CRT` | `tls.caCrt` | 空 | CA 证书路径 |
| `KAFKA_TLS_CLIENT_CRT` | `tls.clientCrt` | 空 | 客户端证书路径 |
| `KAFKA_TLS_CLIENT_KEY` | `tls.clientKey` | 空 | 客户端私钥路径 |
| `KAFKA_TLS_CLIENT_KEY_PWD` | `tls.clientKeyPwd` | 空 | 客户端私钥密码 |
| `KAFKA_TLS_INSECURE_SKIP_VERIFY` | `tls.insecureSkipVerify` | `false` | 跳过 TLS 校验（生产不推荐） |

### 3.5 对象存储：`config/object-storage.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `S3_PROVIDER` | `provider` | `s3` | 当前仅支持 `s3` |
| `S3_ENDPOINT` | `endpoint` | `http://localhost:10005` | Compose 必填覆盖；服务端访问地址 |
| `S3_PUBLIC_ENDPOINT` | `publicEndpoint` | `http://localhost:10005` | Compose 必填覆盖；预签名 URL 对外地址 |
| `S3_REGION` | `region` | `us-east-1` | 区域 |
| `S3_BUCKET` | `bucket` | `aim` | 桶名，必须小写且不含 `.` `/` `:` |
| `S3_ACCESS_KEY` | `accessKeyID` | `root` | Compose 必填覆盖；禁止占位值 |
| `S3_SECRET_KEY` | `secretAccessKey` | 空 | Compose 必填覆盖；至少 6 位，禁止占位值 |
| `S3_SESSION_TOKEN` | `sessionToken` | 空 | 临时凭据 Session Token |
| `S3_FORCE_PATH_STYLE` | `forcePathStyle` | `true` | RustFS/Ceph 等通常需要 path-style |
| `S3_PUBLIC_READ` | `publicRead` | `false` | 是否允许匿名读桶（生产保持 `false`） |

### 3.6 RTC / LiveKit：`config/aim-rtc.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `RTC_ENABLE` | `enable` | `true` | 是否启用通话；`.env` 设置 `false` 可关闭 |
| `RTC_LIVEKITURL` | `livekitURL` | 空 | 启用时必填；仅允许 `ws://` 或 `wss://` |
| `RTC_LIVEKITAPIURL` | `livekitAPIURL` | 空 | 服务端 RoomService 地址；留空由 `livekitURL` 推导 |
| `RTC_LIVEKITAPIKEY` | `livekitAPIKey` | 空 | 启用时必填，禁止占位值 |
| `RTC_LIVEKITAPISECRET` | `livekitAPISecret` | 空 | 启用时必填，至少 6 位，禁止占位值 |
| `RTC_ROOM_PREFIX` | `roomPrefix` | `aim` | 通话 Room 前缀 |
| `RTC_CALL_TIMEOUT_SECONDS` | `callTimeoutSeconds` | `45` | 振铃超时秒数 |
| `RTC_TOKEN_TTL_SECONDS` | `tokenTTLSeconds` | `600` | Token 有效期秒数 |

### 3.7 共享与登录策略：`config/share.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `SHARE_SECRET` | `secret` | `aim123` | Compose 必填覆盖；至少 6 位，禁止占位值 |
| `IM_ADMIN_USER_ID` | `imAdminUserID` | `[imAdmin]` | 管理员名单；支持 JSON 数组覆盖 |
| `AIM_TEAM_USER_ID` | `aimTeamUserID` | `u_aim_team` | AIM 官方系统通知账号；空字符串关闭 |
| `MULTI_LOGIN_POLICY` | `multiLogin.policy` | `1` | 多端登录策略，非负整数 |
| `MULTI_LOGIN_MAX_NUM_ONE_END` | `multiLogin.maxNumOneEnd` | `30` | 单端最大在线数，非负整数 |

### 3.8 离线推送：`config/aim-push.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `PUSH_ENABLE` | `enable` | `none` | `none`/`getui`/`jpush`/`fcm` |
| `PUSH_GETUI_PUSHURL` | `geTui.pushUrl` | `https://restapi.getui.com/v2/$appId` | 个推推送地址 |
| `PUSH_GETUI_APPKEY` | `geTui.appKey` | 空 | 个推 AppKey；启用 getui 时必填 |
| `PUSH_GETUI_MASTERSECRET` | `geTui.masterSecret` | 空 | 个推 MasterSecret；启用 getui 时必填且至少 6 位 |
| `PUSH_GETUI_INTENT` | `geTui.intent` | 空 | Android intent |
| `PUSH_GETUI_CHANNELID` | `geTui.channelID` | 空 | Android channel ID |
| `PUSH_GETUI_CHANNELNAME` | `geTui.channelName` | 空 | Android channel name |
| `PUSH_JPUSH_APPKEY` | `jpush.appKey` | 空 | 极光 AppKey；启用 jpush 时必填 |
| `PUSH_JPUSH_MASTERSECRET` | `jpush.masterSecret` | 空 | 极光 MasterSecret；启用 jpush 时必填且至少 6 位 |
| `PUSH_JPUSH_PUSHURL` | `jpush.pushURL` | 空 | 极光推送地址 |
| `PUSH_JPUSH_PUSHINTENT` | `jpush.pushIntent` | 空 | 极光 Android intent |
| `PUSH_FCM_FILEPATH` | `fcm.filePath` | 空 | FCM 服务账号文件路径 |
| `PUSH_FCM_AUTHURL` | `fcm.authURL` | 空 | FCM 认证地址 |
| `PUSH_IOS_PUSHSOUND` | `iosPush.pushSound` | `xxx` | iOS 推送声音 |
| `PUSH_IOS_BADGECOUNT` | `iosPush.badgeCount` | `true` | iOS 角标计数开关 |
| `PUSH_IOS_PRODUCTION` | `iosPush.production` | `false` | iOS APNs 是否生产环境 |
| `PUSH_FULL_USER_CACHE` | `fullUserCache` | `false` | 是否缓存完整用户信息 |

### 3.9 定时清理：`config/aim-crontask.yml`

| 环境变量 | 配置键 | 镜像内置默认 | 说明 |
| --- | --- | --- | --- |
| `AIM_CRON_EXECUTE_TIME` | `cronExecuteTime` | `0 2 * * *` | Cron 表达式 |
| `AIM_CRON_RETAIN_CHAT_RECORDS` | `retainChatRecords` | `365` | 聊天记录保留天数 |
| `AIM_CRON_FILE_EXPIRE_TIME` | `fileExpireTime` | `15` | 聊天媒体对象保留天数 |
| `AIM_CRON_SDKLOG_EXPIRE_TIME` | `sdklogExpireTime` | `28` | SDK 日志对象保留天数 |
| `AIM_CRON_DELETE_OBJECT_TYPES` | `deleteObjectType` | `["msg-picture","msg-file","msg-voice","msg-video","msg-video-snapshot"]` | 聊天媒体清理分组；支持 JSON 数组 |
| `AIM_CRON_SDKLOG_OBJECT_TYPES` | `sdklogObjectType` | `["sdklog"]` | SDK 日志清理分组；支持 JSON 数组 |

## 4. 直接读取的环境变量（不在 YAML 配置文件中）

这些变量由业务代码直接 `os.Getenv` 读取，空值/空白通常视为未设置：

| 环境变量 | 默认值 | 作用 |
| --- | --- | --- |
| `AIM_ENV` | `dev` | Redis key 命名空间前缀：`dev`→`aim:dev:`、`test`→`aim:test:`、`staging`→`aim:staging:`、`prod`/`production`→`aim:prod:`；生产建议设置 `AIM_ENV=prod` |
| `AIM_OBJECT_URL_PREFIX` | 空 | 媒体对象外部访问前缀；未配置时按请求 Host 推导，可能写入内网地址，生产建议设为客户端可达的 API 域名 |
| `AIM_QR_BASE_URL` | 空 | 二维码/邀请链接前端基址；空时仅返回 `/invite/{token}` 路径。兼容旧名 `AIMENV_AIM_QR_BASE_URL` |
| `AIM_QR_MAX_GROUP_MEMBERS` | `500` | 二维码入群成员上限；正整数 |
| `AIM_EPHEMERAL_SWEEP_INTERVAL` | `5s` | 阅后即焚过期扫描周期，Go duration 格式且不少于 `1s` |
| `AIM_DISCOVERY_STATIC_SERVICES` | 空 | 覆盖静态服务发现地址；格式 `auth=127.0.0.1:10200;user=127.0.0.1:10320`，以 `;` 分隔服务、`=` 分隔名称与逗号地址；格式错误会启动失败 |
| `AIM_OA_RL_<SCOPE>_LIMIT` | 见 `DefaultRateLimits()` | 官方账号限流上限；`<SCOPE>` 可为 `FOLLOW`、`OFFICIAL_MSG`、`POST_CREATE`、`POST_PUBLISH`、`BROADCAST_NEW`、`BROADCAST_SEND`、`NOTIFY` |
| `AIM_OA_RL_<SCOPE>_WINDOW` | 见 `DefaultRateLimits()` | 对应限流窗口，单位秒，正整数 |
| `AIM_CONFIG_ONLY` | 未设置 | 入口脚本运维变量：设为 `1` 时只执行配置校验并打印脱敏生效配置后退出，不启动业务进程 |

## 5. 旧环境变量兼容规则

Go 配置加载器仍保留 Viper 的自动环境变量兼容机制：

- 旧前缀格式为 `AIMENV_<配置文件名大写>_<配置键路径大写>`，键路径中的 `.` 替换为 `_`。
- 示例：`AIMENV_POSTGRES_HOST`、`AIMENV_REDIS_PASSWORD`、`AIMENV_KAFKA_ADDRESS`、`AIMENV_OBJECT_STORAGE_SECRETACCESSKEY`、`AIMENV_LOG_REMAINLOGLEVEL`、`AIMENV_SHARE_SECRET`、`AIMENV_AIM_CRONTASK_CRONEXECUTETIME`、`AIMENV_AIM_PUSH_ENABLE`。
- `aim-rtc.yml` 的自动前缀固定为 `RTC`（不是 `AIMENV_AIM_RTC`）。
- 同一配置项同时存在推荐部署变量（如 `POSTGRES_HOST`）与旧变量（如 `AIMENV_POSTGRES_HOST`）时，**推荐部署变量优先**。
- 未在上表显式列出的嵌套/标量键，仍可通过上述旧前缀或 `RTC_<KEY_PATH>` 自动规则覆盖；新部署应优先使用第 2、3、4 节的推荐变量名。

## 6. 校验与安全

启动时（`check-component -config-only` 与各服务 `LoadConfig`）会执行：

1. 端口在 `1–65535`；`host:port` 地址可解析；HTTP(S)/WS(S) URL 有合法 scheme 和 host。
2. PostgreSQL 连接池参数、SSL 模式合法；`POSTGRES_PASSWORD` 必填、非占位、至少 6 位。
3. Redis 地址列表非空、模式合法、`maxRetry`/`poolSize` 为正；Kafka 地址非空且每个地址为合法 `host:port`。
4. 对象存储 `provider` 仅允许 `s3`，`endpoint` 必填，`publicEndpoint` 非空时必须是 HTTP(S) URL，`region`/`bucket` 合法；`S3_ACCESS_KEY`、`S3_SECRET_KEY` 必填、非占位，Secret 至少 6 位。
5. RTC 启用时 `RTC_LIVEKITURL`、`RTC_LIVEKITAPIKEY`、`RTC_LIVEKITAPISECRET` 必填，URL 必须 `ws://`/`wss://`，Secret 至少 6 位。
6. `SHARE_SECRET` 必填、非占位、至少 6 位；Push 启用时对应厂商 AppKey/MasterSecret 必填且校验占位/长度。
7. Cron 执行时间非空、各保留天数非负；日志级别 `0–6`；API/网关端口非空且合法。

## 7. 相关文档

- [配置参考（旧版关键项说明）](./environment)
- [Docker 与 Compose](./docker)
- [部署总览](./overview)
- [生产环境](./production)
- [service 端配置说明](https://github.com/liaozhimingandy/aim-server/blob/main/docs/CONFIGURATION.md)
