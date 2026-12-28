---
title: "AIM 团队系统账号 — 服务端实现（SERVER IMPLEMENTATION）"
description: "仓库：D:\\temp\\im\\workspace\\aim-server，分支 feat/ephemeral-messages，**改动全部留在本地工作区，未提交、未推送、未部署**。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_SERVER_IMPLEMENTATION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\workspace\aim-server`，分支 `feat/ephemeral-messages`，**改动全部留在本地工作区，未提交、未推送、未部署**。

---

## 1. 新增/修改文件清单

| 文件 | 说明 |
| --- | --- |
| `pkg/accountnotify/event.go` | 事件模型、事件类型/来源/风险枚举、`Event.Valid()`、`Event.Risk()`、事件 ID 构造函数 |
| `pkg/accountnotify/plan.go` | `ShouldNotify` 显式白名单、`BuildPlan` 中文文案、`deviceLine` 设备行渲染、`Action` 枚举 |
| `pkg/accountnotify/service.go` | `Handle`（校验→策略→幂等认领→渲染→投递→记账）、`Retry`/`RunRetryLoop`、`EventMetadata` 生成 `Ex` |
| `pkg/accountnotify/service_test.go` | 幂等/并发/失败重试/文案不含 IP/JSON 结构/非法事件等单测 |
| `pkg/common/storage/database/pg/account_event.go` | 台账 Store：`Claim`（failed 可重认领）、`MarkSent/Failed/Skipped`、`Retryable` |
| `pkg/common/storage/database/pg/account_event_pg_test.go` | 真实 PostgreSQL 集成测试（幂等、重试、种子账号） |
| `pkg/common/storage/database/pg/migrations/0031_aim_team_notifications.sql` | 种入 `u_aim_team` + 建 `im_account_event` |
| `internal/api/account_notify.go` | `aimTeamSender`（建会话 + SendMsg）、消息选项、脱敏离线 Push、装配与后台重试 |
| `internal/rpc/msg/verify.go` | 新增 `isAimTeamServerMsg`，在 `IMAdminUserID` 放行之后插入团队账号白名单 |
| `internal/rpc/msg/verify_aimteam_test.go` | 白名单规则单测（伪造 SendID / 空配置 / 普通用户） |
| `pkg/auth/service/service.go` | `AccountNotifier` 接口、`SetAccountNotifier`、`notifyAccountEvent`（goroutine + 10s 超时 + 失败只告警）、`emitLoginEvents`、`resolveUser` 返回 `created` |
| `pkg/auth/service/login.go` | `ExchangeLogto` 中计算 `firstLogin` / `deviceKnown`（只读可信设备表），`issueSession` 成功后才发事件 |
| `pkg/auth/service/device.go` | `RevokeDevice` 成功后发 `account.device_revoked` |
| `internal/api/authn.go` | `attachAimTeamNotifier(...)` 装配 |
| `pkg/common/config/config.go` | `Share.AimTeamUserID` |
| `config/share.yml` | `aimTeamUserID: u_aim_team` |

---

## 2. 关键实现细节

### 2.1 注册 / 首次登录 / 新设备 的判定（只信服务端）

```go
// login.go：先查可信设备表，再决定要不要发通知
known, _ := store.ListDevices(ctx, userID)
firstLogin := len(known) == 0
deviceKnown := false
for _, d := range known { if d.DeviceID == deviceID { deviceKnown = true; break } }
...
if err := s.issueSession(...); err != nil { return ... }   // 登录失败：不发任何通知
s.emitLoginEvents(ctx, userID, accountID, dev, created, firstLogin, !deviceKnown)
```

四态互斥，避免重复打扰：

| 状态 | 发出的事件 |
| --- | --- |
| `created==true` | 只发 `account.registered`（欢迎） |
| `firstLogin==true`（非新建号） | 只发 `account.first_login` |
| `newDevice==true` | 发 `account.new_device_login` |
| 以上都不满足 | **不发**（常规登录 / Token 刷新 / 重连） |

### 2.2 幂等

- 台账 `Claim`：`insert ... on conflict (event_id) do update set status='pending' where im_account_event.status='failed'`，
  `RowsAffected()==1` 才获得投递权；
- `pending` 不重新认领：进程在"认领后、投递前"崩溃时无法判断消息是否落地，**宁可漏发也不重复发**，由巡检处理；
- 消息层 `ClientMsgID = MD5("aim_team:"+eventID)` 二次兜底。

### 2.3 失败重试

