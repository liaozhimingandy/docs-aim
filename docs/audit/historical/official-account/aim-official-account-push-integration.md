---
title: "AIM 官方账号 Push 接入报告（PUSH_INTEGRATION）"
description: "状态：**代码接入完成 + 台账/收敛链路已用真实 PostgreSQL 验证；真机推送到达 = BLOCKED（本机 aim-push.yml 为 enable: none）** - 设计前提：Push 只是提醒，不是内容正文的唯一存储；广播内容始终以 im_official_"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_PUSH_INTEGRATION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：**代码接入完成 + 台账/收敛链路已用真实 PostgreSQL 验证；真机推送到达 = BLOCKED（本机 `aim-push.yml` 为 `enable: none`）**
- 设计前提：Push 只是提醒，不是内容正文的唯一存储；广播内容始终以 `im_official_account_post` 为源。

---

## 1. 复用的既有基础设施（没有新建推送通道）

| 能力 | 复用对象 | 说明 |
| --- | --- | --- |
| 推送通道 | `internal/push/offlinepush.OfflinePusher`（getui / fcm / jpush / dummy） | 与普通 IM 消息共用同一套实现 |
| 厂商 token 缓存 | `cacheredis.NewThirdCache(rdb)` | 与 IM 推送共用 Redis 缓存 |
| 配置 | `config/aim-push.yml`（`config.Push`） | 不新增配置文件 |
| 凭据路径 | `cfg.FcmConfigPath`（cmd 层注入 `ConfigPath()`） | API 与 cron 两侧一致 |
| 调度 | `internal/tools/cron_task.go`（robfig/cron） | 与既有 `expireUserBans` 等同进程 |

新增的只有一层**适配器**：`internal/officialpush/officialpush.go`，把 `OfflinePusher.Push(ctx, userIDs, title, content, *options.Opts)` 适配成 `oa.Notifier.NotifyUsers(ctx, userIDs, title, content)`。

---

## 2. 投递模型：台账 + 收敛（不是「发一次就算」）

### 2.1 数据流

```
运营点「开始广播」
  └─ /official/broadcast/start
       ├─ requirePermission(broadcast.send) + 限流(broadcast_send)
       ├─ 终态幂等回读（DONE/CANCELED 直接返回）
       ├─ 事务：broadcast.status = RUNNING
       ├─ StartBroadcastDeliveries → 按关注关系 × 通知偏好 生成 PENDING 台账
       │     insert ... on conflict (broadcast_id,user_id) do nothing   ← 幂等基座
       ├─ 更新 total_targets
       └─ 立即 DrainBroadcast 一次（失败只 warn，交 cron 兜底）
cron 每分钟 DrainPendingBroadcasts(limit=20)
       └─ 逐条 drain → 推送 → 回写 DELIVERED / FAILED / SKIPPED
```

### 2.2 关键规则（都已落在代码里）

| 规则 | 实现位置 | 行为 |
| --- | --- | --- |
| 每个目标用户只投一次 | `on conflict (broadcast_id,user_id) do nothing` | 重试/重复 start 不产生第二条台账 |
| 并发安全领取 | `with c as (... for update skip locked) update ... attempts+1` | 多实例/多 cron 不重复领取 |
| 失败有限重试 | `attempts >= MaxAttempts(默认3)` → `FAILED` | 不无限重试 |
| 账号停用 / 内容下架即停 | `DrainBroadcast` 前置检查：账号非 ACTIVE 或内容非 PUBLISHED → 剩余 PENDING 全置 SKIPPED，广播置 CANCELED | 「禁用账号后阻止待执行广播」 |
| 显式取消 | `CancelBroadcast` + `CancelAccountDeliveries` | 剩余 PENDING → SKIPPED(reason) |
| 通知预算 | `filterByNotifyBudget`（`notify` scope，默认 20/h/用户） | 同一用户高频率广播会被丢弃并记 SKIPPED，不打扰 |
| 取消关注后不再收普通运营广播 | 受众由 `im_official_account_follower` 现算（不写死名单） | E2E D/7 已验证 total_targets 由 2 → 1 |
| 不因 Token 刷新/WS 重连推送 | 推送只由「广播台账」触发，与登录/长连接事件无耦合 | — |
| 不把敏感信息放进文案 | `pushPreview` 只取 title/summary/body 前若干字，`truncate` 截断 | 不含用户 ID、手机号等 |

