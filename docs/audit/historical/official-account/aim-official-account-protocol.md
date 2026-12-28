---
title: "AIM 官方账号平台协议说明（SDK Core ↔ Server）"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_PROTOCOL.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 目标：多端只承认一套业务语义。Android / iOS / Web 一律通过 SDK Core 暴露的**统一方法名**访问，
> 不得各自拼 REST 路径或自行实现业务规则（Web 端在本轮的例外见第 7 节，属**已知偏差**）。

---

## 1. 传输与序列化约定（沿用 AIM 既有规范）

- HTTP：`POST`，`Content-Type: application/json`，路径前缀 `/official`，**不带尾斜杠**
  （AIM 全端 REST 风格已定案，不改 Django 风格）。
- 统一响应信封：`{"errCode":0,"errMsg":"","data":{...}}`；`errCode != 0` 为业务错误。
- 鉴权：`token` 头（与其它 AIM 接口一致）。
- JSON 字段：服务端 DTO 为 **snake_case**（`official_account_id`、`page_size`）；SDK 统一方法层对部分参数使用
  camelCase（`officialAccountID`、`postID`、`broadcastID`），见第 4 节参数表。
- 时间：毫秒时间戳（int64），空值为 0。
- ID：`oa_/po_/bc_/vf_/vr_/al_/rp_` + UUIDv7；AIM Team 固定 `oa_aim_team`。

---

## 2. 统一方法表（bindings/unified/official.go，共 19 个）

| 统一方法 | 请求参数 | 返回 data |
| --- | --- | --- |
| `official.accounts` | `ListAccountsReq{keyword,category,verified_only,recommended_only,page,page_size}` | `ListAccountsResp{total,accounts,page,page_size}` |
| `official.account.get` | `GetAccountReq{official_account_id}` | `AccountDetail` |
| `official.account.resolve` | `{imUserID}` | `AccountSummary`（`im_user_id → 官方身份`，用于消息渲染） |
| `official.follow` | `{officialAccountID}` | `FollowResp{following:true,follower_count}` |
| `official.unfollow` | `{officialAccountID}` | `FollowResp{following:false,follower_count}` |
| `official.notify` | `{officialAccountID,policy{post,activity,marketing,announcement}}` | `{policy}` |
| `official.following` | `{page,pageSize}` | `ListAccountsResp` |
| `official.chat.open` | `{officialAccountID}` | `OpenConversationResp{official_account_id,im_user_id,conversation_id}` |
| `official.message.send` | `SendOfficialMessageReq{official_account_id,send_id,recv_id,group_id?,content,content_type?,ex?}` | `{client_msg_id,server_msg_id,conversation_id,send_time}` |
| `official.feed` | `{page,pageSize}` | `ListPostsResp` |
| `official.posts` | `ListPostsReq{official_account_id,page,page_size,include_drafts}` | `ListPostsResp{total,posts,page,page_size}` |
| `official.post.get` | `{postID}` | `Post` |
| `official.post.create` | `CreatePostReq{official_account_id,title,summary,body,content_type,media,visibility,publish}` | `{postID}` |
| `official.post.publish` | `{postID}` | `{status:"PUBLISHED"}` |
| `official.post.withdraw` | `{postID}` | `{status:"WITHDRAWN"}` |
| `official.broadcast.create` | `{officialAccountID,postID}` | `{broadcastID}` |
| `official.broadcast.preview` | `{broadcastID}` | `PreviewBroadcastResp{total_targets,sample}` |
| `official.broadcast.start` | `{broadcastID}` | `StartBroadcastResp{status,delivered?,notify_key?,idempotent?}` |
| `official.post.report` | `{postID,reason,detail}` | `{reportID}` |

参数解析宽容：`decodeOfficialArgs` 接受空串 / `{}` / `null` 作为零值，避免客户端为全默认参数传参。

---

## 3. 分发链路（同一条链路三端共用）

```
Kotlin  AIMCore.callRaw(method,argsJSON)          （AIMCore.kt）
Swift   AIMSDKBackend.callRaw → capi 同一入口
   │
   ├─ JNI  libaim_jni.so  →  C ABI  aim_unified_call（capi/unified.go）
   │
   ├─ Core.Call（bindings/unified/core.go）
   │     └─ dispatchOfficial(ctx, cli, method, argsJSON)   ← 本功能新增，置于 dispatch 开头
   │           命中 → 走 client.IM().XxxOfficial...
   │           未命中 → handled=false，原样交回主 dispatch（旧方法零影响）
   │
   └─ client/im_official.go  →  HttpApi  →  POST /official/*
```

