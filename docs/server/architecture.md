---
title: "服务端架构"
description: "aim-server 的分层、一次请求的生命周期、与消息网关/存储/RTC 的交互边界"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "docs/ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 服务端架构

## 1. 分层

```mermaid
flowchart TB
  subgraph Edge[接入层]
    R[REST Router<br/>internal/api/router.go]
    GW[WebSocket 网关<br/>internal/msggateway]
  end
  subgraph Domain[领域层]
    AUTH[auth]
    USER[user / friend]
    GRP[group]
    MSG[msg / conversation]
    THIRD[third / qr / push]
    OA[officialaccount]
  end
  subgraph Infra[基础设施]
    PG[(PostgreSQL)]
    RD[(Redis)]
    KF[(Kafka)]
    S3[(RustFS)]
    LK[LiveKit]
    OIDC[账户中心 / OIDC]
  end

  R --> Domain
  GW --> Domain
  Domain --> PG
  Domain --> RD
  MSG --> KF
  THIRD --> S3
  OA --> S3
  AUTH --> OIDC
  Domain --> LK
```

分层约束：

- 接入层只做**鉴权、参数校验、DTO 转换**，不写业务规则。
- 领域层通过 `internal/rpc/*` 暴露能力，跨领域调用必须走接口，不直接读别人的表。
- 基础设施只在领域层使用；Handler 不直接操作 Redis / Kafka。

## 2. 一次 REST 请求

```mermaid
sequenceDiagram
  participant C as 客户端
  participant N as Nginx
  participant API as api/router
  participant MW as 鉴权中间件
  participant SVC as 领域服务
  participant DB as PostgreSQL
  C->>N: HTTPS 请求（携带 AIM Token）
  N->>API: 反代到内部 HTTP
  API->>MW: 解析 Token / DeviceID
  MW-->>API: user_id + 设备上下文
  API->>SVC: 调用领域方法
  SVC->>DB: 事务读写
  SVC-->>API: 结果
  API-->>C: JSON（seq 等大整数以字符串返回）
```

关键点：

1. `account_id` 只能由服务端用账户中心凭证换取，**禁止信任客户端传入**。
2. 大整数（`seq`、`conversation_seq`）在数据库是 `BIGINT`，在 API / JSON / WebSocket 中一律字符串。
3. 失败要返回稳定错误码，见 [错误码](/api/errors)。

## 3. 一次消息发送

```mermaid
sequenceDiagram
  participant C as 发送方
  participant GW as msggateway
  participant MT as msgtransfer
  participant DB as PostgreSQL
  participant KF as Kafka
  participant P as 推送
  C->>GW: WS 发送消息（client_msg_id）
  GW->>MT: 校验 + 转发
  MT->>DB: 落库、分配 seq（幂等：client_msg_id）
  MT->>KF: 投递事件
  MT->>P: 离线/未在线时触发推送
  GW-->>C: ACK（serverMsgID + seq）
  KF-->>GW: 在线端下发
```

细节见 [消息链路](./messaging.md) 与 [消息与实时通道架构](/architecture/message-architecture)。

## 4. 与外部系统的边界

| 外部系统 | 服务端职责 | 不做的事 |
| --- | --- | --- |
| 账户中心 / OIDC | 校验凭证、映射 `account_id` → `user_id`、签发 AIM Token | 不保存第三方密码 |
| LiveKit | 签发 Room Token、管理房间生命周期 | 不代理媒体流 |
| RustFS | 生成对象键、签发上传/下载地址、管理分组保留期 | 不在本地磁盘存媒体 |
| Kafka | 消息事件投递 | 不作为唯一存储 |
| 推送通道 | 组装通知内容、离线补发 | 不保证送达 |

## 5. 原始文档

`docs/server/reference/ARCHITECTURE.md`、`contrib/**`（代码规范、日志、发布、测试等）为同步原文。