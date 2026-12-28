---
title: "AIM 团队系统账号与账号事件通知 — 基线审计（BASELINE AUDIT）"
description: "版本：AIM v27.1.0-beta - 审计时间：2026-12-27（Asia/Shanghai） - 审计方式：只读代码审计 + 隔离测试库实测，不连接生产库、不修改生产配置 - 审计范围：AIM Server、AIM SDK Core、Android、iOS、Web、账"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_BASELINE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 版本：AIM v27.1.0-beta
- 审计时间：2026-12-27（Asia/Shanghai）
- 审计方式：只读代码审计 + 隔离测试库实测，不连接生产库、不修改生产配置
- 审计范围：AIM Server、AIM SDK Core、Android、iOS、Web、账户中心（Logto）、Push、PostgreSQL

---

## 1. 结论摘要

| 能力 | 现状 | 结论 |
| --- | --- | --- |
| 账户中心与 Server 的责任边界 | `pkg/auth/logto` 验签 → `pkg/auth/service.resolveUser` 用 `FindUserIDByAccountID(identity.Subject)` 映射 → 缺失且 `AutoProvision` 时 `CreateUserWithAccount` 建号 | 边界清晰，**注册发生点就在 Server 自动建号**，可直接挂接"注册成功"事件 |
| `account_id` 可信来源 | 仅从验签后的令牌 subject 取得，`im_user.account_id` 直接落库，无独立映射表 | 符合任务书约束，无需新增映射表 |
| 设备/会话模型 | `Device`、`AuthSession`、`RefreshToken`、`QRLogin`、`DeviceEvent`（`login|revoked|logout_all`） | 已有可信设备记录，可判定"新设备登录" |
| 系统通知能力 | `pkg/notification/msg.go` 的 `NotificationSender`（`MsgFrom=SysMsgType`，`ClientMsgID=MD5(sendID)`） | 已有服务端代发能力 |
| 官方账号雏形 | `AddNotificationAccount` / `SearchNotificationAccount`，以 `im_user.app_manager_level >= AppNotificationAdmin(3)` 标记 | 已有"通知账号"概念，可复用为官方身份标记 |
| 正式会话消息模板 | `internal/api/rtc.go` 的 `rtcCallRecordWriter` + `msgprocessorOptionsForCallRecord()` | **已有"服务端代发正式会话消息"的完整模板**，通知可完全复用 |
| 消息发送鉴权 | `internal/rpc/msg/verify.go:messageVerification` 依次：`SendID ∈ IMAdminUserID` → 已读回执 → 保留通知区间+`isServerGeneratedMsg` → 黑名单 → 好友校验 | 官方账号必须在此开白，否则被好友校验拒绝 |
| 会话创建 | `conversation` RPC `CreateSingleChatConversations`（无业务鉴权，同时建双方 `si_` 会话） | 可直接用于"注册后自动出现官方会话" |
| 离线 Push | `sdkws.OfflinePushInfo` + `msgprocessor.WithOfflinePush`；移动端未配置 FCM/APNs（见 Android `CapabilityNotes.FCM`） | 链路存在，**真实投递取决于终端 Push 环境** |
| 多端同步/未读 | 沿用 `im_message` Seq、会话 `unread_count`、已读上报 | 无需新建体系 |

**总判定：具备"复用现有消息/会话/同步/Push 链路"实现官方系统账号的全部前提，不需要新建聊天体系。**

---

## 2. 注册与登录真实流程

```
客户端 → 账户中心(Logto) 登录/注册 → 拿到 access_token
      → AIM Server /auth/logto (ExchangeLogto, 仅 android/ios) 或 Web 通道
      → pkg/auth/logto 验签（JWKS、iss、aud、exp）
      → resolveUser(subject)
            ├─ store.FindUserIDByAccountID(subject) 命中 → 老用户
            └─ 未命中 && cfg.AutoProvision → CreateUserWithAccount() → created=true（= 注册成功）
      → UpsertDevice(DeviceID, platform, name)
      → enforceSingleDeviceLogin（移动端合计仅一台）
      → issueSession（AuthSession + RefreshToken）
      → mint（Access Token + Redis 白名单 tokenFlagNormal=0）
```

