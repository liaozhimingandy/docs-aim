---
title: "服务端工程结构"
description: "aim-server 仓库顶层目录与 internal/pkg 的职责划分，改功能时应该去哪找代码"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "仓库目录（实测）"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 工程结构

## 顶层目录（实测）

| 目录 | 内容 |
| --- | --- |
| `cmd/` | 7 个可执行入口（见 [概览](./overview.md)） |
| `internal/` | 私有实现：`api`、`msggateway`、`msgtransfer`、`rpc`、`push`、`officialpush`、`rtc`、`accountadmin`、`tools` |
| `pkg/` | 可复用公共包（officialaccount、notification、sticker*、authverify、storage 等） |
| `config/` | 配置样例与默认文件 |
| `deploy/`、`deployments/` | Compose / 部署脚本 / 环境模板 |
| `third_party/` | 与 SDK Core 共享的协议 DTO（`aim-protocol`）等 |
| `scripts/`、`tools/` | 构建、生成、运维脚本 |
| `test/` | 集成与端到端测试 |
| `docs/` | 服务端原始文档（同步到 `server/reference/`） |
| `version/` | 版本信息 |
| `_output/`、`artifacts/`、`build/`、`assets/` | 构建产物与静态资源 |

## `internal/` 细分

| 路径 | 说明 |
| --- | --- |
| `internal/api/` | 路由与 Handler；`router.go` 为唯一注册点（20 个分组、257 处方法注册） |
| `internal/msggateway/` | 长连接：握手、心跳、上下线、多端互踢 |
| `internal/msgtransfer/` | 消息投递：幂等、seq 分配、事件下发 |
| `internal/rpc/` | 领域服务：auth / user / relation / group / msg / conversation / third / qr / incrversion |
| `internal/push/`、`internal/officialpush/` | 推送实现 |
| `internal/rtc/` | LiveKit 集成与 Token 签发 |
| `internal/accountadmin/` | 账号管控（禁用、强制下线、Token 失效） |
| `internal/tools/` | 定时任务等内部工具 |

## 改功能时的定位表

| 要改的东西 | 去哪 |
| --- | --- |
| 新增/修改 REST 接口 | `internal/api/router.go` + 对应 Handler + `internal/rpc/` |
| 修改 WebSocket 行为 | `internal/msggateway/`（协议变更还要改 `third_party/aim-protocol`） |
| 消息落库字段 | `internal/msgtransfer/` + `pkg/common/storage` + 新迁移 |
| 表结构 | `pkg/common/storage/database/pg/migrations/`（当前 `0001`–`0036`） |
| Redis 键 | `pkg/common/storage/cache`，遵守 `aim:{env}:` 前缀 |
| 对象存储 | `pkg/common/storage/object` + `pkg/stickerstore` |
| 官方账号 | `pkg/officialaccount` + `internal/api` 对应分组 |
| 系统通知 | `pkg/accountnotify` + `pkg/notification` |
| RTC | `internal/rtc/` |
| 部署 | `deploy/`、`deployments/`，见 [Docker 与 Compose](/deployment/docker) |