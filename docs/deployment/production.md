---
title: "生产环境"
description: "AIM 正式上线的切换清单：域名、证书、端口、资源、备份与回滚的前置条件"
status: PARTIAL
source:
  repository: aim-server
  path: "deploy/、deployments/（Compose / Helm）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 生产环境

> 状态 PARTIAL：清单项来自当前部署配置与已知切换点，具体服务器地址与凭据不在文档中记录，需按实际环境核对后勾选。

## 1. 上线切换清单

| 类别 | 项 | 完成判据 |
| --- | --- | --- |
| 域名 | api / ws / file / rtc 四个域名解析到正式地址 | `Resolve-DnsName` 与 `curl` 均通 |
| 证书 | 自签 CA 签发的新证书部署到 Nginx，客户端新版内置根证书 | App 能握手成功，无 `unknown authority` |
| 端口 | 443、7880、7881、7882/UDP 全部放行 | 外部网络实测可连通 |
| RTC | `node_ip` 改为客户端可达地址 | 4G 下可通话 |
| 数据库 | 生产库独立、迁移已执行、备份任务已就绪 | `\dt` 表齐全，备份文件可恢复 |
| Redis | `AIM_ENV=prod`，前缀为 `aim:prod:`，独立实例 | 抽查键前缀 |
| 密钥 | `SHARE_SECRET`、DB/Redis/LiveKit 密钥全部改为生产值 | 无默认值残留 |
| 日志 | 级别与落盘/采集就绪，不含敏感字段 | 抽查日志 |
| 监控 | `/healthz`、`/readyz` 接入探针与告警 | 掉线能告警 |

## 2. 绝不能做的事

1. 不要在测试库上跑生产迁移，也不要用生产库做“临时验证”。
2. 不要为了省事把 `AIM_ENV` 留空（会落到 `aim:dev:` 前缀）。
3. 不要直接改历史迁移来“修复”生产结构。
4. 不要在没有备份的情况下执行破坏性迁移。

## 3. 发布与回滚

- 发布流程见 [发布流程](/release/release-process)。
- 回滚见 [升级与回滚](./upgrade)：镜像可回退，**数据库迁移不可回滚**，破坏性变更必须用「新列 + 双写 + 切读 + 删旧列」分步走。

## 4. 容量参考

| 资源 | 观察指标 |
| --- | --- |
| `aim-api` | 请求延迟、错误率、goroutine 数 |
| `aim-msggateway` | 在线连接数、握手失败率、内存 |
| PostgreSQL | 连接数、慢查询、锁等待 |
| Redis | 命中率、大 key、延迟 |
| Kafka | lag、DLQ 量 |
| RustFS | 磁盘、PUT/GET 延迟 |
| LiveKit | 并发房间、丢包率 |