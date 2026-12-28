---
title: "AIM 官方账号平台 HTTP API"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_API.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 前缀 `/official`，全部 `POST`，无尾斜杠。统一信封 `{"errCode":0,"errMsg":"","data":{...}}`。
> 鉴权：`token` 头。除标注「平台管理员」的接口外，均要求已登录普通用户。
> 路由注册位置：`aim-server/internal/api/router.go` 的 `og := r.Group("/official")`，共 **39 个端点**。
> 请求/响应结构定义：`third_party/aim-protocol/official/official.go`（Server 与 SDK Core 各一份，字段完全一致）。

---

## 1. 账号与发现（10）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 1 | `/accounts` | `ListAccountsReq{keyword,category,verified_only,recommended,page,page_size}` | `ListAccountsResp{total,accounts,page,page_size}` | 登录用户 |
| 2 | `/account/detail` | `GetAccountReq{official_account_id \| username \| im_user_id}` | `AccountDetail` | 登录用户 |
| 3 | `/account/resolve` | `{im_user_id}` | `AccountSummary` | 登录用户（消息渲染用） |
| 4 | `/account/create` | `CreateAccountReq{username,name,avatar_url,description,category,owner_type,owner_id,owner_name}` | `AccountDetail` | 平台管理员 |
| 5 | `/account/update` | `UpdateAccountReq{official_account_id,name,avatar_url,description,category}` | `AccountDetail` | `account.update` |
| 6 | `/account/follow` | `{official_account_id}` | `FollowResp{following,follower_count}` | 登录用户（幂等） |
| 7 | `/account/unfollow` | `{official_account_id}` | `FollowResp` | 登录用户（幂等） |
| 8 | `/account/notify` | `{official_account_id,policy{post,activity,marketing,announcement}}` | `{policy}` | 关注者 |
| 9 | `/account/following` | `{page,page_size}` | `ListAccountsResp` | 登录用户 |
| 10 | `/account/audit` | `{official_account_id,page,page_size}` | `ListAuditLogsResp{total,logs}` | `account.read` |

说明：
- `/accounts` 只返回 `account_status='ACTIVE'`；`category` 为空表示全部；`keyword` 匹配 username/name。
- `AccountDetail` = `AccountSummary` + `owner_type/owner_name/capabilities/verified_at/verification_expires_at/my_role/my_permissions/notify_policy/created_at`。
  `my_role`/`my_permissions` 为空表示当前用户不是成员——客户端据此隐藏运营入口（服务端仍会二次判权）。

---

## 2. 认证（4）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 11 | `/account/verify/apply` | `ApplyVerificationReq{official_account_id,legal_name,contact_name,contact_phone,contact_email,documents[]}` | `VerificationInfo` | `account.verify.submit` |
| 12 | `/account/verify/info` | `{official_account_id}` | `VerificationInfo` | `account.read` |
| 13 | `/account/verify/history` | `{official_account_id}` | `VerificationHistoryResp{records}` | `account.read` |
| 14 | `/admin/verify/review` | `AdminReviewVerificationReq{verification_id,approve,reason,valid_days}` | `{status}` | **平台管理员** |

- `documents` 只接受对象存储 `object_key` / `asset_id`，不接受外链与签名 URL。
- 审核通过写 `VERIFIED` + `valid_until`；驳回写 `REJECTED` + `reason`；两者都落 `_verification_record`。
- 非法跃迁返回 `illegal_verification_transition`。

---

## 3. 成员与所有权（6）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 15 | `/account/members` | `{official_account_id}` | `ListMembersResp{members}` | `member.read` |
| 16 | `/account/member/add` | `AddMemberReq{official_account_id,user_id,role}` | `{status}` | `member.manage` |
| 17 | `/account/member/update` | `UpdateMemberReq{official_account_id,user_id,role}` | `{status}` | `member.manage` |
| 18 | `/account/member/remove` | `RemoveMemberReq{official_account_id,user_id}` | `{status}` | `member.manage` |
| 19 | `/account/member/transfer` | `TransferOwnerReq{official_account_id,new_owner_user_id}` | `{status}` | `member.owner_transfer`（仅 OWNER） |
| 20 | `/account/open_chat` | `OpenConversationReq{official_account_id}` | `OpenConversationResp{official_account_id,im_user_id,conversation_id}` | 关注者 + `direct_message` |

- 撤销成员为 `status=REVOKED`，立即失效（不删行、保留审计）。
- 转让所有权：`new_owner` 必须已是成员；原 OWNER 降为 ADMIN，事务内完成。

---

## 4. 内容（8）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 21 | `/post/create` | `CreatePostReq{official_account_id,title,summary,body,content_type,media[],visibility,publish}` | `{post_id,status}` | `post.write` |
| 22 | `/post/update` | `UpdatePostReq{post_id,title,summary,body,content_type,media[],visibility}` | `{status}` | `post.write` |
| 23 | `/post/publish` | `PostActionReq{post_id}` | `{status:"PUBLISHED"}` | `post.publish` |
| 24 | `/post/withdraw` | `PostActionReq{post_id}` | `{status:"WITHDRAWN"}` | `post.publish` |
| 25 | `/post/delete` | `PostActionReq{post_id}` | `{status:"DELETED"}` | `post.write` |
| 26 | `/post/list` | `ListPostsReq{official_account_id,page,page_size,include_drafts}` | `ListPostsResp{total,posts,page,page_size}` | 公开：仅 PUBLISHED；`include_drafts` 需 `post.read` |
| 27 | `/post/detail` | `GetPostReq{post_id}` | `Post` | 草稿需 `post.read` |
| 28 | `/post/report` | `ReportReq{official_account_id,post_id,reason,detail}` | `{report_id}` | 登录用户（同内容限一次） |

