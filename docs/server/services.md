---
title: "服务目录"
description: "aim-server 的 7 个进程、端口占用、依赖关系与启动顺序"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "cmd/*、config/*.yml"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 服务目录

## 1. 进程与端口

| 进程 | 对外端口 | 依赖 | 说明 |
| --- | --- | --- | --- |
| `aim-api` | 可变（`AIM_API_PORT`），经 Nginx 暴露为 `api.aim.alsoapp.com` | PostgreSQL、Redis、Kafka、各 rpc、Logto | REST 入口 |
| `aim-msggateway` | **10001（固定）**，经 Nginx 暴露为 `ws.aim.alsoapp.com` | 各 rpc、Redis | 长连接 |
| `aim-msgtransfer` | 无对外端口 | Kafka、PostgreSQL、Redis、gateway | 消息落库与下发 |
| `aim-rpc` | 内部端口（各 `aim-rpc-*.yml` 一份配置） | PostgreSQL、Redis、Kafka、RustFS、LiveKit | 13 份 rpc 配置：auth / conversation / friend / group / msg / qr / third / user / relation / incrversion 等 |
| `aim-push` | 无对外端口 | Kafka、个推 / JPush / FCM | 离线推送 |
| `aim-crontask` | 无对外端口 | PostgreSQL、Redis、RustFS | 清理、广播 drain、定时发布 |
| `aim-cmdutils` | 命令行 | 同 `aim-api` | 运维工具（迁移、检查） |

## 2. 外部依赖

| 依赖 | 用途 | 缺失后果 |
| --- | --- | --- |
| PostgreSQL | 唯一真相存储 | 服务不可用 |
| Redis | 在线态、Seq 分配缓存、Token 状态、未读 | 消息发送被拒（Seq 无法安全分配） |
| Kafka | 异步落库与推送管道 | 消息可发但延迟落库/不推送 |
| RustFS（S3） | 媒体与表情对象 | 媒体上传下载失败，纯文本仍可用 |
| LiveKit | RTC | 语音视频不可用，聊天不受影响 |
| Logto | 登录 | 无法新登录，已有 Token 在有效期内仍可用 |

## 3. 启动顺序建议

```mermaid
flowchart LR
  PG[(PostgreSQL)] --> API
  RD[(Redis)] --> API
  KF[(Kafka)] --> API
  API --> GW[msggateway]
  API --> MT[msgtransfer]
  API --> RPC[rpc]
  RPC --> PUSH[push]
  API --> CRON[crontask]
```

1. PostgreSQL / Redis / Kafka / RustFS / LiveKit 先就绪；
2. `aim-rpc`（各域）起来，`aim-api` 才能完成依赖注入；
3. `aim-msggateway`、`aim-msgtransfer`、`aim-push`、`aim-crontask` 最后起，其中 `crontask` 只应有一个实例执行清理类任务。

## 4. 探针

| 端点 | 校验内容 |
| --- | --- |
| `GET /healthz` | 进程存活 |
| `GET /readyz` | 并行探测 PostgreSQL、Redis、对象存储 |

两者都跳过 token 与 operationID 校验，供容器探针 / K8s / 外部监控直调。

## 5. 相关文档

- 端口与域名：[域名与端口](/deployment/domains)
- Compose 编排：[Docker 与 Compose](/deployment/docker)
- 原始文档：`server/reference/SERVICE_CATALOG.md`