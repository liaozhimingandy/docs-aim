---
title: "AIM 团队系统账号 — 最终报告（FINAL REPORT）"
description: "版本：AIM v27.1.0-beta - 时间：2026-12-27 - **最终状态：AIM_TEAM_ACCOUNT_NOTIFICATIONS_PARTIAL**"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_FINAL_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 版本：AIM v27.1.0-beta
- 时间：2026-12-27
- **最终状态：`AIM_TEAM_ACCOUNT_NOTIFICATIONS_PARTIAL`**

---

## 1. 系统账号采用的实现方案及原因

**方案 A：官方系统账号使用正式 IM 用户实体**（`user_id = u_aim_team`），通知走标准单聊 `si_<userID>$u_aim_team`。

原因：复用既有消息持久化、会话、未读、Seq、多端同步与离线 Push，对现有架构侵入最小；
官方身份用已有字段表达（`app_manager_level=3` + `user_name=aim_team` + `ex.is_system`），不新增身份体系；
后续新增其他官方账号只需再种一条 `im_user` + 一个白名单配置。

---

## 2. 实际修改的仓库与文件

### 2.1 AIM Server（`D:\temp\im\workspace\aim-server`，未提交）

新增：
- `pkg/accountnotify/event.go`、`plan.go`、`service.go`、`service_test.go`
- `pkg/common/storage/database/pg/account_event.go`、`account_event_pg_test.go`
- `pkg/common/storage/database/pg/migrations/0031_aim_team_notifications.sql`
- `internal/api/account_notify.go`
- `internal/rpc/msg/verify_aimteam_test.go`

修改：
- `internal/rpc/msg/verify.go`（`isAimTeamServerMsg` 白名单）
- `pkg/auth/service/service.go`、`login.go`、`device.go`
- `internal/api/authn.go`
- `pkg/common/config/config.go`、`config/share.yml`

### 2.2 AIM SDK Core（`D:\temp\im\workspace\aim-core-sdk`，未提交）

新增：`sdk_struct/account_notify.go`、`sdk_struct/account_notify_test.go`

### 2.3 Android（`D:\temp\im\chat`，未提交）

新增：`core/model/src/main/java/com/aim/core/model/AimTeamAccount.kt`
修改：`feature/chat/.../ChatScreen.kt`、`feature/conversations/.../ConversationsScreen.kt`、`app/.../MainActivity.kt`

### 2.4 Web（云主机 `vm:/home/user/aim-web`，未提交）

新增：`src/utils/aimTeam.ts`、`tests/aimTeam.test.ts`
修改：`src/features/chat/ChatPanel.tsx`、`src/features/conversations/ConversationsPage.tsx`

### 2.5 iOS（`D:\temp\im\chat-ios`）

**无改动**（BLOCKED，见 §9）。

---

## 3. 数据库变更

- 新增表 `im_account_event`（事件幂等台账，保留 180 天，3 个索引，2 个 check 约束）；
- 种入官方账号 `u_aim_team`（`on conflict do update`，可重放）；
- **未修改任何既有列语义**，未新增消息表/会话表/身份映射表。

---

## 4. API 与事件协议变更

- **无新增 HTTP 接口**；
- 消息侧：`ContentType=101`、`MsgFrom=SysMsgType`、`Ex` 携带结构化通知元数据（`notification_id/event_type/title/body/severity/action/metadata_version/occurred_at/source/device`）；
- 配置项：`share.aimTeamUserID`（空串关闭功能）；
- 事件类型：12 个稳定枚举（详见 `AIM_TEAM_ACCOUNT_EVENT_PROTOCOL.md`）。

---

## 5. 账户中心依赖

| 事件 | 来源 | 状态 |
| --- | --- | --- |
| 注册成功 | Server 自动建号成功（`created=true`） | ✅ 已接入 |
| 首次登录 | Server 可信设备表为空 | ✅ 已接入 |
| 新设备登录 | Server 可信设备表中无该 DeviceID | ✅ 已接入 |
| 设备撤销 | Server `RevokeDevice` 成功 | ✅ 已接入 |
| 密码修改/重置、MFA 开关、禁用/恢复、异常/可疑登录 | **Logto 事件回调（不存在）** | ❌ 依赖缺失，未伪造 |

---

## 6. 通知类型与文案

