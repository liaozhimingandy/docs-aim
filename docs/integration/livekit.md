---
title: "LiveKit"
description: "AIM 的 RTC 由 LiveKit 承担：服务端签发 Token、管理房间，媒体直连不经过 Nginx 反代"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/rtc/、config/aim-rtc.yml、config/webhooks.yml"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# LiveKit

## 1. 分工

| 侧 | 负责 |
| --- | --- |
| LiveKit Server | 房间、参与者、媒体转发（SFU） |
| aim-server `internal/rtc` | 签发 Room Token、房间生命周期、Webhook 对账 |
| SDK Core | 信令与事件桥接 |
| 平台原生 SDK | 采集、编码、渲染 |

## 2. 配置项（`RTC_*`）

| 变量 | 用途 |
| --- | --- |
| `RTC_ENABLE` | 是否启用 RTC |
| `RTC_LIVEKITURL` | 客户端连接的 LiveKit 地址（wss） |
| `RTC_LIVEKITAPIURL` | 服务端调用 LiveKit 管理 API 的地址（内网） |
| `RTC_LIVEKITAPIKEY` / `RTC_LIVEKITAPISECRET` | 签发 Token 的密钥对 |

## 3. 端口与网络

| 端口 | 用途 | 是否对客户端暴露 |
| --- | --- | --- |
| 7880 | 信令 WS | 经 `rtc.aim.alsoapp.com` 反代 |
| 7881 | TCP 回落 | 需要可达 |
| 7882/UDP | 媒体 | **必须**放行，否则接通无画面 |

- `node_ip` 必须写客户端可达地址，不能是容器内网 IP。
- 媒体不经过 Nginx 的 HTTP 反代，只做信令反代。

## 4. 可靠性

| 机制 | 说明 |
| --- | --- |
| Webhook | `/rtc/webhook/*` 由 LiveKit 签名，服务端独立 JWT 验签后处理 |
| 对账 | `rtc_reconcile_anomaly`、`rtc_reconcile_lease` 记录异常与租约 |
| 房间清理 | `rtc_room_cleanup` 处理残留房间 |
| Token 续期 | 客户端收到 `group.token.expiring` 后换新 Token，不重呼 |

## 5. 排障顺序

1. Token 能否签发（服务端日志 `rtc` 相关）；
2. 客户端能否连上 7880（信令）；
3. 媒体端口是否放行（黑屏/无声的典型原因）；
4. `rtc_call` / `rtc_group_call` 状态是否收敛；
5. 对账表是否积压异常记录。