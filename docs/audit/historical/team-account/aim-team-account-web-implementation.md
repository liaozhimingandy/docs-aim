---
title: "AIM 团队系统账号 — Web 实现（WEB IMPLEMENTATION）"
description: "仓库：云主机 vm 上的 /home/user/aim-web，分支 fix/audit-web-seq-and-session，HEAD 17a3ec8。 改动在本地工作区，**未提交、未推送、未部署**。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_WEB_IMPLEMENTATION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：云主机 `vm` 上的 `/home/user/aim-web`，分支 `fix/audit-web-seq-and-session`，HEAD `17a3ec8`。
改动在本地工作区，**未提交、未推送、未部署**。

---

## 1. 实现内容

### 1.1 新增官方身份与通知模型

`src/utils/aimTeam.ts`

- 常量：`AIM_TEAM_USER_ID="u_aim_team"`、`AIM_TEAM_USER_NAME="aim_team"`、`AIM_TEAM_DISPLAY_NAME="AIM 团队"`、`AIM_TEAM_DESCRIPTION`；
- `isAimTeam(userID)` / `aimTeamDisplayName(userID)`；
- `parseAccountNotification(ex)`：宽容未知字段，缺 `notification_id`/`title` 返回 `null`，`severity` 非法归一为 `info`；
- `hasKnownAction(n)`：只有白名单动作才渲染按钮。

`tests/aimTeam.test.ts`（3 个用例，放在既有 `tests/**/*.test.ts` 约定目录）

### 1.2 会话列表（`src/features/conversations/ConversationsPage.tsx`）

- 通过既有 `conversationPeer(conversationID, me.userID)` 识别对方 `user_id`；
- 官方会话标题固定「AIM 团队」+ 认证徽标（`VerifiedOutlined`）；
- 头像用认证图标替代首字母，忽略服务端头像。

### 1.3 聊天页（`src/features/chat/ChatPanel.tsx`）

- `displayName` 固定为「AIM 团队」；副标题固定「AIM 官方系统通知账号」；
- **隐藏语音/视频通话按钮**（官方账号不参与通话）；
- 文本气泡沿用 `decodeTextContent`，服务端已把标题写入首行，通知呈现为「标题 + 正文」。

---

## 2. 验证结果

| 项 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc -b --pretty false` | ✅ 无错误 |
| 单测 | `npx vitest run tests/aimTeam.test.ts` | ✅ 3/3 通过 |
| 生产构建 | `npx vite build` | ✅ 构建成功（34.7s，仅有既有的 chunk/动态导入告警） |
| 真实联调（连真实服务端收通知） | — | 未执行（服务端未部署；本轮禁止部署） |

---

## 3. 未完成 / 阻塞

| 项 | 说明 |
| --- | --- |
| 结构化通知卡片（severity 配色 + 动作按钮跳转） | `MessageData.ex` 已存在，但 Web 消息渲染未使用；为避免影响既有气泡渲染，本轮未改 `MessageBubble`，仅文本呈现 |
| 实时同步验证 | 依赖服务端运行；本地 `dist` 已产出可用于手工验证 |
| Push | Web 端不涉及系统 Push，仅站内提示 |

---

## 4. 状态

**Web：编码 + 类型检查 + 单测 + 构建通过；真实联调未执行。**