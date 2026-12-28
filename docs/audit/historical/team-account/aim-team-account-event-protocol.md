---
title: "AIM 团队账号事件协议（EVENT PROTOCOL）"
description: "本文档是 Server、SDK Core、Android、iOS、Web 之间的**唯一契约**。任何一端不得自行新增字段或自造事件名。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_EVENT_PROTOCOL.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


本文档是 Server、SDK Core、Android、iOS、Web 之间的**唯一契约**。任何一端不得自行新增字段或自造事件名。

---

## 1. 事件模型（服务端内部）

```go
type Event struct {
    EventID    string            // 全局唯一，业务事实确定性派生
    Type       EventType         // 稳定枚举
    UserID     string            // AIM 内部 user_id（服务端可信）
    AccountID  string            // 账户中心 account_id（服务端可信，可空）
    DeviceID   string            // 服务端可信设备 ID（可空）
    DeviceType string            // android/ios/web/desktop
    DeviceName string            // 仅展示，不参与判定
    Platform   string            // 备用平台标识
    Source     Source            // auth.login / auth.qr / auth.device / account.center
    OccurredAt time.Time
    Metadata   map[string]string // 明确结构化，不含 Token/密码/IP
}
```

### 事件类型（`EventType`）

| 值 | 是否通知 | 说明 |
| --- | --- | --- |
| `account.registered` | ✅ | 注册成功（Server 自动建号成功） |
| `account.first_login` | ✅ | 首次登录成功 |
| `account.login_succeeded` | ❌ | 常规登录，**不发**（也用于显式记录"本次不通知"） |
| `account.new_device_login` | ✅ | 新可信设备登录成功 |
| `account.suspicious_login` | ✅ | 风险事件（依赖账户中心，见 §6） |
| `account.password_changed` | ✅ | 密码修改成功 |
| `account.password_reset` | ✅ | 密码重置成功 |
| `account.mfa_enabled` / `account.mfa_disabled` | ✅ | MFA 开关 |
| `account.device_revoked` | ✅ | 主动撤销设备 |
| `account.disabled` / `account.restored` | ✅ | 账号禁用 / 恢复 |
| `account.security_changed` | ✅ | 其他重要安全设置变更 |

**不通知的动作（硬约束）**：Token 刷新、WebSocket 重连、App 后台恢复、网络恢复、设备重新注册。这些路径不产生事件。

### 风险等级（`RiskLevel`）

`info` / `warning` / `critical`，由 `Event.Risk()` **按事件类型**给出，不接受任何外部输入：

- `critical`：账号禁用、可疑登录；
- `warning`：新设备登录、密码变更/重置、MFA 开关、设备撤销；
- `info`：注册欢迎、首次登录、账号恢复。

### 事件 ID 派生规则（幂等的根）

| 事件 | event_id |
| --- | --- |
| 注册 | `account.registered:<userID>` |
| 首次登录 | `account.first_login:<userID>` |
| 新设备登录 | `account.new_device_login:<userID>:<deviceID>` |
| 设备撤销 | `account.device_revoked:<userID>:<deviceID>:<unixMilli>` |
| 其他 | `<event_type>:<userID>:<业务唯一因子>` |

同一业务事实重复投递 → 同一 event_id → 台账拒收 → **不会产生第二条消息**。

---

## 2. 消息载体（对外协议）

官方账号消息就是一条普通单聊文本消息：

| 字段 | 值 |
| --- | --- |
| `SendID` | `u_aim_team` |
| `RecvID` | 目标用户 `user_id` |
| `SessionType` | 1（单聊） |
| `MsgFrom` | `SysMsgType`（服务端代发标记，客户端不可伪造） |
| `ContentType` | 101（Text） |
| `Content` | `{"content":"<标题>\n\n<正文>"}` |
| `ClientMsgID` | `MD5("aim_team:" + event_id)` |
| `SenderNickname` | `AIM 团队` |
| `Options` | 见 §3 |
| `OfflinePushInfo` | 见 §4 |
| `Ex` | 见 §5 |

