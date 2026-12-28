---
title: "配置参考"
description: "enable、livekitURL（RTC_LIVEKITURL）、livekitAPIURL（RTC_LIVEKITAPIURL）、livekitAPIKey（RTC_LIVEKITAPIKEY）、livekitAPISecret（RTC_LIVEKITAPISECRET，缺失"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "deployment/CONFIGURATION_REFERENCE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（逐个文件核对 `workspace/aim-server/config/`）；仅列关键项，避免复制全文
> 适用范围：部署、排障、环境变量注入
> 最后更新时间：2026-12-28

## 1. 配置文件清单（28 个，位于 `workspace/aim-server/config/`）

| 文件 | 作用 | 关键项 |
| --- | --- | --- |
| `share.yml` | 全局共享 | `secret`、`rpcRegisterName.*`、`imAdminUserID`、`aimTeamUserID`、`multiLogin.policy/maxNumOneEnd`、`rpcMaxBodySize` |
| `aim-api.yml` | REST API 进程 | `api.listenIP/ports:[10002]`、`prometheus.enable/ports:[12002]/grafanaURL:13000`、`authn.*`（Logto + tokenPolicy + qrLogin） |
| `aim-msggateway.yml` | WS 网关 | `websocketMaxConnNum:100000`、`websocketTimeout:10` |
| `aim-msgtransfer.yml` | 消息投递 | Kafka 消费相关 |
| `aim-crontask.yml` | 定时任务 | 广播 drain / 定时发布 / 认证过期 |
| `aim-push.yml` | 离线推送 | FCM/APNs |
| `aim-rpc-*.yml` | 各 RPC 服务 | user/friend/msg/group/auth/conversation/third/qr |
| `aim-rtc.yml` | 通话 | LiveKit 地址/密钥、人数上限、webhook、reconcile |
| `postgres.yml` | 数据库 | host/port/db/user/password/sslMode/连接池/migrateOnStart |
| `redis.yml` | 缓存 | address/username/password/redisMode/db/poolSize/maxRetry |
| `kafka.yml` | 消息队列 | broker/消费者组 |
| `object-storage.yml` | 对象存储 | provider/endpoint/publicEndpoint/region/bucket/AK/SK/forcePathStyle/publicRead |
| `local-cache.yml` | 本地缓存 | 缓存开关与容量 |
| `log.yml` | 日志 | 级别、输出 |
| `prometheus.yml` / `alertmanager.yml` / `instance-down-rules.yml` | 监控 | 抓取目标、告警规则 |
| `notification.yml` / `email.tmpl` | 通知模板 | 账户事件文案 |
| `webhooks.yml` | 回调 | 各服务 webhook 超时（5s） |
| `discovery.yml` | 服务发现 | 注册中心 |
| `README.md` / `README_zh_CN.md` | 配置说明 | 官方说明文档 |

## 2. 关键配置详解

### 2.1 `share.yml`

```yaml
secret: aim123                 # 必须改；生产用强随机
imAdminUserID: [ imAdmin ]     # 管理员名单（requireAdmin 依据）
aimTeamUserID: u_aim_team      # AIM 团队系统通知身份；空字符串=关闭账号事件通知
multiLogin:
  policy: 1                    # 每类端仅 1 个在线
  maxNumOneEnd: 30
rpcMaxBodySize:
  requestMaxBodySize: 8388608   # 8MB
  responseMaxBodySize: 8388608
```

> `aimTeamUserID` 不在 `imAdminUserID` 中，因此系统账号**没有管理权限**——这是刻意设计。

### 2.2 `aim-api.yml`（认证）

