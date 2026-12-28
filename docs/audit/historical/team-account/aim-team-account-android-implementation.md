---
title: "AIM 团队系统账号 — Android 实现（ANDROID IMPLEMENTATION）"
description: "仓库：D:\\temp\\im\\chat，分支 fix/audit-video-http-client，HEAD a8ae9a1。 改动在本地工作区，**未提交、未构建 APK、未安装到设备**。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_ANDROID_IMPLEMENTATION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\chat`，分支 `fix/audit-video-http-client`，HEAD `a8ae9a1`。
改动在本地工作区，**未提交、未构建 APK、未安装到设备**。

---

## 1. 实现内容

### 1.1 新增官方身份与通知模型

`core/model/src/main/java/com/aim/core/model/AimTeamAccount.kt`

- `AimTeamAccount`：`USER_ID="u_aim_team"`、`USER_NAME="aim_team"`、`DISPLAY_NAME="AIM 团队"`、`DESCRIPTION="AIM 官方系统通知账号"`、`isAimTeam(userID)`；
- `NotificationSeverity` / `NotificationAction`（白名单）与 `AccountNotification.parse(ex)`（`org.json`，宽容未知字段，缺 `notification_id`/`title` 返回 null）。

### 1.2 会话列表（`feature/conversations/ConversationsScreen.kt`）

- 官方会话标题固定为 `AIM 团队` + 认证徽标（`VerifiedOutlined`）；
- 头像用品牌蓝底 + 认证图标（不依赖对方头像）；
- 未读角标、置顶、免打扰、预览时间等沿用既有逻辑，无需特殊处理。

### 1.3 聊天页（`feature/chat/ChatScreen.kt`）

- 顶栏标题固定官方名称，副标题固定 `AIM 官方系统通知账号`；
- **隐藏语音/视频通话入口**（系统账号不参与通话，避免点了失败）；
- 右上角只保留「账号与安全」入口（`Icons.Rounded.Info`），点击进入真实设置页；
- 消息气泡沿用文本渲染：服务端已把标题写入正文首行，因此通知呈现为「标题 + 正文」，无需改动 `MessageRenderers`。

### 1.4 导航（`app/.../MainActivity.kt`）

- 新增 `ChatScreen(onOpenAccountSecurity = ...)` 参数，映射到既有真实路由 `settings/account`（账号与安全，内含登录设备管理）。

---

## 2. 编译验证

```
gradle --no-daemon :core:model:compileDebugKotlin :feature:chat:compileDebugKotlin :feature:conversations:compileDebugKotlin
```

结果：✅ BUILD SUCCESSFUL（首次因 `Icons.Rounded.Shield/Lock` 不在依赖的图标库中而失败，改用已引入的 `Info` 图标后通过）。

| 项 | 状态 |
| --- | --- |
| `:core:model` Kotlin 编译 | ✅ |
| `:feature:chat` Kotlin 编译 | ✅ |
| `:feature:conversations` Kotlin 编译 | ✅ |
| `assembleDebug` / APK | 未执行（本轮边界内不做打包发布） |
| AVD / 真机运行 | 未执行 |
| 与真实服务端联调（收到真实通知） | 未执行（服务端未部署） |

---

## 3. 运行时行为（设计预期）

1. 用户注册/登录后，服务端创建 `si_<userID>$u_aim_team` 会话并投递消息 → SDK 同步 → 消息列表出现「AIM 团队」会话（带认证徽标、未读数 1）；
2. 进入会话：标题 `AIM 团队`、副标题 `AIM 官方系统通知账号`，气泡显示「欢迎加入 AIM / 正文…」；
3. 右上角「账号与安全」进入真实设置页；
4. 其他设备上的同一账号收到同一条消息（服务端 Seq 与已读同步）；
5. 离线登录后拉取历史补齐；
6. 锁屏 Push 文案（若 Push 通道可用）为「AIM 团队：你的账号有一条新的通知」。

---

## 4. 未完成 / 阻塞

| 项 | 原因 | 状态 |
| --- | --- | --- |
| 新 SDK AAR 集成 | SDK 侧尚未重建产物（Git 边界） | BLOCKED（当前无需新产物即可显示，见 SDK 报告 §5） |
| 结构化通知卡片（severity 配色、动作按钮） | 需要 `ChatMessage` 携带 `ex` 并落本地库（当前模型无 `ex` 字段，改动面涉及 SQLite schema 与同步映射） | 未实施，仅文本呈现 |
| 真机/AVD 运行与跨账号验证 | 需要可运行的服务端与测试账号 | 未执行 |
| Push 展示 | 仓库无 `google-services.json`，FCM 未配置 | BLOCKED |

> 说明：本轮**没有**把 `ex` 接入客户端数据层，因此 Android 目前不渲染 severity 配色与动作按钮；
> 通知的"标题 + 正文 + 官方身份 + 安全入口"已真实可用，不依赖任何假数据或 UI 占位。