---
title: "LiveKit"
description: "AIM RTC 的 LiveKit 分工、配置、信令/媒体边界与未验证网络风险"
status: PARTIAL
source:
  repository: aim-server
  path: "internal/rtc/、config/aim-rtc.yml"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# LiveKit

## 1. 分工

| 侧 | 负责 |
| --- | --- |
| LiveKit Server | 房间、参与者、媒体转发（SFU） |
| aim-server `internal/rtc` | 签发 Room Token、房间生命周期、Webhook 对账 |
| SDK Core | 信令与事件桥接（统一协议事件名） |
| 平台原生 SDK | 采集、编码、渲染 |

## 2. 配置项（`RTC_*`）

| 变量 | 用途 |
| --- | --- |
| `RTC_ENABLE` | 是否启用 RTC |
| `RTC_LIVEKITURL` | 客户端连接的 LiveKit 信令地址（正式为 `wss://rtc.aim.alsoapp.com`） |
| `RTC_LIVEKITAPIURL` | 服务端调用 LiveKit 管理 API 的地址（内网） |
| `RTC_LIVEKITAPIKEY` / `RTC_LIVEKITAPISECRET` | 签发 Token 的密钥对，仅服务端持有 |

## 3. 端口、信令与媒体（必须分清）

| 端口 | 用途 | 当前证据 |
| --- | --- | --- |
| 7880/tcp | LiveKit 信令 WS | Nginx `rtc.aim.alsoapp.com` → livekit:7880；Host 发布 7880/tcp |
| 7881/tcp | WebRTC TCP 回落 | Nginx Stream 配置包含 TCP 7881 → livekit 7881；Host 发布 7881/tcp |
| 7882/udp | WebRTC 媒体 | Host 直接发布 7882/udp → livekit；**不经过 Nginx HTTP 反代** |

2026-12-29 只读检查运行容器配置：`port: 7880`、`rtc.tcp_port: 7881`、`rtc.udp_port: 7882`、`node_ip: 192.168.0.105`、`use_external_ip: false`；未发现 TURN 配置。该配置下公网客户端的 ICE 可达性、真实 IP 隐藏与 TURN 回退均不能判为已验证，详见 [RTC 架构](../architecture/rtc-architecture) §4。

## 4. 可靠性

| 机制 | 说明 |
| --- | --- |
| Webhook | `/rtc/webhook/livekit` 由 LiveKit 签名，服务端独立 JWT 验签后处理 |
| 对账 | `rtc_reconcile_anomaly`、`rtc_reconcile_lease` 记录异常与租约 |
| 房间清理 | `rtc_room_cleanup` 处理残留房间 |
| Token 续期 | 客户端收到 `rtc.group.token.expiring`（SDK 本地 `group.token.expiring`）后调用 `/rtc/get_token` 换新 Token 并重连媒体，不重呼 |

## 5. 排障顺序

1. Token 能否签发（服务端日志 `rtc` 相关）；
2. 客户端能否连上 `wss://rtc.aim.alsoapp.com` 信令；
3. ICE Candidate 是否包含客户端可达地址（检查 `node_ip`/`use_external_ip`）；
4. UDP 7882/TCP 7881 是否放行；
5. `rtc_call` / `rtc_group_call` 状态是否收敛；对账表是否积压异常。
