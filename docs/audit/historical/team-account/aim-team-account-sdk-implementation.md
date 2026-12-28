---
title: "AIM 团队系统账号 — SDK Core 实现（SDK IMPLEMENTATION）"
description: "仓库：D:\\temp\\im\\workspace\\aim-core-sdk，分支 feat/ephemeral-lifecycle，HEAD a0f2242。 改动**未提交、未打 tag、未重建 AAR/XCFramework**。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_SDK_IMPLEMENTATION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\workspace\aim-core-sdk`，分支 `feat/ephemeral-lifecycle`，HEAD `a0f2242`。
改动**未提交、未打 tag、未重建 AAR/XCFramework**。

---

## 1. 目标与取舍

任务书要求"不要让 Android 和 iOS 各自重新定义通知协议"。因此通知协议**只在 SDK Core 定义一次**：

- `sdk_struct/account_notify.go`：官方身份常量 + 结构化通知模型 + 解析器；
- Android（Kotlin）与 Web（TS）按其字段同构实现轻量镜像（含单测），字段名与语义完全一致；
- 未在 SDK 侧新增独立的"账号事件订阅"通道：通知本身就是普通单聊消息，沿用既有的新消息回调/事件，
  **不为通知再造一套事件通道**（避免与既有消息同步双写）。

---

## 2. 新增文件

`sdk_struct/account_notify.go`

```go
const (
    AimTeamUserID      = "u_aim_team"
    AimTeamUserName    = "aim_team"
    AimTeamDisplayName = "AIM 团队"
    NotifySeverityInfo/Warning/Critical
    NotifyActionNone/Security/Devices/Status/Contact
    NotifyEvent*                // 12 个事件类型常量
    NotifyMetadataVersion = 1
)

type NotifyDevice struct { Type, Name string }

type AccountNotification struct {
    NotificationID  string        `json:"notification_id"`
    EventType       string        `json:"event_type"`
    Title           string        `json:"title"`
    Body            string        `json:"body"`
    Severity        string        `json:"severity"`
    Action          string        `json:"action,omitempty"`
    MetadataVersion int32         `json:"metadata_version"`
    OccurredAt      int64         `json:"occurred_at"`
    Source          string        `json:"source,omitempty"`
    Device          *NotifyDevice `json:"device,omitempty"`
}

func (m *MsgStruct) IsAimTeam() bool                       // 只看 SendID
func (m *MsgStruct) AccountNotification() (*AccountNotification, bool)
func ParseAccountNotification(ex string) (*AccountNotification, bool)  // 宽容未知字段，严格必需字段
func (n *AccountNotification) IsHighRisk() bool            // warning/critical
func (n *AccountNotification) IsCritical() bool
func (n *AccountNotification) KnownAction() bool           // 未实现入口不渲染按钮
```

`sdk_struct/account_notify_test.go`（4 个用例）：

- 正常解析（含未知字段被忽略、device 解析、风险分级、action 已知）；
- 拒绝非法输入（空串、`null`、`[]`、缺 `notification_id`/`title`、截断 JSON）；
- 身份判定：`SendID=u_aim_team` 才算官方；**普通用户带同构 Ex 不得被识别为官方通知**；官方账号纯文本（Ex 为空）不视为结构化通知；
- 缺省 severity 归一为 `info`，未知 action 视为不可渲染。

---

## 3. 消息链路是否已带 `Ex`

已确认：`internal/conversation_msg/conversion.go` 把服务端 `serverMessage.Ex` 直接写入 `sdk_struct.MsgStruct.Ex`（含历史消息拉取路径），
因此**通知消息无需修改同步逻辑**即可在消息对象上取到 `Ex`。

---

## 4. 验证结果

| 项 | 命令 | 结果 |
| --- | --- | --- |
| 编译（受影响包） | `go build ./sdk_struct/` | ✅ |
| 静态检查 | `go vet ./sdk_struct/` | ✅ |
| 单测 | `go test ./sdk_struct/ -run "TestParseAccountNotification\|TestMsgStructIsAimTeam\|TestAccountNotificationDefaultSeverity"` | ✅ 4/4 通过 |
| 格式化 | `gofmt -l` | ✅ 无差异 |
| 全仓 `go build ./...` | — | ⚠️ 本机 `cc1.exe: 64-bit mode not compiled in`（本机 32 位 gcc 与 cgo 不匹配，与本次改动无关，前几轮同样存在） |

---

## 5. 未完成（阻塞）

| 项 | 说明 |
| --- | --- |
| 重新构建 AAR / XCFramework | 本轮 Git 边界禁止 push，CI（SDK 专用分支授权）虽可用，但 **tag 与产物发布未获批准**；本机 gomobile 构建未执行 |
| Android/iOS 使用新 SDK 产物 | 依赖上一条 |
| 端上事件监听 API | 设计上不新增：通知走既有消息回调；如后续需要 `OnAccountNotification` 便捷回调，可在 `aim_sdk_callback` 增加一层薄封装 |

### 对 Android / Web 的影响说明

Android 与 Web 目前**不依赖新 SDK 产物**即可正常工作：通知正文已经包含标题（服务端把标题写进文本首行），
端上按纯文本渲染即可看到完整内容；结构化展示（徽标、severity 颜色、动作按钮）通过各端同构解析器实现，
待新 AAR/XCFramework 构建后可直接替换为 SDK 统一解析。