| 项 | 值 | 说明 |
| --- | --- | --- |
| `authn.autoProvision` | true | 首次登录自动建用户 |
| `authn.logto.issuer` | `https://account.alsoapp.com/oidc` | 必须与 Discovery 完全一致 |
| `authn.logto.clientId` | `tgepy9wjp0tufuwnkl4o7` | 仅该移动端 App 的令牌可换 AIM Token |
| `authn.logto.allowOpaqueToken` | true | 用 userinfo 校验 |
| `authn.logto.requireAudience` | false | 不强制 aud |
| `authn.tokenPolicy.accessTokenMinutes` | 120 | |
| `authn.tokenPolicy.refreshTokenDays` | 30 | |
| `authn.qrLogin.expireSeconds` | 120 | 扫码票据有效期 |
| `authn.qrLogin.pollIntervalMillis` | 2000 | 建议轮询间隔 |
| `authn.qrLogin.ticketPrefix` | `aim://login` | 二维码内容前缀 |

### 2.3 `aim-rtc.yml`

`enable`、`livekitURL`（`RTC_LIVEKITURL`）、`livekitAPIURL`（`RTC_LIVEKITAPIURL`）、`livekitAPIKey`（`RTC_LIVEKITAPIKEY`）、`livekitAPISecret`（`RTC_LIVEKITAPISECRET`，缺失且启用则启动失败）、`roomPrefix: aim`、`callTimeoutSeconds: 45`、`tokenTTLSeconds: 600`、`limits.audio/video.maxParticipants: 9`、`limits.disconnectGraceSeconds: 30`、`webhook.*`、`reconcile.*`。

## 3. 环境变量覆盖（生产必须用）

| 配置 | 环境变量 |
| --- | --- |
| PostgreSQL 全部键 | `AIMENV_POSTGRES_HOST/PORT/DATABASE/USERNAME/PASSWORD/SSL_MODE/MAX_OPEN_CONNS/MAX_IDLE_CONNS/CONN_MAX_LIFE_TIME/CONN_MAX_IDLE_TIME/MIGRATE_ON_START` |
| 对象存储密钥 | `AIMENV_OBJECT_STORAGE_SECRETACCESSKEY`（缺失启动失败） |
| LiveKit | `RTC_LIVEKITURL`、`RTC_LIVEKITAPIURL`、`RTC_LIVEKITAPIKEY`、`RTC_LIVEKITAPISECRET` |
| 官方账号限流 | `AIM_OA_RL_<SCOPE>_LIMIT` / `AIM_OA_RL_<SCOPE>_WINDOW` |
| Compose | `POSTGRES_IMAGE`、`REDIS_IMAGE`、`KAFKA_IMAGE`、`RUSTFS_IMAGE`、`DATA_DIR`、`POSTGRES_PASSWORD`、`KAFKA_HOST_ADDRESS` |

## 4. 安全要求

1. 生产禁止使用 `secret: aim123`、`RUSTFS_SECRET_KEY=aim12345`、`POSTGRES_PASSWORD=aim123`。
2. 密钥只走环境变量/Secret 管理，仓库与镜像不落盘。
3. `publicRead: false`；不要打开匿名读桶。
4. `sslMode` 生产必须 `require`。
5. 修改配置前先备份并在隔离环境验证；生产配置变更属受限操作（本轮明确禁止）。

## 5. 常见配置错误

| 现象 | 原因 |
| --- | --- |
| 启动即失败 | 缺 `RTC_LIVEKITAPISECRET` 或 `AIMENV_OBJECT_STORAGE_SECRETACCESSKEY` |
| 全部登录失败 | `issuer` 少 `/oidc`，或 clientId 不是移动端 App |
| 预签名 URL 不可用 | `publicEndpoint` 仍是 `http://localhost:10005` |
| 群通话无法启动 | `maxParticipants > 9` 或负值（服务端拒绝启动） |
| 消息延迟 | Kafka 通告地址错误（客户端拿到容器 ID） |

## 6. 相关文档

[COMPOSE_AND_INFRA.md](./docker) · [../integration/THIRD_PARTY_INTEGRATIONS.md](../integration/index) · [../security/SECURITY_ARCHITECTURE.md](../architecture/security)