- Token 刷新：`Refresh` 有重放检测与轮换，**不允许**用刷新动作冒充"登录"。
- 设备撤销：`RevokeDevice` 更新 `DeviceEvent(action=revoked)` 并踢下线。
- 账号禁用/恢复：`im_user.account_status_*`（迁移 0016），由管理侧触发。

审计结论：`created`、`firstLogin`、`newDevice` 三个判定点都能在 Server 侧用可信数据得到，
**不需要信任客户端上报的设备名**（设备名只用于展示，不参与判定）。

---

## 3. 现有系统消息/系统账号能力

1. **系统消息来源标记**：`MsgData.MsgFrom = constant.SysMsgType`，`isServerGeneratedMsg()` 据此识别。
2. **保留通知内容类型**：1000–5000 区间仅服务端可发（`isReservedNotificationContentType`）。
3. **已有通知账号**：`app_manager_level = 3 (AppNotificationAdmin)`，`SearchNotificationAccount` 可查。
4. **已有设备事件推送**：`internal/api/device_notify.go` 用 `BusinessNotification` + `key=auth.device`，
   但 `IsSendMsg:false`、`UnreadCount:false`，**不落会话、不进历史、不计未读**——不满足"像微信团队"的要求。
5. **RTC 通话记录**：`rtcCallRecordWriter` 用 `msgprocessor.WithOptions` 拼出
   `WithNotNotification(true)/WithSendMsg/WithHistory/WithPersistent/WithConversationUpdate/WithUnreadCount/WithOfflinePush`
   ，是"服务端代发正式会话消息"的成熟参考实现。

---

## 4. 数据库现状（迁移 0001–0030）

| 表 | 与本次相关的能力 |
| --- | --- |
| `im_user` | `user_id / nickname / face_url / ex / app_manager_level / account_id(0012) / account_status_*(0016) / user_name(0025)` |
| `im_conversation` | `si_<a>$<b>` 单聊会话、`unread_count`、`is_pinned`、`recv_msg_opt` |
| `im_message` | `client_msg_id` 唯一、`seq`、`ex`、`content_type`、`offline_push_info` |
| `im_device` / `im_auth_session` / `im_refresh_token` | 可信设备与登录会话 |
| `im_device_event` | `login/revoked/logout_all` 事件流水 |

**缺失**：没有任何"账号事件 → 是否已通知"的幂等台账，也没有官方系统账号行。
→ 本实现新增 1 张表 `im_account_event`（迁移 0031）+ 种入 1 个系统账号 `u_aim_team`。

---

## 5. 需要新增 / 修改的代码（已实施）

| 类型 | 路径 | 说明 |
| --- | --- | --- |
| 新增 | `pkg/accountnotify/{event.go,plan.go,service.go,service_test.go}` | 事件模型、通知策略与文案、幂等服务、单测 |
| 新增 | `pkg/common/storage/database/pg/account_event.go` | 幂等台账 Store（Claim / MarkSent / MarkFailed / MarkSkipped / Retryable） |
| 新增 | `pkg/common/storage/database/pg/migrations/0031_aim_team_notifications.sql` | 种入 `u_aim_team` + 建 `im_account_event` |
| 新增 | `internal/api/account_notify.go` | 官方账号消息投递器（会话创建 + SendMsg + 离线 Push 文案 + 后台重试） |
| 新增 | `internal/rpc/msg/verify_aimteam_test.go` | 放行规则单测 |
| 新增 | `pkg/common/storage/database/pg/account_event_pg_test.go` | 真实 PostgreSQL 幂等/重试/种子校验 |
| 修改 | `internal/rpc/msg/verify.go` | 新增 `isAimTeamServerMsg` 白名单 |
| 修改 | `pkg/auth/service/{service.go,login.go,device.go}` | 登录/设备撤销钩子，事件只统计"可信事实" |
| 修改 | `internal/api/authn.go` | 装配通知链路（缺依赖则降级） |
| 修改 | `pkg/common/config/config.go`、`config/share.yml` | 新增 `share.aimTeamUserID` |
| SDK 新增 | `sdk_struct/account_notify.go` + 单测 | 三端统一通知解析模型 |
| Android 新增 | `core/model/.../AimTeamAccount.kt` | 官方身份常量 + 通知解析 |
| Web 新增 | `src/utils/aimTeam.ts` + `tests/aimTeam.test.ts` | 同上 |

