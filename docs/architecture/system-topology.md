---
title: "部署拓扑"
description: "AIM 的进程、端口、域名与网络边界：谁在什么地方监听什么、什么流量经过哪里"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/architecture/system-topology.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 部署拓扑

本页只描述**当前实际部署形态**（Compose + Nginx + 自签 CA），配置细节见 [Docker 与 Compose](/deployment/docker) 与 [域名与端口](/deployment/domains)。

## 1. 入口与域名

| 域名 | 用途 | 协议 |
| --- | --- | --- |
| `api.aim.alsoapp.com` | REST API | HTTPS（Nginx 终止 TLS） |
| `ws.aim.alsoapp.com` | WebSocket 网关 | WSS |
| `file.aim.alsoapp.com` | 对象存储对外入口（媒体读写） | HTTPS |
| `rtc.aim.alsoapp.com` | RTC 信令 / Token | HTTPS（媒体另有 UDP 通道） |

> 测试阶段上述域名解析到内网地址属预期，正式发布后切换到真实地址。

```mermaid
flowchart TB
  subgraph Internet[客户端网络]
    C1[Android / iOS / Web]
  end

  subgraph Edge[Nginx 统一入口]
    N1[api.aim.alsoapp.com:443]
    N2[ws.aim.alsoapp.com:443]
    N3[file.aim.alsoapp.com:443]
    N4[rtc.aim.alsoapp.com:443]
  end

  subgraph Host[应用主机 / Compose 网络]
    S1[aim-server<br/>REST + 消息网关 :10001]
    S2[LiveKit Server]
    S3[RustFS]
    S4[(PostgreSQL)]
    S5[(Redis)]
    S6[(Kafka)]
  end

  C1 --> N1 --> S1
  C1 --> N2 --> S1
  C1 --> N3 --> S3
  C1 --> N4 --> S2
  S1 --> S4
  S1 --> S5
  S1 --> S6
  S1 --> S3
  S1 --> S2
  C1 -. WebRTC 媒体 UDP/TCP .-> S2
```

## 2. 端口约定

| 端口 | 归属 | 说明 |
| --- | --- | --- |
| 443 | Nginx | 所有外部 HTTPS / WSS 入口 |
| 10001 | `aim-server` WebSocket 网关 | **固定保留**，其他服务必须避让 |
| 7880 / 7881 | LiveKit | 信令 WS 与 TCP 回落；不向客户端暴露内部端口 |
| 7882/UDP | LiveKit | WebRTC 媒体 |
| 5432 | PostgreSQL | 仅内网 |
| 6379 | Redis | 仅内网 |
| 9092 | Kafka | 仅内网 |

## 3. 网络边界与硬约束

1. **单一入口**：客户端只认四个域名，不直连内部端口、不直连宿主机 IP。
2. **TLS 终止在 Nginx**：内部服务之间走 HTTP；证书为自签 CA，各端 App 内置根证书，不替换为公网受信证书。
3. **WebRTC 媒体不走 HTTP 反代**：Nginx 只处理信令；媒体必须依赖 UDP 与 `node_ip` 配置，见 [RTC 音视频架构](/architecture/rtc-architecture)。
4. **对象存储域名与桶解耦**：桶名固定绑定项目名 `aim`，域名由代理层消化，见 [ADR-0004](/adr/decisions/ADR-0004-rustfs-object-storage)。
5. **环境隔离**：`aim:{env}:` Redis 前缀 + 独立数据库实例，禁止 local / test / staging / production 混用。

## 4. 与 RTC 的关系（容易踩坑）

- LiveKit 的 HTTP 反代**不等于**完整媒体代理，只代理信令会出现“能接通但没声音/黑屏”。
- 集群部署时 `node_ip` 必须写客户端可达的地址，不能写容器内网 IP。
- 媒体地址由服务端签发 Token 时下发，客户端直连，必须保证防火墙放行对应 UDP 端口。

详见 [RTC 音视频架构](/architecture/rtc-architecture) 与 [网络与 RTC](/deployment/network)。