---
title: "第三方系统集成"
description: "错误排查：issuer 不匹配 → 全部登录失败；clientId 用错 → 只有该 App 令牌可换。"
status: PARTIAL
source:
  repository: aim-docs-legacy
  path: "integration/THIRD_PARTY_INTEGRATIONS.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（配置与端点为真实值）；未接入项显式标注
> 适用范围：集成开发、部署、排障
> 最后更新时间：2026-12-28

## 1. Logto / OIDC（账户中心）

| 项 | 值 |
| --- | --- |
| Issuer | `https://account.alsoapp.com/oidc`（**必须带 `/oidc`**） |
| Client ID | `tgepy9wjp0tufuwnkl4o7`（移动端专用 App） |
| 流程 | 授权码 + PKCE（客户端发起） |
| Token 校验 | 服务端调 **userinfo**（`allowOpaqueToken: true`，Logto 原生应用令牌不可解析） |
| Audience | `requireAudience: false` |
| 回调 | 由 Logto App 配置的回调地址（仓库未固化 → NOT_VERIFIED） |
| AIM Token 交换 | `POST /auth/logto/exchange {logtoToken}` |
| 刷新 | `POST /auth/token/refresh {refreshToken}` |
| 登出 | `POST /logout` / `/logout-all`（AIM 侧失效） |
| 账号禁用 | Logto 禁用后无法再次换 token；AIM 侧用 `/admin/users/:id/disable` 兜底 |
| 密钥轮换 | Logto client secret（如有）在控制台轮换并更新部署 Secret；issuer/clientId 变更属架构变更 |

错误排查：`issuer` 不匹配 → 全部登录失败；clientId 用错 → 只有该 App 令牌可换。

## 2. LiveKit（RTC）

| 项 | 值 |
| --- | --- |
| 角色 | 服务端唯一签发 Token；客户端直连信令与媒体 |
| 配置 | `RTC_LIVEKITURL`、`RTC_LIVEKITAPIURL`、`RTC_LIVEKITAPIKEY`、`RTC_LIVEKITAPISECRET` |
| Room 命名 | `aim-<call_id>` |
| Token TTL | 600s |
| 上限 | 群通话 9 人（audio/video 各自配置） |
| Webhook | `POST /rtc/webhook/livekit`，JWT HS256 + `sha256(body)` 校验，body ≤ 1MiB，处理超时 5s，重试 5 次 |
| 对账 | 15s 周期（`rtc_reconcile_lease` 选主），连续 2 轮异常才修 |
| 网络 | 信令 7880 经 Nginx；媒体 7881 TCP + UDP + TURN 直连 |

详见 [../architecture/RTC_ARCHITECTURE.md](../architecture/rtc-architecture)。

## 3. RustFS / S3（对象存储）

| 项 | 值 |
| --- | --- |
| 协议 | S3（path-style） |
| Bucket | `aim`（固定，不随域名变化） |
| 服务端 endpoint | `http://localhost:10005`（或内网 `rustfs:9000`） |
| 客户端 publicEndpoint | `https://file.aim.alsoapp.com` |
| 凭据 | `accessKeyID` + `AIMENV_OBJECT_STORAGE_SECRETACCESSKEY` |
| 读写 | `publicRead: false`，一律预签名 |
| 限制 | 分片/表单上传上限由 `/object/part_limit`、`part_size` 返回；视频 50MB 限制（客户端侧） |
| 生命周期 | 媒体 15 天 / 日志 28 天 / 表情与头像永久 |
| 历史兼容 | 旧相对路径 302；对象缺失 410 |

禁止设置 `RUSTFS_SERVER_DOMAINS`（会把 Host 子域当桶名）。

## 4. Push（APNs / FCM）

| 项 | 值 | 状态 |
| --- | --- | --- |
| FCM 令牌注册 | `POST /third/fcm_update_token` | IMPLEMENTED |
| 角标 | `POST /third/set_app_badge` | IMPLEMENTED |
| 设备表 | `devices`（含 `platform`、`app_version`） | IMPLEMENTED |
| 投递 | `aim-push` 进程 + `config/aim-push.yml` | IMPLEMENTED（链路；端到端未验证） |
| APNs | iOS 需证书/Key + `UIBackgroundModes` | **NOT_VERIFIED**（未做真机端到端） |
| Web Push | 无 | PLANNED |
| 去重/重试 | 以消息 seq 与 `msg_idempotency` 兜底 | IMPLEMENTED |
| 设备解绑 | `/devices/:device_id/revoke` 后不再推送 | IMPLEMENTED |

## 5. 地图与位置

| 项 | 状态 | 说明 |
| --- | --- | --- |
| 位置消息 | PARTIAL | 经纬度 + 名称 + 地址，走普通消息链路 |
| 导航 | 调起系统地图 App | 不采购百度/高德/Google 商业 SDK，不依赖收费 API |
| 选点/搜索 | 客户端能力（待验收） | 不建设自有地图服务器 |

## 6. 监控与日志

| 项 | 值 |
| --- | --- |
| Prometheus | `GET /third/prometheus`，端口 12002 |
| Grafana | `http://127.0.0.1:13000/`（内网） |
| 告警 | `alertmanager.yml`、`instance-down-rules.yml` |
| SDK 日志 | `POST /logs/upload`，保留 28 天 |
| 邮件模板 | `config/email.tmpl`、`notification.yml` |

## 7. 未接入（不要写成已实现）

| 项 | 状态 |
| --- | --- |
| 短信服务 | 无实现 |
| Web Push | PLANNED |
| 第三方登录（微信/Apple/Google） | 无实现（当前仅 Logto） |
| CDN | 无 |
| 支付 | 无 |

## 8. 相关文档

[../architecture/RTC_ARCHITECTURE.md](../architecture/rtc-architecture) · [../architecture/STORAGE_ARCHITECTURE.md](../architecture/storage-architecture) · [../deployment/CONFIGURATION_REFERENCE.md](../deployment/environment)