---
title: "AIM_PERFORMANCE_AUDIT"
description: "修复前：每次打开视频 OkHttpClient.Builder()...build()，无超时 * 修复后：进程级单例 + connectTimeout(15s) / readTimeout(30s) / retryOnConnectionFailure * 证据：:featur"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_PERFORMANCE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 已修复

### PERF-01（P3，已修复）Android 视频播放客户端不复用

* 修复前：每次打开视频 `OkHttpClient.Builder()...build()`，无超时
* 修复后：进程级单例 + `connectTimeout(15s)` / `readTimeout(30s)` / `retryOnConnectionFailure`
* 证据：`:feature:chat:compileDebugKotlin --offline` 通过
* 预期收益：连续观看多个视频时不再新建线程池/连接池；弱网失败更快暴露

### PERF-02（P2，已修复）过期清除正文的工作量

* 修复前：每条到期消息一次 `update`，且残留 `offline_push` 等大字段（jsonb）
* 修复后：同一语句内把 `content/ex/attached_info/offline_push/at_user_id_list` 一起清空，减少后续读放大
* 说明：仍是「一条消息一次 update」，批量更新留待下一轮（需要评估锁范围）

## 2. 已识别但未处理

| 项 | 现状 | 建议 |
|---|---|---|
| 生命周期事件落库（SER-05） | 每个 read 事件生成一条 2103 消息行，消耗 seq | gateway 增加 push-only 通道 |
| 群聊回执增长 | 一条群消息 × 已读成员数 | 与消息清理同批删除，按 30 天窗口归档 |
| 过期扫描批量大小 | 固定 200 | 按 `expired/purge` 耗时自适应 |
| SDK 事件分发 | 未审计 | 需读 `core/` 全量实现 |

## 3. 未做

* 没有做任何**基准测试**（Server QPS、WS 广播扇出、SDK 序列化耗时、Android 首屏）。
* 没有做内存/CPU profile。
* 因此本文件只能给「结构性判断」，**不能给性能数字**。
