---
title: "监控与告警"
description: "AIM 的探针、Prometheus 指标入口与告警规则，以及上线前必须接的最小监控集"
status: PARTIAL
source:
  repository: aim-server
  path: "config/prometheus.yml、alertmanager.yml、instance-down-rules.yml、pkg/common/prommetrics"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 监控与告警

> 状态 PARTIAL：配置与埋点存在，具体面板与阈值需按生产实际调整。

## 1. 探针

| 端点 | 含义 | 用途 |
| --- | --- | --- |
| `GET /healthz` | 进程存活 | 容器 liveness |
| `GET /readyz` | 并行探测 PG、Redis、对象存储 | 容器 readiness / 负载均衡摘除 |

两者跳过 token 校验，可直接由探针调用。

## 2. 指标

- 服务端内置 Prometheus 埋点（`pkg/common/prommetrics`），HTTP 调用与 API 错误码已有计数（按 `FullPath` 维度，404 归到 `<404>`）。
- 配置在 `config/prometheus.yml`，告警规则在 `config/instance-down-rules.yml`、`config/alertmanager.yml`。

## 3. 最小监控集（建议先接这 8 项）

| 指标 | 阈值建议 | 说明 |
| --- | --- | --- |
| `/readyz` 成功率 | < 100% 持续 2 分钟告警 | 依赖故障 |
| API 5xx 比例 | > 1% | 服务端错误 |
| API P99 延迟 | > 1s | 慢查询或锁 |
| 网关在线连接数 | 突降 > 30% | 大面积掉线 |
| 网关握手失败率 | 持续升高 | 证书/Token 问题 |
| Kafka `toPG` lag | 持续 > 1 万 | 落库积压 |
| PG 连接使用率 | > 80% | 连接池不足 |
| Redis 延迟 / 大 key | P99 > 10ms | 缓存退化 |

## 4. 告警纪律

1. 每条告警必须有**可执行的处理动作**，没有处置方案的告警不要开。
2. 告警要能区分环境（`aim:prod:` 与 `aim:dev:` 不要混在一个看板）。
3. 探针告警与业务告警分开：探针失败先看依赖，不要直接重启。