### 2.3 一条必须点明的修正：dummy 不得算送达

`aim-push.yml` 里 `enable: none` 时，`NewOfflinePusher` 返回 `dummy.Dummy`，其 `Push` **返回 nil**（只打一条 warn）。如果直接把 dummy 包成 Notifier，cron 会把全部投递标成 `DELIVERED`——「报告显示成功、用户一条没收到」。

已修（`internal/officialpush/officialpush.go`）：

```go
if _, isDummy := pusher.(*dummy.Dummy); isDummy {
    return nil // 投递保持 PENDING，绝不谎报 DELIVERED
}
```

单测：`TestNewRejectsDummyPusher`、`TestNotifyUsersFanout`（PASS）。

---

## 3. 通知分类（营销 vs 安全）

| 类别 | 来源 | 是否受「普通官方动态通知」开关影响 |
| --- | --- | --- |
| 官方运营广播（marketing / post / announcement） | 本报告链路 | 受 `im_official_account_follower.notify_policy` 控制 |
| AIM Team 安全事件通知 | 既有系统通知链路（`internal/rpc/msg`），**不经**本 Notifier | 不受影响 |

结论：两条链路物理分离，安全通知不会被营销开关屏蔽。

---

## 4. 实测证据

### 4.1 收敛链路（真实 PostgreSQL + 假 Notifier）

`TestOfficialBroadcastDrain`（`internal/api/official_p2_it_test.go`）：

- 造 2 条 PENDING 台账 → `oa.DrainBroadcast` → `delivered=2, pending=0`，广播置 `DONE`
- Notifier 调用 1 次、目标用户 2 个（一次批量推送，不逐用户调）
- 再 drain 一次 → Notifier 调用次数仍为 1（**无重复通知**），状态仍 `DONE`（**幂等**）

```
=== RUN   TestOfficialBroadcastDrain
--- PASS: TestOfficialBroadcastDrain (0.29s)
```

### 4.2 停用即掐投递

`TestOfficialSchedulerAndExpiry`：seed 1 条 PENDING → `oa.CancelAccountDeliveries(...,"account_disable")` → `skipped=1`，投递状态 `SKIPPED`。

### 4.3 无推送配置时的真实行为（本机）

- `aim-push.yml` → `enable: none`
- API 启动日志：`official account api: redis unavailable` 或 `offline push unavailable`（视 Redis 是否就绪）
- 结果：`notifier = nil` → `/broadcast/start` 返回 `push_enabled=false`，台账停在 `PENDING`
- 集成测试对这一点做了硬断言（`started["push_enabled"] == false`、`deliveryStatus == PENDING`），**防止把「没推」写成「已推」**

---

## 5. 未完成 / 阻塞

| 项 | 状态 | 原因与后续 |
| --- | --- | --- |
| 真机收到通知 | **BLOCKED** | 需要 ①`aim-push.yml` 配 `enable: getui/fcm/jpush` + 厂商凭据 ②至少一台设备上报 token ③`PENDING→DELIVERED` 的实际观察。本机无凭据、无真机登录态 |
| cron 实际跑起来并推动一次真实广播 | 部分 | 代码 + 注册单测已过；需要完整服务编排（api + cron + redis + postgres）起来才能观察日志。本机未启动整套生产编排（按规则不动生产） |
| 通知偏好细分到「仅重要通知」 | 未做 | 当前策略维度为 `marketing / post / announcement`；若需「安全类单独开关」需产品定义，未擅自扩展 |
| 静默时段（免打扰） | 未做 | 规格未要求，属 P3 范畴 |

## 6. 结论

Push **接入已完成**（复用既有通道、台账幂等、失败重试、停用即停、预算限流、dummy 防伪报），但**「真机收到推送」这个验收条件本机不具备**，因此该子项判定 `BLOCKED`，不写成通过。