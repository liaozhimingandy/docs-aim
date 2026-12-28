---
title: "网络与 RTC"
description: "客户端到服务端的网络路径、NAT 与端口放行、LiveKit 媒体直连的必须条件"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "deploy/、internal/rtc/"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 网络与 RTC

## 1. 路径

```mermaid
flowchart LR
  APP[客户端] -->|443 HTTPS/WSS| NG[Nginx]
  NG --> API[aim-api]
  NG --> WS[msggateway:10001]
  NG --> FS[RustFS]
  NG --> LK[LiveKit 7880 信令]
  APP -.->|UDP 媒体| LKM[LiveKit 媒体端口]
```

## 2. 必须放行的端口

| 端口 | 协议 | 用途 |
| --- | --- | --- |
| 443 | TCP | 全部 HTTPS/WSS |
| 10001 | TCP | 仅内网（经 Nginx 对外） |
| 7880 | TCP | LiveKit 信令 |
| 7881 | TCP | WebRTC TCP 回落 |
| 7882 | UDP | WebRTC 媒体（按配置可能是端口段） |

## 3. RTC 的三个必须条件

1. **`node_ip` 是客户端可达地址**（公网或内网对应地址），不能是容器内网 IP。
2. **UDP 放行**，且 NAT 设备不要做破坏性改写。
3. **证书与域名一致**：客户端连 `wss://rtc.aim.alsoapp.com`，Token 里的地址也要一致。

只有信令通、媒体不通 → 表现为"能接通、黑屏、没声音"。

## 4. 测试阶段 vs 正式

| 阶段 | 域名解析 | 现象 |
| --- | --- | --- |
| 测试 | 指向内网地址 | 离开内网连不上，属预期，不改 DNS |
| 正式 | 指向真实地址 | 需要证书、端口、`node_ip` 一并切换 |

## 5. 排查

```powershell
# 信令是否可达
curl -vk https://rtc.aim.alsoapp.com
# UDP 是否可达（在客户端网络环境执行）
Test-NetConnection <host> -Port 7882 -InformationLevel Detailed
```

| 现象 | 判断 |
| --- | --- |
| 视频通话 3 秒后断 | Token 过期未续，或媒体端口被拦 |
| 只有一方有画面 | 该方向 UDP 被拦 |
| 局域网内正常、4G 异常 | `node_ip` 写的是内网地址 |