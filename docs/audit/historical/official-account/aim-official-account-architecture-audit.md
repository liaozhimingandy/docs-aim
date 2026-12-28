---
title: "AIM 官方账号平台（Official Accounts）架构审计"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_ARCHITECTURE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 版本：AIM v27.1.0-beta ｜ 审计日期：2026-12-27 ｜ 状态：**AIM_OFFICIAL_ACCOUNT_AUDIT_COMPLETE**
>
> 本文只记录**只读审计**得到的真实结论（仓库、代码、迁移、运行环境），不写未经验证的推断。
> 实施结果见 `AIM_OFFICIAL_ACCOUNT_IMPLEMENTATION_REPORT.md`。

---

## 1. 仓库与工作区（审计时的真实状态）

| 组件 | 路径 | 分支 | HEAD | 工作区 |
| --- | --- | --- | --- | --- |
| Server（Go） | `D:\temp\im\workspace\aim-server` | `feat/ephemeral-messages` | `ee8dafa` | 本轮前有 3 个未跟踪 `.env.bak-*`（未触碰） |
| SDK Core（Go） | `D:\temp\im\workspace\aim-core-sdk` | `feat/ephemeral-lifecycle` | `5c884c8` | 干净（本轮前） |
| Android | `D:\temp\im\chat` | `fix/audit-video-http-client` | `8e2d2e6` | 干净（本轮前） |
| iOS | `D:\temp\im\chat-ios` | `feat/v27-quality` | `8065090` | 干净（本轮前） |
| Web | 云主机 `vm:/home/user/aim-web` | `fix/audit-web-seq-and-session` | `b50ffc4` | 未跟踪 `tmp-web-e2e.mjs`（用户文件，未触碰） |

未发现独立的管理后台前端工程：`aim-server/internal/api` 下只有 `admin_user.go`、`config_manager.go` 这类**管理 API**，
没有配套后台页面。因此「管理后台」在本轮按 **API + Web 承载** 评估，不新建重复系统。

基础设施：PostgreSQL（本地 `aim-postgres`，测试库 `aim-team-test-pg`）、Redis、RustFS（对象存储）、Kafka（已投入但本功能未使用）。

---

## 2. 现有身份体系

- `im_user.user_id`：对外主键，格式 `u_<UUIDv7>`（34 字符）。`u_aim_team` 是保留的非 UUIDv7 系统身份。
- `user_name`：可空、设置后全局唯一（大小写不敏感），取代历史的 `aim_id` 数字身份。
- `account_id`：账户中心（Logto/OIDC）稳定标识；`nickname` 可重复。
- 群组：`group_id = g_<UUIDv7>`。
- 单聊会话：`si_<较小 user_id>$<较大 user_id>`（AIM ID Standard 1.1 的确定性复合键，本地可推导）；
  单聊系统通知会话 `sn_*`；群会话 `g_*`/`sg_*`；普通通知 `n_*`。
- 设备：`im_device`（DeviceID）+ 登录管控（移动端/桌面/Web 各限一台）。

**结论**：官方账号不能复用 `im_user` 作为业务主体——`im_user` 承载登录、好友、设备、隐私开关等个人语义，
把组织塞进 `im_user` 会导致「一个企业账号必须占一个可登录用户」「员工离职即失去企业账号」这类结构性错误。

---

## 3. 现有 AIM Team 实现（必须先兼容，不许重建）

已存在的 AIM Team 链路：

- 系统通知发送：`internal/api/account_notify.go` 使用 `msgClient.SendMsg`，
  `MsgFrom=constant.SysMsgType`，`SendID = share.aimTeamUserID`（`u_aim_team`），
  配合 `msgprocessor.GetConversationIDBySessionType` + `convClient.CreateSingleChatConversations`，
  options 走 `msgprocessor.NewOptions()`（sendMsg / history / persistent / conversationUpdate / unreadCount / offlinePush）。
- 单聊好友校验放行：`internal/rpc/msg/verify.go` 里对 `isAimTeamServerMsg`（SendID=`u_aim_team` 且 `MsgFrom=SysMsgType`）豁免 `FriendVerify`。
- 客户端：Android/iOS/Web 均有 AIM 团队会话展示与「账号与安全」入口。

