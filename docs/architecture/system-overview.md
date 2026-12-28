---
title: "AIM 系统总体架构"
description: "subgraph Edge[\"统一入口 Nginx（TLS 终止）\"] N1[\"api.aim.alsoapp.com\"] N2[\"ws.aim.alsoapp.com\"] N3[\"file.aim.alsoapp.com\"] N4[\"rtc.aim.alsoapp.com\"] "
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/SYSTEM_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（组件、端口、域名来自 `config/*.yml`、`docker-compose.yml`、`router.go`、`msggateway`）
> 适用范围：所有工程师；本文回答"系统由什么组成、彼此怎么连、数据往哪走"
> 最后更新时间：2026-12-28

## 1. 总体架构图

```mermaid
graph TB
  subgraph Client["客户端"]
    A["Android<br/>Compose + AAR"]
    I["iOS<br/>SwiftUI + XCFramework"]
    W["Web<br/>React + WASM 内核"]
  end
  SDK["AIM SDK Core<br/>Go + gomobile<br/>REST / WS / SQLite"]
  A --> SDK
  I --> SDK
  W -. "WASM 内核 / HTTP+WS" .-> GW

  subgraph Edge["统一入口 Nginx（TLS 终止）"]
    N1["api.aim.alsoapp.com"]
    N2["ws.aim.alsoapp.com"]
    N3["file.aim.alsoapp.com"]
    N4["rtc.aim.alsoapp.com"]
  end
  SDK --> N1
  SDK --> N2
  SDK --> N3
  W --> N1

  subgraph Server["AIM Server（单镜像多进程）"]
    API["aim-api :10002"]
    GW["aim-msggateway :10001（固定保留）"]
    RPC["aim-rpc-* 内部 RPC"]
    CRON["aim-crontask"]
    PUSH["aim-push"]
    MT["aim-msgtransfer"]
  end
  N1 --> API
  N2 --> GW
  API --> RPC
  GW --> RPC
  CRON --> RPC

  subgraph Data["数据层"]
    PG[("PostgreSQL 19<br/>:5432 / 宿主 15432")]
    RD[("Redis<br/>:6379 / 宿主 16379")]
    KF[("Kafka")]
    RF[("RustFS S3<br/>:9000 / 宿主 10005")]
  end
  RPC --> PG
  RPC --> RD
  MT --> KF
  API --> RF
  N3 --> RF

  LK["LiveKit<br/>信令 7880 / 媒体 7881+UDP"]
  N4 --> LK
  API -- "签发 Token / RoomService" --> LK

  LOGTO["Logto 账户中心<br/>account.alsoapp.com/oidc"]
  API <--> LOGTO
  A -. "OIDC 登录" .-> LOGTO
  I -. "OIDC 登录" .-> LOGTO

  PR["APNs / FCM"]
  PUSH --> PR
```

## 2. 服务依赖图（启动顺序）

```mermaid
graph LR
  PG["PostgreSQL"] --> API
  RD["Redis"] --> API
  KF["Kafka"] --> MT["msgtransfer"]
  RF["RustFS"] --> API
  LOGTO["Logto"] --> API
  API --> GW
  API --> RPC["rpc-auth/user/friend/group/msg/conversation/third/qr"]
  LK["LiveKit"] -. "可选，启用通话时必需" .-> API
```

要点：

- `aim-api` 启动时**强依赖** PostgreSQL（`migrateOnStart: true` 自动迁移）与 Redis；`RTC_LIVEKITAPISECRET` 缺失且 `rtc.enable=true` 时**启动直接失败**（设计如此，不退回默认值）。
- 对象存储 `secretAccessKey` 缺失时启动失败（`AIMENV_OBJECT_STORAGE_SECRETACCESSKEY`）。
- Kafka 只被 `aim-msgtransfer` 消费链路使用；离线推送经 `aim-push` 出网。

## 3. 网络访问拓扑

