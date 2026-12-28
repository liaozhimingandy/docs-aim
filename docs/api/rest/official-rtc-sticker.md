---
title: "REST API 参考（官方账号 / RTC / Sticker / Reaction / 阅后即焚）"
description: "/account/verify/apply、/account/verify/info、/account/verify/history； /account/members、/account/member/add、/account/member/update、/account/mem"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "api/REST_API_OFFICIAL_RTC_STICKER.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（Server）；客户端接入状态见各节标注
> 适用范围：官方账号开发、通话联调、表情与互动开发
> 最后更新时间：2026-12-28

## 1. 官方账号 `/official`（43 个，全部 POST）

### 1.1 账号与身份

| 路径 | 用途 | 关键入参 |
| --- | --- | --- |
| `/official/accounts` | 官方账号列表（推荐/热门/最新，支持分类） | `category`、分页 |
| `/official/account/detail` | 详情 | `official_account_id` \| `username` \| `im_user_id` 三选一 |
| `/official/account/resolve` | 身份解析 | **仅接受 `im_user_id`**（传 `username` 返回 `im_user_id is required`） |
| `/official/account/create` | 创建官方账号 | `name`、`username`、`category` |
| `/official/account/update` | 更新资料 | 账号 ID + 可改字段 |
| `/official/account/audit` | 审计日志查询 | 账号 ID、分页 |

### 1.2 关注与消息

| 路径 | 用途 | 关键入参 |
| --- | --- | --- |
| `/official/account/follow` | 关注 | 账号 ID |
| `/official/account/unfollow` | 取关（并把该用户 PENDING 投递置 SKIPPED） | 账号 ID |
| `/official/account/notify` | 通知策略（接收模式） | 账号 ID + 策略 |
| `/official/account/following` | 我的关注列表 | 分页 |
| `/official/account/open_chat` | 打开/创建与官方账号的会话 | 账号 ID |
| `/official/account/message/send` | 向官方账号发消息 | 账号 ID + 消息体；限流 60/min |

### 1.3 认证（蓝 V）与成员

`/account/verify/apply`、`/account/verify/info`、`/account/verify/history`；
`/account/members`、`/account/member/add`、`/account/member/update`、`/account/member/remove`、`/account/member/transfer`。

成员角色含 OWNER；`0035` 迁移为内置账号写入 OWNER 行。

### 1.4 内容（post）与信息流

`/post/create`、`/post/update`、`/post/publish`、`/post/withdraw`、`/post/delete`、`/post/list`、`/post/detail`、`/post/report`、`/post/schedule`、`/post/cancel_schedule`、`/feed`。

发布链路：草稿 → 审核（`/admin/post/review`）→ 发布；定时发布由 cron 每分钟执行。限流：创建 30/h、发布 60/h。

### 1.5 广播

`/broadcast/create`（10/h）、`/broadcast/preview`（返回 `total_targets`）、`/broadcast/start`（10/h）、`/broadcast/cancel`、`/broadcast/list`。

```json
// POST /official/broadcast/preview
{ "official_account_id": "oa_aim_team" }
// 响应
{ "errCode": 0, "data": { "total_targets": 1280, "estimated_batches": 13 } }
```

### 1.6 管理端

`/admin/verify/list`、`/admin/verify/review`、`/admin/account/action`、`/admin/reports`、`/admin/report/handle`、`/admin/posts`、`/admin/post/review`。

### 1.7 错误码与限流

`1951` 参数非法、`1952` 限流、`1953` 审核未通过。限流作用域与默认值见 [../architecture/OFFICIAL_ACCOUNT_AND_EPHEMERAL_ARCHITECTURE.md](../../architecture/ephemeral-message) §4，env 覆盖 `AIM_OA_RL_<SCOPE>_LIMIT/_WINDOW`。

### 1.8 客户端状态

| 端 | 状态 |
| --- | --- |
| Server | IMPLEMENTED |
| SDK Core | IMPLEMENTED（16 个导出 API） |
| Android | IMPLEMENTED |
| Web | IMPLEMENTED |
| iOS | PARTIAL（`OfficialModels.swift`、`OfficialStore.swift`、`OfficialViews.swift` 存在，未编译验证） |

## 2. RTC `/rtc`（21 个）

| 分组 | 路径 |
| --- | --- |
| 单聊 | `/start_call`、`/accept_call`、`/reject_call`、`/cancel_call`、`/end_call`、`/get_call_state`、`/get_incoming_calls`、`/get_token` |
| 群聊 | `/group/start_call`、`/group/invite`、`/group/accept_call`、`/group/reject_call`、`/group/join_call`、`/group/leave_call`、`/group/end_call`、`/group/remove_member`、`/group/get_call_state`、`/group/get_participants`、`/group/get_incoming_calls`、`/group/report_connection` |
| 回调 | `/webhook/livekit`（LiveKit → AIM，JWT 校验） |

```json
// POST /rtc/start_call
{ "userID": "u_...0002", "mediaType": "audio" }
// 响应
{ "errCode": 0, "data": { "callID": "c_01J...", "room": "aim-c_01J...", "token": "<LIVEKIT_TOKEN>", "url": "wss://rtc.aim.alsoapp.com" } }
```

限制：群通话上限 9（audio/video 各自配置）；Token TTL 600s；振铃 45s；`/rtc/webhook/livekit` 单请求上限 1MiB、处理超时 5s。

## 3. 表情 `/sticker`（15 个）

| 路径 | 用途 |
| --- | --- |
| `/packs`、`/pack/detail`、`/updates` | 市场：列表、详情、增量更新 |
| `/user/packs`、`/user/add_pack`、`/user/remove_pack`、`/user/reorder_packs` | 我的表情包：查询、安装、卸载、排序 |
| `/favorites`、`/favorite/add`、`/favorite/remove` | 收藏 |
| `/recent`、`/recent/report` | 最近使用 |
| `/asset_url` | 取素材地址（对象存储） |
| `/custom/create` | 自定义表情上传 |
| `GET /file/*path` | 素材读取（catch-all，不能带尾斜杠） |

素材永久保存，客户端须预下载并本地持久化，离线保持动图。

## 4. Reaction `/msg/reaction`（3 个）

`/add`、`/remove`、`/list`。入参含 `conversationID`、消息标识、`reaction`（emoji/短码）。本轮仅调整 Android UI，未扩大改动范围。

## 5. 阅后即焚 `/msg/ephemeral`（7 个）

| 路径 | 用途 |
| --- | --- |
| `/get_policy`、`/set_policy` | 会话级生命周期策略 |
| `/read` | 标记已读（计时/次数起点） |
| `/get_status` | 查询消息生命周期状态 |
| `/open_view_once` | 打开一次性查看（仅一次成功） |
| `/view_once_status` | 查询一次性查看状态 |

语义：服务端权威；销毁后内容不可恢复；客户端缓存必须同步清理。

## 6. 示例：官方账号关注

```bash
curl -sS -X POST https://api.aim.alsoapp.com/official/account/follow \
  -H 'Content-Type: application/json' -H 'token: <ACCESS_TOKEN>' \
  -d '{"official_account_id":"oa_aim_security"}'
```

```json
{ "errCode": 0, "data": { "official_account_id": "oa_aim_security", "following": true } }
```

## 7. 相关文档

[REST_API_CORE.md](./core) · [../architecture/OFFICIAL_ACCOUNT_AND_EPHEMERAL_ARCHITECTURE.md](../../architecture/ephemeral-message) · [../architecture/RTC_ARCHITECTURE.md](../../architecture/rtc-architecture)