Legacy 兼容路径（`aim_sdk.Invoke` 字符串方法名）另注册 16 条：
`aim_sdk/official.go` + `aim_sdk/zz_invoke_registry.go`（手写追加，**生成器未重跑**，见实施报告）。

---

## 4. 错误码

| 场景 | SDK 错误码 | 说明 |
| --- | --- | --- |
| 参数非法（含非法 ID、非法 username） | `1951`（`CodeOfficialInvalidArgument`） | 客户端提示「参数不合法」 |
| 账号不存在 | 服务端 `1004` / `invalid_argument` | 统一映射 |
| 无权限 / 非成员 / 能力未开通 | `forbidden` / `capability_denied` | 服务端 `pkg/officialaccount` 领域错误 |
| 账号被停用 | `account_disabled` | 停用后所有运营动作拒绝 |
| 成员已被撤销 | `member_revoked` | 撤销即时生效 |
| 认证状态非法跃迁 | `illegal_verification_transition` | 客户端不得自行改状态 |
| 未知方法 | `unknown_method` | 方法名未注册 |

客户端不得根据 errMsg 文案做分支，只认 errCode / 领域错误码。

---

## 5. 关键协议语义（跨端必须一致）

### 5.1 关注
- `official.follow` 幂等：重复调用 `following=true`，`follower_count` 不重复累加。
- 关注**不产生**好友关系，不写 `im_friend`，不影响单聊 `FriendVerify`。
- 取消关注保留历史会话与历史消息，仅停发后续普通运营广播。

### 5.2 官方私聊
- `official.chat.open` 返回 `conversation_id`（`si_<小>$<大>`，一侧为官方传输身份 `u_*`）。
- 发送：普通用户走既有 `im.sendText`（好友校验被官方传输身份豁免），
  运营方回复走 `official.message.send`（服务端校验成员+`message.reply`+`direct_message`）。
- 官方消息的 `MsgFrom = SysMsgType`，`SendID = 官方账号 im_user_id`，
  `Ex = {"sender_type":"OFFICIAL_ACCOUNT","official_account_id":"oa_...","operator_user_id":"u_..."}`。
  客户端展示身份用 `official.account.resolve` 解析，**不信任客户端自带的 sender_type**。
- 普通用户伪造：请求里塞 `sender_type` / 改 `send_id` 一律无效——服务端以 token 身份 + 成员关系决定发送者。

### 5.3 内容与广播
- 内容状态机：`DRAFT → PUBLISHED → WITHDRAWN`，`DELETED` 为软删；`SCHEDULED` 已定义但**无调度器**。
- 广播：`create(DRAFT) → preview(受众数) → start(落投递台账)`；`start` 幂等，重复调用返回 `idempotent:true`。
- 广播**不写任何 `im_message`**，仅在 `im_official_account_broadcast_delivery` 落台账，
  并给出 `notify_key`（`post`/`activity`/`marketing`/`announcement`）供通知层消费。
- `ANNOUNCEMENT` 类通知不受 `marketing` 开关限制（安全/重要公告必须可达）。

### 5.4 多端状态
- 关注状态、通知偏好以服务端为准，客户端拉取后本地缓存仅作展示。
- 断线重连后由 `official.following` / `official.account.get` 重新对齐，不做增量同步（本轮无事件推送）。

---

## 6. 兼容性

- 新增独立命名空间 `official.*`，不修改任何既有方法签名与 DTO。
- 服务端仅在 `/official/*` 返回新 DTO，旧客户端不会收到未知结构。
- `verify.go` 新增分支仅对「官方传输身份」放行，其它用户行为不变。
- 旧 AAR/XCFramework 调 `official.*` 会得到 `unknown_method`（可安全降级为隐藏入口）。

---

## 7. 已知偏差（必须在验收时计入）

1. **Web 端未走统一方法层**：`public/sdk/aim.wasm` 是官方账号之前的产物，未含 `official.*` 导出，
   且本轮 Windows↔云主机无文件通道无法重建。Web 采用与「表情素材」同款的 REST 直连
   （`src/utils/officialApi.ts` → `/official/*`），DTO/错误码/分页与 SDK 完全一致。
   这只影响「实现路径」，不影响协议契约；后续 wasm 重建后应切回 `aimClient`。
2. **无事件推送**：官方账号没有 `official.*` 的 WebSocket 事件（如关注数变化、内容发布通知），
   客户端依靠主动拉取。P2 的「通知事件」尚未落地。
3. `aim_sdk/zz_invoke_registry.go` 为手写追加，未重跑代码生成器；后续跑生成器需确认不覆盖。