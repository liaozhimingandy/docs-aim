---
title: "AIM 团队系统账号 — 架构设计（ARCHITECTURE）"
description: "**采用 A 的理由**"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 方案选择

| 方案 | 说明 | 取舍 |
| --- | --- | --- |
| A. 正式 IM 用户实体 | 系统账号就是一条 `im_user` 记录，消息走普通单聊 `si_` | **采用** |
| B. 专用系统消息实体 | 新建系统消息类型/独立存储 | 否决 |

**采用 A 的理由**

1. 复用既有消息持久化、会话 `latestMsg`、未读计数、Seq 分配、多端同步、离线拉取与 Push；
2. 三端无需新增协议即可显示会话与历史（`ContentType=101` 文本 + `Ex` 扩展）；
3. 官方身份用已有字段表达（`app_manager_level=3` + `user_name=aim_team` + `ex.is_system`），不新增身份体系；
4. 后续新增其他官方账号（如"AIM 安全中心"）只需再种一条 `im_user` + 一个白名单配置。

**方案 B 被否决的原因**：需要在消息模型里新增一类"非用户发送者"，三端消息模型、会话模型、权限与同步都要改，侵入面远大于收益。

---

## 2. 组件与数据流

```
账户中心(Logto) ──验签──► pkg/auth/logto
                              │ subject = account_id
                              ▼
                  pkg/auth/service.resolveUser  ──►  im_user(account_id → user_id)
                              │ created / firstLogin / newDevice（只用可信数据）
                              ▼
                  accountnotify.Service.Handle(ev)
                     ├─ 事件合法性校验（Event.Valid）
                     ├─ 通知策略（ShouldNotify 显式白名单）
                     ├─ 幂等认领（im_account_event Claim，唯一键 event_id）
                     ├─ 文案渲染（BuildPlan，服务端唯一来源）
                     ├─ 投递（aimTeamSender）
                     │     ├─ CreateSingleChatConversations(si_<user>$<team>)
                     │     └─ SendMsg(MsgFrom=SysMsgType, ContentType=Text, Ex=元数据,
                     │              Options=正式会话选项, OfflinePushInfo=脱敏文案)
                     └─ 记账（MarkSent / MarkFailed / MarkSkipped）
                              │
                              ▼
        msg RPC（isAimTeamServerMsg 放行）→ 落库 → 会话/未读 → WS 广播 → 离线 Push
                              │
                              ▼
              Android / iOS / Web（按 user_id 识别官方身份 + Ex 解析通知）
```

---

## 3. 身份与权限模型

| 关注点 | 设计 |
| --- | --- |
| 官方身份判定 | 客户端只看 `sendID == "u_aim_team"`（不依赖昵称/头像/内容） |
| 官方身份标记 | `im_user.app_manager_level = 3`（既有 `AppNotificationAdmin`）+ `user_name='aim_team'` + `ex.is_system=true` |
| 能否注册同名 | `user_name` 格式约束 + 大小写不敏感唯一索引已存在，`aim_team` 已被种子占用 → 普通注册必然冲突失败 |
| 能否发官方消息 | `msg verify`：`SendID == share.aimTeamUserID && MsgFrom == SysMsgType`；客户端无法构造 SysMsgType |
| 是否具备管理权限 | **不**放入 `imAdminUserID`；`share.aimTeamUserID` 只用于这一个白名单位置 |
| 好友关系 | 不需要好友；白名单只放行"服务端代发"，不改变好友校验对普通消息的约束 |
| 用户能否删除该身份 | 不能：`im_user` 行由 Server 迁移维护；会话本地删除后，服务端下次事件会重新建会话，但**历史消息不会重发**（幂等台账已 sent） |

---

## 4. 会话模型

- 会话 ID：`si_<userID>$u_aim_team`（标准单聊，双方各一条记录，由 `CreateSingleChatConversations` 创建）。
- 用户注册后第一次通知即自动创建会话，无需搜索/添加好友。
- 会话可置顶、免打扰、标记已读、正常进入；未读数沿用 `im_conversation.unread_count`。
- 与首页原有 `n_` 系统通知伪会话（设备登录记录）**并存但语义不同**：`n_` 是本地聚合通知，`si_` 是真实会话、有历史、可离线补齐。

---

## 5. 幂等架构（三层）

1. **业务层**：`event_id` 由业务事实确定性派生，同一事实永远得到同一 ID；
2. **存储层**：`im_account_event.event_id` 主键 + `insert ... on conflict do update ... where status='failed'`，
   只有"新插入"或"上次确定失败"才拿到投递权（详见 `pg.AccountEventStore.Claim`）；
3. **消息层**：`ClientMsgID = MD5("aim_team:" + eventID)`，即使前两层失效，消息服务也按同一条处理。

---

## 6. 降级策略

- `share.aimTeamUserID` 为空 → 整个功能关闭，不建链路；
- `msg`/`conversation` RPC 连接失败 → 只记 `log.ZWarn`，不影响登录；
- 台账 Store 不可用（无 DB）→ `accountnotify.New` 返回 nil，`svc.accountNotifier` 为空，通知被跳过；
- 投递失败 → 台账 `failed`，后台 `RunRetryLoop`（2 分钟一次，冷却 1 分钟）安全重试；
- 会话创建失败 → 不阻断消息投递（消息链路自身会更新会话）。

**原则：通知是增强能力，任何通知故障都不能让登录/设备管理不可用。**

---

## 7. 与既有体系的边界（明确不改）

- 认证协议、`account_id` 语义、单设备登录策略：不改；
- 消息协议 `ContentType` 取值：不新增类型（复用 101 Text）；
- 消息序列号、会话模型、已读语义、Push 体系：不改；
- 数据库关键语义：仅新增 1 张表 + 1 条种子，不修改既有列语义。

---

## 8. 扩展路径

新增官方账号：迁移里种 `im_user` + `share.<xxx>UserID` + `isAimTeamServerMsg` 泛化（按配置列表）。
新增事件类型：`pkg/accountnotify/event.go` 加枚举 + `ShouldNotify` 加白 + `BuildPlan` 加文案，
SDK/客户端的 `NotifyEvent*` 常量同步，端上按未知事件降级显示通用文案即可（解析器对未知 eventType 宽容）。