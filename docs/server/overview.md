---
title: "服务端概览"
description: "aim-server 的职责、可执行进程、路由分组与文档阅读路径"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "README.md / docs/ARCHITECTURE.md / internal/api/router.go / cmd/"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 服务端概览

`aim-server` 是一个 Go 单体仓库（module `aim/aim-server`），同一份代码编译出多个进程：对外提供 REST API 与 WebSocket 长连接，对内组合 PostgreSQL / Redis / Kafka / RustFS / LiveKit / 账户中心（OIDC）。

## 1. 可执行进程（`cmd/`）

| 进程 | 职责 |
| --- | --- |
| `aim-api` | REST API 服务，路由在 `internal/api/router.go` |
| `aim-msggateway` | WebSocket 网关，长连接、鉴权、在线状态、多端踢线（固定 **10001**） |
| `aim-msgtransfer` | 消息落库、会话序号分配、事件投递 |
| `aim-rpc` | 领域服务实现（`internal/rpc/*`），供 api / gateway / transfer 调用 |
| `aim-push` | 离线推送与官方账号推送 |
| `aim-crontask` | 定时任务：广播 drain、定时发布、过期清理 |
| `aim-cmdutils` | 运维命令行工具 |

## 2. 领域服务（`internal/rpc/`）

`auth`、`user`、`relation`（好友/黑名单）、`group`、`msg`、`conversation`、`third`（对象存储/RTC 等第三方）、`qr`（二维码邀请）、`incrversion`（增量版本号）。

## 3. 公共能力（`pkg/`）

`officialaccount`（官方账号：审核、限流、广播台账）、`accountnotify` + `notification`（系统通知）、`stickerlibrary` + `stickerstore`（表情包清单与对象存储）、`authverify`（Token 校验）、`apistruct` / `callbackstruct`（DTO）、`msgprocessor`（消息处理）、`localcache` / `rpccache` / `rpcli`（缓存与 RPC 客户端）、`common`（存储、配置、日志等基础库）。

## 4. 阅读顺序

1. [服务端架构](./architecture.md) —— 分层、请求与消息生命周期
2. [工程结构](./project-structure.md) —— 目录职责
3. [配置项](/deployment/environment) —— 环境变量与默认值
4. [消息链路](./messaging.md) —— 一条消息从发送到落库/推送
5. [缓存与 Redis](./cache.md) 与 [数据库](/database/schema) / [表字典](/database/data-dictionary)
6. [API 总览](/api/overview)、[WebSocket 协议](/api/websocket/protocol)

## 5. 原始文档（自动同步）

`docs/server/reference/` 是 `aim-server` 仓库 `README.md` 与 `docs/**` 的原样同步结果，包括 `ARCHITECTURE.md`、`API_REFERENCE.md`、`CONFIGURATION.md`、`DEPLOYMENT_GUIDE.md`、`OBJECT_STORAGE.md`、`MESSAGE_FLOW.md`、`OPERATIONS_GUIDE.md`、`SERVICE_CATALOG.md`、`TESTING.md`、`contrib/**` 等。

::: tip 阅读约定
先读本章的人工文档拿结论；需要原始命令、配置样例与细节时再进 `reference/`。
:::