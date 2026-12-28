---
title: "AIM 团队系统账号 — Push 与 IM 消息协同（PUSH IMPLEMENTATION）"
description: "1. **IM 消息是通知的持久化主体**，Push 只是提醒； 2. 绝不\"只发 Push 不落消息\"：消息先落库（WithPersistent），再走会话更新/未读/广播/离线 Push； 3. 不把\"Push 成功\"当作\"已送达\"：消息是否被看到由消息已读状态决定； 4. "
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_PUSH_IMPLEMENTATION.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 设计原则

1. **IM 消息是通知的持久化主体**，Push 只是提醒；
2. 绝不"只发 Push 不落消息"：消息先落库（`WithPersistent`），再走会话更新/未读/广播/离线 Push；
3. 不把"Push 成功"当作"已送达"：消息是否被看到由消息已读状态决定；
4. Push 失败不影响消息存在。

---

## 2. 投递链路（服务端实现）

```
Service.Handle(ev)
  → Claim（幂等）
  → BuildPlan（标题/正文/severity/action）
  → aimTeamSender.SendAccountNotification
        → CreateSingleChatConversations(si_<user>$<team>)   // 失败不阻断
        → msg.SendMsg(MsgData{
              MsgFrom: SysMsgType,
              ContentType: Text(101),
              Content: {"content": "<标题>\n\n<正文>"},
              Ex: <结构化元数据>,
              Options: NotNotification+SendMsg+History+Persistent+ConversationUpdate+UnreadCount+OfflinePush,
              OfflinePushInfo: { Title: "AIM 团队", Desc: <脱敏>, Ex: <标题> }
          })
        → 消息服务：落库 → 分配 Seq → 会话 latestMsg → unread+1 → 在线设备 WS 广播 → 离线 Push 入队
  → MarkSent / MarkFailed
```

---

## 3. Push 隐私

| 场景 | Title | Desc |
| --- | --- | --- |
| 普通通知 | `AIM 团队` | `你的账号有一条新的通知` |
| 安全事件（warning/critical） | `AIM 团队` | `你的账号有一条新的安全通知，请及时查看` |

**锁屏不出现**：设备名、平台、地理位置、IP、时间细节、风险判断、账号标识、Token。

---

## 4. 防轰炸策略

| 策略 | 实现 |
| --- | --- |
| 同事件幂等 | `event_id` 主键 + `ClientMsgID=MD5("aim_team:"+eventID)` |
| 常规登录不通知 | `ShouldNotify` 显式白名单，`account.login_succeeded` 不在其中 |
| Token 刷新不通知 | 刷新路径不产生事件 |
| WS 重连 / 后台恢复不通知 | 不产生事件 |
| 首登与欢迎去重 | 登录事件四态互斥（created / firstLogin / newDevice / 无） |
| 高风险不被限流丢弃 | 未对 critical 做任何频控；仅"同事件"与"同一次登录"去重 |
| 失败重试 | 台账 failed + 后台 `RunRetryLoop`（2 分钟一批，冷却 1 分钟） |

未实现"相同风险事件合并窗口"（如同一小时多次新设备）+ 可配置频控策略：当前只有事件级幂等，
**属于未完成项**，需要在有真实风控事件源后再定阈值，避免过早引入误抑制。

---

## 5. 多设备与一致性

| 关注点 | 行为 |
| --- | --- |
| 一条事件一条消息 | 由服务端幂等保证，多设备不会各自生成 |
| 序列号 | 由既有消息服务分配，无自定义 Seq |
| 未读 | 沿用 `im_conversation.unread_count`，移动端单设备登录不影响 Web |
| 已读 | 沿用既有已读上报与多端同步语义（未改造） |
| 离线补齐 | 重新登录后按既有历史拉取补齐 |
| 退出登录 | 服务端通知历史不删除 |
| 本地删除会话 | 下次新事件会重建会话；**历史不会重发**（台账已 sent） |

---

## 6. 验证状态

| 项 | 状态 |
| --- | --- |
| 消息携带 OfflinePushInfo 且选项含 OfflinePush | ✅ 代码实现（`offlinePushFor` / `accountNotifyOptions`） |
| Push 文案脱敏 | ✅ 单测断言正文不含 IP、设备名（`service_test.go`） |
| Push 真实送达（FCM/APNs） | ❌ BLOCKED：Android 无 `google-services.json`，iOS 无推送证书；本轮未配置推送服务 |
| 离线设备重新上线补历史 | ❌ 未验证（需运行服务端与真实客户端） |
| "Push 失败但消息仍在" | ✅ 设计上必然成立（消息先落库），但未做故障注入实测 |

---

## 7. 结论

Push 协同在**代码与协议层已打通**，受终端推送环境限制，**真实送达未验证**，最终状态不计为完成。