---

## 6. 数据库变化

```sql
-- im_account_event（新表，保留 180 天）
event_id text primary key          -- 业务事实确定性派生，幂等唯一键
event_type / user_id / account_id / device_id / source / risk_level
status text check in ('pending','sent','failed','skipped')
server_msg_id / client_msg_id / last_error / payload jsonb
occurred_at / created_at / updated_at
索引： (user_id, occurred_at desc) / (event_type, created_at desc)
       (status, updated_at) where status in ('pending','failed')
```

- 不接受"为通知新增大量冗余表"：未新增消息表、未新增会话表、未新增用户映射表。
- 种子数据：`u_aim_team`（`nickname='AIM 团队'`、`user_name='aim_team'`、`app_manager_level=3`、`ex.is_system=true`）。

---

## 7. 接口 / 协议变化

- **无新增 HTTP 接口**；通知通过现有 `SendMsg` 链路投递。
- 消息侧：`ContentType=101(Text)`、`MsgFrom=SysMsgType`、`Ex` 携带结构化元数据（`notification_id/event_type/title/body/severity/action/metadata_version/occurred_at/source/device`）。
- 配置侧：新增 `share.aimTeamUserID`（空串即关闭整个功能）。

---

## 8. 安全风险与处置

| 风险 | 处置 |
| --- | --- |
| 客户端伪造官方消息 | 只放行 `SendID == aimTeamUserID && MsgFrom == SysMsgType`；客户端无法构造 SysMsgType（`verify_aimteam_test.go` 覆盖） |
| 团队账号获得管理权限 | **不**放入 `imAdminUserID`，仅一个专用白名单分支 |
| 越权查看他人通知 | 通知消息走标准单聊会话，按会话参与者鉴权；无跨用户查询接口 |
| Push 泄露隐私 | 锁屏文案固定为"你的账号有一条新的通知/安全通知"，不含设备名、位置、IP |
| 重复通知轰炸 | 台账主键幂等 + `ClientMsgID=MD5("aim_team:"+eventID)` 二次兜底 + 常规登录不通知 |
| 信任客户端风险级别 | 事件风险等级由 Server `Event.Risk()` 按事件类型给出，metadata 中不含客户端可控的风险字段 |

---

## 9. 实施顺序（已按此执行）

1. 迁移 0031 + 系统账号种子；2. `pkg/accountnotify`（事件/策略/幂等）；3. pg 台账 Store；
4. api 投递器与装配；5. `msg verify` 白名单；6. auth 登录/设备撤销挂钩；
7. 隔离库迁移与幂等实测；8. SDK Core 解析模型；9. Android / Web 展示；10. 报告。

---

## 10. 审计阶段发现的外部依赖缺口

| 依赖 | 现状 | 影响 |
| --- | --- | --- |
| 账户中心事件回调（密码修改/重置、MFA 开关、禁用/恢复、风控异常登录） | **Logto 侧无向 Server 推送这些事件的现成通道**（当前仅 Server 主动验签） | 这些通知类型已定义枚举与文案，但**没有真实事件来源**，不得伪造；接口已预留（`accountnotify.Event` + `SourceAccount`） |
| 移动端 Push（FCM/APNs） | Android 仓库无 `google-services.json`；iOS 无推送证书配置 | 离线 Push 只能验证到"消息携带 OfflinePushInfo 并入队"，**真机送达 BLOCKED** |
| iOS 构建环境 | 本机为 Windows，iOS 需 macOS GitHub Actions Runner；本轮 Git 边界禁止 push | iOS 端无法构建验证 → **BLOCKED** |