已实现 12 类文案（欢迎加入 AIM、登录成功提醒、新设备登录提醒、安全提醒、密码修改/重置、MFA 开启/关闭、设备退出、账号限制、账号恢复、安全设置变更），
均遵循"说清发生了什么/是否成功/时间/该做什么"，不暴露 IP、Token、设备内部标识，未确认风险不写成"已被盗"。

---

## 7. 幂等机制

三层：`event_id` 业务确定性派生 → `im_account_event` 主键 `on conflict` 原子认领（仅 failed 可重认领）→ `ClientMsgID=MD5("aim_team:"+eventID)`。
`pending` 残留不重投（宁可漏发不重复发）。已用真实 PostgreSQL 验证（T6）。

---

## 8. Push 投递策略

消息先落库再 Push；锁屏文案脱敏（"有一条新的通知/安全通知"）；未对 critical 做频控；失败走 `failed` + 后台 2 分钟重试。
**真实送达未验证**（无 FCM/APNs 配置）。

---

## 9. 各端实现状态

| 端 | 编码 | 编译/构建 | 测试 | 真实运行 | 状态 |
| --- | --- | --- | --- | --- | --- |
| Server | ✅ | ✅ `go build ./...` | ✅ 单测 + 真实 PG 集成 | ❌ 未部署 | 编码与自动化验证完成，端到端未验证 |
| SDK Core | ✅ 解析层 | ✅ 受影响包 | ✅ 4 项单测 | — | 未重建 AAR/XCFramework |
| Android | ✅ | ✅ 3 模块 Kotlin 编译 | ❌ 无设备测试 | ❌ | 仅文本呈现，结构化卡片未接（缺 `ex` 数据层） |
| iOS | ❌ | ❌ | ❌ | ❌ | **BLOCKED** |
| Web | ✅ | ✅ tsc + vite build | ✅ 3 项单测 | ❌ | 已构建，未联调 |

---

## 10. 实际测试结果

见 `AIM_TEAM_ACCOUNT_TEST_REPORT.md`：T1–T13 全部通过（编译、vet、单测、空库迁移、真实 PG 幂等/种子、SDK 解析、Android 模块编译、Web 类型/单测/构建）。
U1–U12（端到端登录、幂等端到端、异常/密码/MFA 事件、多端同步、Push 送达、越权黑盒、真机、iOS）全部 BLOCKED。

---

## 11. 未完成事项

1. iOS 全端未实现（需 macOS Runner + push 授权）；
2. SDK Core 未重建 AAR / XCFramework，Android/iOS 未使用新产物；
3. Android `ChatMessage` 未接入 `ex`，结构化通知卡片（severity 配色、动作按钮）未实现；Web 同样未改 `MessageBubble`；
4. 账户中心事件回调（密码/MFA/禁用/风控）未接入；
5. 端到端登录/多端同步/未读已读未验证（服务端未部署）；
6. "相同风险事件合并窗口 + 可配置频控"未实现；
7. 迁移 `0031` 未在任何长期环境执行（仅隔离库验证）。

---

## 12. 风险与阻塞

| 风险/阻塞 | 影响 | 建议 |
| --- | --- | --- |
| 端到端未验证 | 无法证明"注册后真的收到欢迎消息" | 在独立测试环境部署 Server + 执行迁移 + 真实 Logto 测试租户，跑 U1–U5、U8 |
| iOS 阻塞 | 三端不齐 | 批准 push 触发 macOS Runner |
| Push 未配置 | 离线提醒不可用 | 配置 FCM/APNs（需产品侧提供凭据） |
| Logto 事件缺失 | 安全类通知缺一半 | 立项接入 Logto Webhook/Management API |
| `pending` 残留 | 崩溃时可能漏发 | 增加巡检告警（`status='pending' and updated_at < now()-10min`） |

---

## 13. 验收标记

```
AIM_TEAM_ACCOUNT_NOTIFICATIONS_PARTIAL
```

理由：AIM 团队身份真实存在（迁移种入 + 真实 PG 验证）、幂等与投递链路真实实现并有测试覆盖；
但注册欢迎/首登/新设备通知的**真实端到端**、**Push 送达**、**iOS 构建**、**账户中心安全事件**均未验证。

执行到此停止，等待产品负责人验收。**未发布、未部署、未 push、未打 tag。**