**处理方式**：AIM Team 被建模为官方账号的**平台预置实例**（`official_account_id = oa_aim_team`，
`category = PLATFORM`，`im_user_id = u_aim_team`，`verification_status = VERIFIED`，能力全开）。
没有创建第二套 AIM Team，也没有改动既有安全通知的发送路径。

---

## 4. 现有好友 / 会话 / 消息 / 通知模型

- 好友：`im_friend`（双向关系 + 申请 `im_friend_request`）；单聊发送默认要求好友关系（`FriendVerify`）。
- 会话：`im_conversation`（单聊/群聊），未读数、置顶、草稿在会话维表；`conversation_seq` 保证顺序。
- 消息：`im_message`（`client_msg_id` 幂等、`send_id`/`recv_id`/`group_id`、`msg_from`、`ex` 扩展字段、
  撤回、reaction、阅后即焚）。
- 系统通知：`u_aim_team` 代发，`msg_from=SysMsgType`。
- Push：`OfflinePushInfo` 随消息一起下发（厂商通道在 `pkg/notification`）。

---

## 5. 现有媒体与存储

- RustFS（S3 兼容）对象存储，桶名固定 `aim`（与域名解耦），统一走 `file.aimalsoapp.com` 代理。
- 媒体记录在 `im_object` 一类表中，落库的是 `object_key`，**不落短期签名 URL**。
- 表情包已完全对象存储化（`pkg/stickerlibrary` / `pkg/stickerstore`），服务端只保留清单。

**结论**：官方账号头像、内容图片、菜单图一律复用同一套对象存储与 `object_key` 语义。

---

## 6. 现有搜索与发现

- 搜索：`/user/search_by_user_name`、群/消息本地检索；没有「账号目录」概念。
- 发现页：Android `feature/discovery`（扫一扫入口，受「发现页管理」开关控制）、iOS `DiscoveryView`（扫一扫 + 我的二维码）、
  Web 侧边栏（消息 / 通讯录 / 个人资料 / 设置）。

**缺口**：没有任何「可被发现的公共实体」列表，官方账号需要新建目录型入口，而不是塞进好友搜索。

---

## 7. 现有官方账号相关代码（审计结论）

审计前**不存在**官方账号领域代码：没有 `im_official_*` 表、没有 `/official` 路由、SDK 没有 `official.*` 方法、
三端没有对应页面。仅存在可复用的模式：

| 可复用 | 位置 | 复用什么 |
| --- | --- | --- |
| 领域 API 骨架 | `internal/api/sticker.go`（40KB）+ `pkg/stickerlibrary` | `NewXxxApi(ctx, cfg)` + 内部 `pg.OpenShared` + `apiresp.GinSuccess/GinError` + `servererrs` 错误码 |
| 平台管理员判定 | `pkg/authverify.CheckAdmin(c, cfg.Share.IMAdminUserID)` | 平台级操作（审核/停用/推荐） |
| 消息代发 | `internal/api/account_notify.go` | 官方账号私聊的发送范式 |
| 单聊校验放行 | `internal/rpc/msg/verify.go` | 官方传输身份豁免好友校验 |
| 前端模块骨架 | `feature/discovery`（Android）、`Features/Sticker`（iOS） | 新 feature 模块结构 |

---

## 8. 架构缺陷与接口缺口（当时）

1. **没有组织主体**：企业/机构没有可承载的实体，员工个人账号被当成「企业的账号」。
2. **消息发送者只有个人语义**：`send_id` 只能是 `im_user`，无法表达「这是官方账号发的」。
3. **通知语义单一**：`u_aim_team` 的特判写在 `verify.go` 里，新增一个官方账号就要加一个特判。
4. **没有关注关系**：关注只能靠加好友表达，与「不被陌生人加好友」的产品原则冲突。
5. **没有内容与广播**：只有聊天消息，没有「发布→受众→触达」的内容模型；把广播实现成逐人写消息会放大消息表。
6. **没有审计**：谁能改账号、谁发了什么，全部无痕。