```mermaid
graph TB
  Internet["公网客户端"] -->|HTTPS 443| NX["Nginx"]
  Internet -->|WSS 443| NX
  Mobile["移动端（测试阶段局域网）"] -->|HTTPS/WSS 内网 IP| NX
  NX -->|"http 10002"| API["aim-api"]
  NX -->|"ws 10001"| GW["aim-msggateway"]
  NX -->|"http RustFS 9000"| RF["RustFS"]
  NX -->|"stream / 7880"| LK["LiveKit 信令"]
  LK -->|"media UDP 7881 / TURN"| Media["媒体直连（客户端 ↔ LiveKit）"]
```

**必须区分**：Nginx 只能代理 LiveKit 的 HTTP/WS **信令**；媒体走 LiveKit 自己的 UDP/TCP（7881、TURN），不能把普通 HTTP 反向代理当作完整 WebRTC 媒体代理。RTC 场景下不得向客户端下发宿主机真实 IP。

## 4. 端口表（真实配置）

| 服务 | 内部端口 | 对外入口 | 协议 | 暴露范围 |
| --- | --- | --- | --- | --- |
| aim-api | 10002 | `api.aim.alsoapp.com` | HTTPS | 公网/内网 |
| aim-msggateway | 10001（**AIM 固定保留**） | `ws.aim.alsoapp.com` | WSS | 公网/内网 |
| Prometheus（api） | 12002 | 仅内网 | HTTP | 内网 |
| Grafana | 13000 | 仅内网 | HTTP | 内网 |
| RustFS S3 API | 9000 | `file.aim.alsoapp.com` | HTTPS | 对外只经 Nginx |
| RustFS Console | 9001（宿主 19001） | 不对外 | HTTP | 运维内网 |
| PostgreSQL | 5432（宿主 15432） | 不对外 | TCP | 仅本机/内网 |
| Redis | 6379（宿主 16379） | 不对外 | TCP | 仅本机/内网 |
| Kafka | 9092 | 不对外 | TCP | 内网 |
| LiveKit 信令 | 7880 | `rtc.aim.alsoapp.com` | HTTPS/WSS | 公网 |
| LiveKit 媒体 | 7881 TCP + UDP 段 | 直连 | WebRTC | 公网（需安全组） |

## 5. 域名规划

| 域名 | 用途 |
| --- | --- |
| `aim.alsoapp.com` | Web 客户端入口 |
| `api.aim.alsoapp.com` | REST API |
| `ws.aim.alsoapp.com` | WebSocket |
| `file.aim.alsoapp.com` | 对象存储 / 文件域 |
| `rtc.aim.alsoapp.com` | LiveKit 信令 |
| `account.alsoapp.com` | Logto 账户中心（issuer 带 `/oidc`） |

域名细节、TLS 与信任链见 [deployment/PORTS_DOMAINS_TLS.md](../deployment/domains)。测试阶段域名解析到局域网地址属预期行为，不要因此改 DNS 或新建公网入口。

## 6. 存储职责划分

| 数据 | 存放 | 生命周期 |
| --- | --- | --- |
| 用户/群/会话/消息/官方账号 | PostgreSQL（66 张表，见 [database](../database/schema)） | 长期 |
| 在线状态、限流计数、Token 黑名单 | Redis（Key 前缀 `aim:{env}:`） | TTL 驱动 |
| 聊天图片/视频/语音/文件 | RustFS，bucket `aim` | 默认 15 天 |
| 表情包素材 | RustFS | 永久 |
| 头像 | RustFS，独立分组 | 永久（清理任务排除） |
| SDK 日志 | RustFS | 28 天 |
| 客户端本地数据 | SQLite（SDK 内） | 客户端控制 |

## 7. 已知架构约束与风险

| 编号 | 约束/风险 | 状态 |
| --- | --- | --- |
| AR-1 | 10001 与 LiveKit/其他服务端口冲突风险，必须避让 | IMPLEMENTED（约定） |
| AR-2 | `u_aim_team` 同时是系统账号与官方账号主体，双身份耦合 | PARTIAL（P3 拆分建议） |
| AR-3 | Web 端无法靠网页内嵌 root.crt 建立系统信任 | 已知限制 |
| AR-4 | 测试阶段域名指向内网 IP，外网不可达属预期 | 已知行为 |