---
title: "域名、端口与 TLS"
description: "四个正式业务域名、端口边界、Nginx 职责与自签 CA 信任方案"
status: PARTIAL
source:
  repository: aim-docs-legacy
  path: "deployment/PORTS_DOMAINS_TLS.md"
  commit: UNKNOWN
lastVerified: 2026-12-29
---

# 域名、端口与 TLS

> 正式业务域名固定为下表四个 AIM 域名，不得替换。Nginx 实际配置文件未入库，server/stream 细节为 **PARTIAL**；运行容器配置于 2026-12-29 只读核对。

## 1. 域名表

| 域名 | 上游 | 协议 | 说明 |
| --- | --- | --- | --- |
| `api.aim.alsoapp.com` | aim-api `:10002` | HTTPS | REST |
| `ws.aim.alsoapp.com` | aim-msggateway `:10001` | WSS | 子协议 `aim.v1, aim.token.<JWT>` |
| `file.aim.alsoapp.com` | RustFS `:9000` | HTTPS | 对象存储，代理保留 Host 供 SigV4 |
| `rtc.aim.alsoapp.com` | LiveKit `:7880` | HTTPS/WSS | 仅信令；媒体另走 UDP/TCP，见下 |
| `account.alsoapp.com` | Logto | HTTPS | 外部 OIDC issuer `https://account.alsoapp.com/oidc` |
| `aim.alsoapp.com` | Web 静态产物 | HTTPS | Web 客户端（`base_url=/chat/`） |

## 2. 端口表

| 服务 | 内部 | 宿主/外部 | 协议 | 暴露 |
| --- | --- | --- | --- | --- |
| aim-api | 10002 | 经 Nginx 443 | HTTPS | 公网入口 |
| aim-msggateway | **10001**（AIM 保留） | 经 Nginx 443 | WSS | 公网入口 |
| RustFS S3 | 9000 | 经 Nginx 443（本地 10005） | HTTPS | 生产只经 Nginx |
| RustFS Console | 9001 | 19001 | HTTP | 运维内网 |
| LiveKit 信令 | 7880 | 443（经 Nginx） | WSS | 公网入口 |
| LiveKit TCP 回落 | 7881 | 7881（Nginx Stream 转发） | TCP | 需按网络策略放行 |
| LiveKit 媒体 | 7882 | 7882（宿主机直接发布） | UDP | 需按网络策略放行 |
| TURN | — | — | — | 运行配置未发现 TURN 配置；TURN 未验证 |
| PostgreSQL | 5432 | 15432 | TCP | 仅本机/受控访问 |
| Redis | 6379 | 16379 | TCP | 仅本机/受控访问 |
| Kafka | 9092/9094/9095 | 19094/19095 | TCP | 仅调试/受控 |
| Prometheus(api) / Grafana | 12002 / 13000 | 不映射/内网 | HTTP | 内网 |

**10001 是 AIM 的保留端口**，任何新增服务必须避让。

## 3. Nginx 职责边界

| 可以做 | 不可以做 |
| --- | --- |
| TLS 终止、HTTP/2、gzip | 普通 HTTP 反代 WebRTC UDP 媒体 |
| 按域名分流到内部 HTTP | 把信令代理当作完整媒体网络验证 |
| `file` 域保留 Host（SigV4 需要） | 用请求 Host 决定桶名 |
| Stream 转发 TCP 7881 等 | 暴露 PG/Redis/Console 到公网 |

## 4. RTC 媒体网络现状（重要）

- 信令：`wss://rtc.aim.alsoapp.com` 经 Nginx 反代到 LiveKit 7880。
- 媒体：UDP 7882 由宿主机直接发布到 LiveKit；Nginx Stream 配置包含 TCP 7881。信令代理 **不等于** 媒体已验证。
- LiveKit 配置存在私网 `node_ip`、`use_external_ip: false`，且未发现 TURN 配置；真实 IP 隐藏、TURN 回退和跨网络媒体连通均标为 **NOT_VERIFIED**。详见 [RTC 架构](../architecture/rtc-architecture) 与 [网络与 RTC](./network)。

## 5. TLS 方案

| 客户端 | 信任方式 |
| --- | --- |
| Android | 内置自签根 CA（Network Security Config/自定义 TrustManager），不得关闭校验 |
| iOS | 内置 CA + ATS 配置 |
| Go SDK | 系统 CA + 私有 CA 池 |
| Web | 无法靠网页内嵌 root.crt 建立系统信任；需系统/浏览器导入 CA，或使用受信证书 |

证书轮换：先更新 Nginx 证书并 `nginx -t && nginx -s reload`；若更换 CA，需新客户端内置新 CA 并与旧 CA 并行过渡。

## 6. 测试阶段说明

测试阶段域名解析到局域网地址属预期，外网不可达不是故障；不要擅自改 DNS 或新建公网入口。正式发布时再统一切换 DNS、证书、`node_ip`、媒体端口与安全组。

## 7. REST 路径风格（不要动）

- 无尾斜杠，保持 gin 默认 `RedirectTrailingSlash`。
- catch-all 路由（`/object/*name`、`/sticker/file/*path`）带尾斜杠会异常。
- Django 风格改造已评估并明确放弃。

## 8. 相关文档

[网络与 RTC](./network) · [部署概览](./overview) · [RTC 架构](../architecture/rtc-architecture) · [ADR-0005](../adr/decisions/ADR-0005-nginx-entry-and-ports)