---

## 9. 最终架构（本轮实施）

```
            ┌───────────────────────────────┐
            │  im_official_account（业务主体）│  official_account_id = oa_<UUIDv7>
            │  category / verification /     │
            │  account_status / capabilities │
            └───────────────┬───────────────┘
                            │ im_user_id（隐藏传输身份，不可登录）
                            ▼
        ┌──────────────────────────────────────────┐
        │  既有 IM 基础设施：im_user / im_conversation / im_message  │
        └──────────────────────────────────────────┘
   成员(RBAC)      关注关系          内容            广播            审计
im_official_      im_official_   im_official_   im_official_   im_official_
account_member    account_       account_post   account_       account_audit_log
                  follower                      broadcast(+delivery)
```

关键决策（每条都有对应代码）：

1. **官方账号是独立主体**，不是 `im_user`，也不要求占用可登录账号。
   为了复用 IM 消息链路，每个官方账号在创建时自动生成一个**不可登录的传输身份**
   `im_user`（`ex = {"official_transport": "oa_..."}`），只用于 `conversation_id` 与消息收发。
2. **关注 ≠ 好友**：`im_official_account_follower` 独立表，复合主键 `(official_account_id, user_id)` 天然幂等；
   不写 `im_friend`，不影响好友数量与好友校验。
3. **权限 = 角色 × 能力 × 账号状态**：`pkg/officialaccount.Authorize` 统一判定；
   capability（`post`/`broadcast`/`direct_message`/…）与 category 分离，杜绝 `category == MEDIA` 式硬编码。
4. **广播不写聊天消息**：`im_official_account_broadcast` + `im_official_account_broadcast_delivery` 台账，
   `insert ... select ... on conflict do nothing` 保证重试幂等；`notify_key` 承载用户通知偏好语义。
5. **发送者身份由服务端决定**：`SendOfficialMessage` 校验成员+能力，写入 `MsgFrom=SysMsgType`、
   `SendID = 官方账号 im_user_id`、`Ex` 内 `sender_type=OFFICIAL_ACCOUNT` 与 `operator_user_id`；客户端无法伪造。
6. **全部关键操作写审计**：`im_official_account_audit_log` 记录账号、实际操作人、角色、目标、来源 IP/UA。

---

## 10. 数据库迁移风险与处置

| 风险 | 处置 |
| --- | --- |
| 改历史迁移 | 不修改 `0001`~`0032`，只新增 `0033_official_accounts.sql` |
| 破坏既有表 | 新表全部 `im_official_*` 前缀，只**新增**外键式关联（逻辑关联，不建跨域 FK 约束） |
| 重复执行 | 迁移全部 `if not exists` / `on conflict do nothing`；`TestMigrateEmptyDatabase` 内部连续执行两次验证 |
| 预置数据冲突 | AIM Team 用固定 `oa_aim_team` + `username=aim_team`，`on conflict do nothing` |
| 生产库误用 | 只在隔离库 `aim-team-test-pg`（127.0.0.1:55433/aim_team_test）执行，**未连接生产库** |
| 迁移后旧版本回滚 | 新表不被旧代码读写，旧版本可继续运行（向前兼容） |

二进制/迁移规模实测：空库初始化后 `tables=60 migrations=33`（基线 `tables=48 migrations=32`，新增 12 张表）。

---

## 11. 兼容性边界

- 不改变既有单聊/群聊会话 ID 规则、不改变历史消息、不改变安全通知（`u_aim_team` 仍按原路径发送）。
- 新增 `verify.go` 分支只针对「官方账号传输身份」，其它用户的 `FriendVerify` 行为不变。
- 协议只新增 `official` 命名空间，旧客户端不会收到未知字段导致的解析失败（服务端仅在新接口返回新 DTO）。

---

## 12. 审计阶段识别但本轮未实施的能力（P3）

Rich Menu、自动回复、客服工作台、开放 API/Webhook、运营统计报表：表结构（`im_official_account_menu`、
`im_official_account_auto_reply`）与能力键已预留，**没有对外 API、没有客户端页面**，不得视为已完成。