- 投递失败 → `MarkFailed`（保留 `last_error`，截断 500 字符）；
- `attachAimTeamNotifier` 启动 `go notifier.RunRetryLoop(context.Background(), 2*time.Minute)`；
- `Retryable` 只捞 `status='failed'` 且冷却 1 分钟以上的事件，按 `updated_at` 升序，单批 20 条。

### 2.4 并发与超时

- `notifyAccountEvent` 在独立 goroutine 中执行，10 秒超时，使用 `mcontext.NewCtx("account_event_"+eventID)`；
- 失败只 `log.ZWarn`，绝不向上传播到登录/设备撤销主流程。

### 2.5 与 RTC 通话记录一致的正式会话选项

```go
msgprocessor.WithOptions(opts,
    msgprocessor.WithNotNotification(true),
    msgprocessor.WithSendMsg(true),
    msgprocessor.WithHistory(true),
    msgprocessor.WithPersistent(),
    msgprocessor.WithConversationUpdate(),
    msgprocessor.WithUnreadCount(true),
    msgprocessor.WithOfflinePush(true),
)
```

---

## 3. 数据库变更

迁移 `0031_aim_team_notifications.sql`（幂等可重放）：

- 种入官方账号：`user_id='u_aim_team'`、`nickname='AIM 团队'`、`user_name='aim_team'`、
  `app_manager_level=3`、`ex={"is_system":true,"system_account":"aim_team","display_name":"AIM 团队","display_name_en":"AIM Team","description":"AIM 官方系统通知账号","verified":true}`；
  `on conflict (user_id) do update`，可安全重跑；
- 建表 `im_account_event`（字段与索引见 BASELINE_AUDIT §6），文件头写明 180 天保留策略与回滚语句。

**未新增**消息表、会话表、身份映射表。

---

## 4. 验证结果（本地隔离环境）

| 项 | 命令/环境 | 结果 |
| --- | --- | --- |
| 编译 | `go build ./...`（Go 1.27.5，Windows） | ✅ 通过 |
| 静态检查 | `go vet ./pkg/accountnotify/... ./pkg/auth/... ./internal/api/... ./internal/rpc/msg/...` | ✅ 无告警 |
| 通知服务单测 | `go test ./pkg/accountnotify/...` | ✅ 通过（幂等、并发同事件、不同设备各一条、非通知事件不落台账、失败标 failed、重试成功、文案不含 IP、critical 判定、Ex JSON、Disabled 只记台账、非法事件、nil Service 安全） |
| 消息白名单单测 | `go test ./internal/rpc/msg/...` | ✅ 通过（含伪造 SendID 被拒） |
| 空库全量迁移 | 隔离容器 `aim-team-test-pg`（`postgres:19.0`，端口 55433，库 `aim_team_test`），`AIM_TEST_DSN=...` `go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase` | ✅ `migrations=31 tables=48`，二次 Migrate 幂等 |
| 台账真实幂等 | `TestAccountEventStoreClaim`（真实 PG） | ✅ 首次认领 / 重复拒收 / sent 后拒收 / failed 后可重认领 / Retryable 只返回冷却失败项并正确重建事件 |
| 种子账号 | `TestAimTeamAccountSeeded`（真实 PG） | ✅ `nickname=AIM 团队`、`user_name=aim_team`、`level=3`、`ex` 非空 |

> 隔离容器与生产 Postgres（`aim-postgres`）完全独立，未连接生产库、未执行生产迁移、未部署。

---

## 5. 未验证 / 阻塞

| 项 | 原因 | 状态 |
| --- | --- | --- |
| 真实登录 → 收到欢迎/首登/新设备消息的端到端 | 需运行完整服务栈（discovery + redis + kafka + msg/conversation RPC）与账户中心测试环境 | 未执行，标记 BLOCKED |
| `SendMsg` 全链路放行实测 | 同上（需真实 msg RPC） | 仅单测覆盖判定函数 |
| 离线 Push 真机送达 | 移动端未配置 FCM/APNs | BLOCKED |
| 密码/MFA/禁用等事件 | 账户中心无事件来源 | 无事件来源，未伪造 |

## 6. 上线前必做（未在本轮执行）

1. 在目标环境执行迁移 `0031`；
2. `config/share.yml` 增加 `aimTeamUserID: u_aim_team`（或对应环境配置）；
3. 通过 `msg` RPC 侧确认白名单生效（重启后生效）；
4. 观察 `im_account_event` 的 `failed` 与 `pending` 残留。