- `content_type ∈ {TEXT, IMAGE, VIDEO, ARTICLE, ANNOUNCEMENT, ACTIVITY}`；`visibility ∈ {PUBLIC, FOLLOWERS}`。
- `media[]` 元素为 `MediaRef{asset_id,object_key,type,width,height,duration_ms}`。
- `ANNOUNCEMENT` 的通知不受用户营销开关影响。
- `delete` 为软删（`status=DELETED`），保留行以便审计与举报追溯。

---

## 5. 信息流与广播（6）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 29 | `/feed` | `{page,page_size}` | `ListPostsResp` | 登录用户（关注账号的 PUBLISHED 内容） |
| 30 | `/broadcast/create` | `CreateBroadcastReq{official_account_id,post_id}` | `{broadcast_id,status:"DRAFT"}` | `broadcast.write` + 能力 |
| 31 | `/broadcast/preview` | `BroadcastActionReq{broadcast_id}` | `PreviewBroadcastResp{total_targets,sample}` | `broadcast.write` |
| 32 | `/broadcast/start` | `BroadcastActionReq{broadcast_id}` | `{status:"DONE",delivered,notify_key}`；重复调用 `{status:"DONE",idempotent:true}` | `broadcast.publish` + 能力 |
| 33 | `/broadcast/cancel` | `BroadcastActionReq{broadcast_id}` | `{status:"CANCELED"}` | `broadcast.write` |
| 34 | `/broadcast/list` | `{official_account_id,page,page_size}` | `ListBroadcastsResp{broadcasts}` | `account.read` |

- `preview` 的 `total_targets` 与 `start` 的 `delivered` 使用同一受众条件（关注者 + `notify_policy[notify_key]`），
  集成测试验证：关闭 `marketing` 后 `announcement` 仍 `total_targets=1`。
- `start` 不写任何 IM 消息，只写 `_broadcast_delivery` 台账。

---

## 6. 私聊消息（1）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 35 | `/account/message/send` | `SendOfficialMessageReq{official_account_id,to_user_id,text}` | `SendOfficialMessageResp{client_msg_id,conversation_id,sent_at}` | `message.reply` + `direct_message` 能力 |

服务端行为：校验成员→校验能力→以官方账号 `im_user_id` 代发（`MsgFrom=SysMsgType`），
`Ex` 写入 `sender_type=OFFICIAL_ACCOUNT`、`official_account_id`、`operator_user_id`。
客户端传入的任何发送者字段被忽略。

---

## 7. 平台管理（3）

| # | 路径 | 请求 | 返回 data | 权限 |
| --- | --- | --- | --- | --- |
| 36 | `/admin/verify/list` | `{status,page,page_size}` | `{total,items}` | **平台管理员** |
| 37 | `/admin/account/action` | `{official_account_id,action,payload}` | `{status}` | **平台管理员** |
| 38 | `/admin/reports` | `{status,page,page_size}` | `{total,items}` | **平台管理员** |
| 39 | `/admin/report/handle` | `{report_id,action,note}` | `{status}` | **平台管理员** |

`/admin/account/action` 支持的 `action`：
`DISABLE`（下架运营）、`ENABLE`、`RECOMMEND`（设置推荐+权重）、`SET_CAPABILITIES`（能力开关）、
`REVOKE_VERIFICATION`（撤销认证）。
平台管理员判定复用 `authverify.CheckAdmin(c, cfg.Share.IMAdminUserID)`，与官方账号 OWNER 权限**完全隔离**。

---

## 8. 错误约定

| errCode / 领域码 | 含义 | 客户端处理 |
| --- | --- | --- |
| 0 | 成功 | — |
| 1004 | 账号/内容不存在 | 提示并返回上一页 |
| `forbidden` | 非成员或角色无权限 | 隐藏入口（不应出现） |
| `capability_denied` | 账号未开通该能力 | 隐藏对应按钮 |
| `account_disabled` | 账号已停用 | 展示停用态 |
| `member_revoked` | 成员资格已撤销 | 清理本地运营态 |
| `illegal_verification_transition` | 认证状态非法 | 刷新详情 |
| 1951（SDK） | 参数非法 | 表单校验提示 |

---

## 9. 与 SDK 的对应关系

SDK 统一方法 → 上述路径（`client/im_official.go` 内部映射，客户端不感知）：

`official.accounts→/accounts`、`official.account.get→/account/detail`、`official.account.resolve→/account/resolve`、
`official.follow→/account/follow`、`official.unfollow→/account/unfollow`、`official.notify→/account/notify`、
`official.following→/account/following`、`official.chat.open→/account/open_chat`、
`official.message.send→/account/message/send`、`official.feed→/feed`、`official.posts→/post/list`、
`official.post.get→/post/detail`、`official.post.create→/post/create`、`official.post.publish→/post/publish`、
`official.post.withdraw→/post/withdraw`、`official.broadcast.create→/broadcast/create`、
`official.broadcast.preview→/broadcast/preview`、`official.broadcast.start→/broadcast/start`、`official.post.report→/post/report`。