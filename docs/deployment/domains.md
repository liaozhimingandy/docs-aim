---
title: "域名、端口与 TLS"
description: "历史/备份材料：workspace/nginx-fullchain-20261224.pem、workspace/nginx-T-20261224.txt（证书链与校验信息，勿提交私钥）。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "deployment/PORTS_DOMAINS_TLS.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（域名/端口来自配置与约定）；Nginx 配置文件未入库 → 具体 server 块为 PARTIAL
> 适用范围：部署、网络排障、证书轮换
> 最后更新时间：2026-12-28

## 1. 域名表

| 域名 | 上游 | 协议 | 说明 |
| --- | --- | --- | --- |
| `aim.alsoapp.com` | Web 静态产物 | HTTPS | Web 客户端，`base_url=/chat/` |
| `api.aim.alsoapp.com` | aim-api `:10002` | HTTPS | REST |
| `ws.aim.alsoapp.com` | aim-msggateway `:10001` | WSS | 子协议 `aim.v1, aim.token.<JWT>` |
| `file.aim.alsoapp.com` | RustFS `:9000` | HTTPS | 对象存储（保留 Host 供 SigV4 校验） |
| `rtc.aim.alsoapp.com` | LiveKit `:7880` | HTTPS/WSS | 仅信令 |
| `account.alsoapp.com` | Logto | HTTPS | OIDC issuer `https://account.alsoapp.com/oidc` |

历史/备份材料：`workspace/nginx-fullchain-20261224.pem`、`workspace/nginx-T-20261224.txt`（证书链与校验信息，勿提交私钥）。

## 2. 端口表

| 服务 | 内部 | 宿主/外部 | 协议 | 暴露 |
| --- | --- | --- | --- | --- |
| aim-api | 10002 | 443（经 Nginx） | HTTPS | 公网 |
| aim-msggateway | **10001**（AIM 保留） | 443（经 Nginx） | WSS | 公网 |
| Prometheus(api) | 12002 | - | HTTP | 内网 |
| Grafana | 13000 | - | HTTP | 内网 |
| PostgreSQL | 5432 | 15432 | TCP | 仅本机 |
| Redis | 6379 | 16379 | TCP | 仅本机 |
| Kafka INTERNAL | 9092 | 不映射 | TCP | compose 网络 |
| Kafka EXTERNAL | 9094 | 19094 | TCP | 本机调试 |
| Kafka HOST | 9095 | 19095 | TCP | 局域网（需 `KAFKA_HOST_ADDRESS`） |
| RustFS S3 | 9000 | 10005（本地）/443（生产） | HTTPS | 生产只经 Nginx |
| RustFS Console | 9001 | 19001 | HTTP | 运维内网 |
| LiveKit 信令 | 7880 | 443（经 Nginx） | WSS | 公网 |
| LiveKit 媒体 | 7881 TCP + UDP 段 | 直连 | WebRTC | 公网（安全组） |
| TURN | 按部署 | 需放行 | UDP/TCP | 公网 |

**10001 是 AIM 的保留端口**，任何新增服务必须避让。

## 3. Nginx 职责边界

| 可以做 | 不可以做 |
| --- | --- |
| TLS 终止、HTTP/2、gzip | 代理 WebRTC 媒体（UDP） |
| 按域名/路径分流到内部 HTTP | 把 LiveKit 媒体当普通 HTTP 反代 |
| 为 file 域转发并保留 Host（SigV4 需要） | 用请求 Host 决定桶名（禁止 `RUSTFS_SERVER_DOMAINS`） |
| 限制 body 大小、超时、限速 | 暴露 PG/Redis/Console 到公网 |

## 4. TLS 方案

```mermaid
graph LR
  CA["自签根 CA（App 内置）"] --> S1["api 证书"]
  CA --> S2["ws 证书"]
  CA --> S3["file 证书"]
  CA --> S4["rtc 证书"]
  S1 --> NX["Nginx"]
```

| 客户端 | 信任方式 |
| --- | --- |
| Android | 内置 `ca` 根证书（Network Security Config / 自定义 TrustManager），不得关闭校验 |
| iOS | 内置 CA + ATS 例外 |
| Go SDK | 系统 CA + 私有 CA 池 |
| Web | **无法靠网页内嵌 root.crt 建立系统信任** → 需系统/浏览器导入 CA，或用受信证书 |

## 5. 证书轮换流程

1. 生成新证书（同 CA 或新 CA）。
2. Nginx 热加载：`nginx -t && nginx -s reload`。
3. 若更换 CA：必须发新客户端版本内置新 CA，**并与旧 CA 并行一段时间**。
4. 客户端灰度验证（Android/iOS 各 1 台）后再全量。
5. 记录有效期与轮换日期到运维台账。

## 6. 证书过期检查

```bash
# Linux/macOS
echo | openssl s_client -servername api.aim.alsoapp.com -connect api.aim.alsoapp.com:443 2>/dev/null \
  | openssl x509 -noout -dates
```

```powershell
# Windows PowerShell（openssl 可选）
$req=[Net.HttpWebRequest]::Create("https://api.aim.alsoapp.com")
$req.GetResponse().Dispose()
$req.ServicePoint.Certificate.GetExpirationDateString()
```

建议：到期前 30 天告警（见 [OPS](../operations/index)）。

## 7. REST 路径风格（不要动）

- 无尾斜杠，保持 gin 默认 `RedirectTrailingSlash`。
- catch-all 路由（`/object/*name`、`/sticker/file/*path`）带尾斜杠会 500。
- 该决策已评估过 Django 风格改造并明确放弃（全端契约成本高、GET 301 会被浏览器永久缓存）。

## 8. 测试阶段说明

测试阶段域名解析到局域网地址属**预期行为**，外网不可达不是故障；不要为此改 DNS 或新建公网入口。正式发布时才切换到真实公网地址，并同步处理 LiveKit `node_ip`、媒体 IP:端口、TURN/SSL preread 分流与安全组。

## 9. 相关文档

[DEPLOYMENT_OVERVIEW.md](./overview) · [COMPOSE_AND_INFRA.md](./docker) · [../architecture/adr/ADR-0005-nginx-entry-and-ports.md](../adr/decisions/ADR-0005-nginx-entry-and-ports)