> `Content` 把标题放在第一行：任何只按纯文本渲染的客户端都能显示完整通知，会话列表预览的第一行正好是标题（对齐微信团队）。

---

## 3. 消息选项（必须与 RTC 通话记录一致）

```
WithNotNotification(true)   // 进正式 si_ 会话，而不是 n_ 通知会话
WithSendMsg(true)
WithHistory(true)
WithPersistent()
WithConversationUpdate()
WithUnreadCount(true)
WithOfflinePush(true)
```

---

## 4. 离线 Push 文案（脱敏）

| 场景 | Title | Desc |
| --- | --- | --- |
| info | `AIM 团队` | `你的账号有一条新的通知` |
| warning / critical | `AIM 团队` | `你的账号有一条新的安全通知，请及时查看` |

`Ex` 仅放通知标题。**不得**在 Push 中出现设备名、地理位置、IP、风险细节、账号信息。

---

## 5. `Ex` 结构化通知（客户端唯一解析入口）

```json
{
  "notification_id": "account.new_device_login:u_123:dev-9",
  "event_type": "account.new_device_login",
  "title": "新设备登录提醒",
  "body": "你的 AIM 账号刚刚在一台新设备上登录成功。\n\n时间：2026-12-27 10:31\n设备：Android · Pixel 8\n\n如果这不是你本人的操作，请立即在「设置 - 账号与安全」中退出该设备并修改密码。",
  "severity": "warning",
  "action": "account.devices",
  "metadata_version": 1,
  "occurred_at": 1798331460000,
  "source": "auth.login",
  "device": { "type": "android", "name": "Pixel 8" }
}
```

字段规则：

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `notification_id` | ✅ | 等于 event_id |
| `title` | ✅ | 客户端据此渲染标题（缺失视为非结构化通知） |
| `body` | ✅ | 正文 |
| `severity` | ✅ | `info/warning/critical`，缺省按 `info` |
| `action` | 可空 | 见下表，**未列出的值客户端不得渲染按钮** |
| `metadata_version` | ✅ | 当前为 `1`；客户端应忽略未知的高版本字段 |
| `occurred_at` | ✅ | 毫秒时间戳 |
| `source` | — | 便于排障，不面向用户 |
| `device` | 可空 | 只含 `type` / `name`，**不含 IP、token、指纹** |

### `action` 白名单

| 值 | 目标页面 |
| --- | --- |
| `account.security` | 设置 → 账号与安全 |
| `account.devices` | 设置 → 账号与安全 → 登录设备 |
| `account.status` | 账号状态 |
| `support.contact` | 官方支持渠道 |
| 空串 | 无入口 |

> 服务端只会在对应页面**真实存在**时下发该 action（当前 Android/Web 均已实现上述入口，故可下发）。

---

## 6. 账户中心事件缺口（依赖缺失，明确记录）

Logto 侧**当前不会**向 AIM Server 推送以下事件，Server 也**不会**轮询推断：

`account.password_changed`、`account.password_reset`、`account.mfa_enabled`、
`account.mfa_disabled`、`account.disabled`、`account.restored`、`account.suspicious_login`

处理方式：枚举、文案、幂等、投递链路全部就绪，**但没有事件来源，绝不伪造**。
接入方式（后续）：Logto Webhook / Management API → 新增受信任回调入口 →
校验签名与来源 → 构造 `accountnotify.Event{Source: SourceAccount}` → `Service.Handle`。
在该入口落地前，这些通知类型不会出现在用户会话中。

---

## 7. 版本演进

- 新增字段：向后兼容，客户端忽略未知字段；
- 新增事件类型：客户端对未知 `event_type` 回退为"通用账号通知"文案，不做特殊样式；
- 破坏性变更：递增 `metadata_version`，服务端同时保留旧字段一个版本周期。