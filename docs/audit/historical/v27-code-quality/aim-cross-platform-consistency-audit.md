---
title: "AIM 跨平台协议一致性审计"
description: "范围：Server（/official 等 REST + WS）→ SDK Core（ABI 分发）→ Android / iOS / Web 方法：逐字段对读 **服务端 handler 返回体**、**SDK 协议结构 tag**、**SDK ABI 手写包装**、**客户端"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_CROSS_PLATFORM_CONSISTENCY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


范围：Server（`/official` 等 REST + WS）→ SDK Core（ABI 分发）→ Android / iOS / Web
方法：逐字段对读 **服务端 handler 返回体**、**SDK 协议结构 tag**、**SDK ABI 手写包装**、**客户端实际读写键名**。

---

## 1. 官方账号链路：逐字段核对结果（本轮实测）

| 方法 | 服务端返回/入参 | SDK 期望 | Android | iOS | 结论 |
| --- | --- | --- | --- | --- | --- |
| `official.accounts` | `keyword/category/verified_only/recommended/page/page_size` | `pbofficial.ListAccountsReq`（snake） | 同 | 同 | ✅ 一致 |
| `official.account.get` | `official_account_id` / `username` / `im_user_id` 三选一 | `GetAccountReq` | 传 `official_account_id` | 同 | ✅ 一致 |
| `official.account.resolve` | `im_user_id` | 手写结构 `imUserID` | 一致 | — | ✅（注意：**只能用 im_user_id 解析**，传 username 会返回 `im_user_id is required`，这是本轮踩到过的真实坑） |
| `official.follow` / `unfollow` | — | 手写 `officialAccountID` | 同 | 同 | ✅ 一致 |
| `official.chat.open` | 返回 `conversation_id` | `OpenConversationResp` | 读 `conversation_id` | 同 | ✅ 一致 |
| `official.posts` | `official_account_id/include_drafts/page/page_size` | `ListPostsReq` | 同 | 同 | ✅ 一致 |
| `official.post.get` | `postID`（分发层）→ `GetPostReq.post_id`（协议层） | 两层各司其职 | 传 `postID` | 同 | ✅ 一致 |
| `official.post.create` | 返回 `{"post_id": ...}` | 分发层包成 `{"postID": ...}` | 读 `postID` | 同 | ✅ 一致 |
| `official.broadcast.create` | 返回 `{"broadcast_id": ...}` | 分发层包成 `{"broadcastID": ...}` | 读 `broadcastID` | 同 | ✅ 一致 |
| `official.broadcast.preview` | `total_targets` | `PreviewBroadcastResp` | 读 `total_targets` | 同 | ✅ 一致 |
| `official.broadcast.start` | `delivered/queued/failed/skipped/status/push_enabled` | 透传 map | 读 `delivered` | 同 | ✅ 一致 |

**结论：官方账号链路没有跨端字段错位。** 曾怀疑的 3 处（postID / broadcastID / delivered）经核对为**误报**，未改代码。

### 但存在一条隐性约定（必须写进协议文档）

SDK ABI 层有**两套命名**：

- 「单值结果」包装成 **camelCase**：`{"postID": ...}`、`{"broadcastID": ...}`
- 「协议结构」直接透出 **snake_case**：`total_targets`、`official_account_id`、`conversation_id`

客户端目前都按这个约定写死。**任何一侧改名都会静默取到空串**（`optString`/`as? String` 不报错），表现为「广播失败」「会话 ID 为空」这类难查的运行时问题。建议：

1. 在 `AIM_OFFICIAL_ACCOUNT_PROTOCOL.md` 增加一节「ABI 字段名约定」；
2. 下一轮补一条**契约测试**：SDK 侧固定输出、客户端侧断言非空。

---

## 2. 错误码一致性

| 错误码 | 含义 | 服务端 | SDK | 客户端 |
| --- | --- | --- | --- | --- |
| 1951 | `OfficialInvalidArgumentError` | ✅ | 透传 | 展示原始信息 |
| 1952 | `OfficialRateLimitedError` | ✅（限流命中） | 透传 | 展示「操作过于频繁」 |
| 1953 | `OfficialModerationPendingError` | ✅（待审核） | 透传 | 展示「待审核」 |

未发现同一错误在不同端有不同语义。**限流 1952 的端到端命中本轮未验证**（需要接 Redis 的运行实例）。

---

## 3. ID / 时间 / 分页

| 项 | 约定 | 本轮核对 |
| --- | --- | --- |
| 用户/群/会话/消息主键 | UUIDv7，业务前缀（`u_`/`oa_`/`bc_`/`po_`/`vr_`…） | ✅ 官方账号新增表全部用 `idgen.NewWithPrefix` |
| `seq` | DB BIGINT，API/JSON/WS 统一字符串 | 未在本轮改动；属既有约定 |
| 时间 | 毫秒时间戳（int64）+ 服务端 `timestamptz` | 官方账号返回体用 `UnixMilli()`，客户端按数字解析 ✅ |
| 分页 | `page` / `page_size`（请求），`total` / `page` / `page_size`（响应） | ✅ 官方账号链路一致 |

> `seq` 一项本轮没有逐端抽样验证，因此只标注「既有约定，未复核」，不计入通过项。

---

## 4. 状态机一致性（官方账号）

| 状态 | 服务端权威判定 | 客户端行为 |
| --- | --- | --- |
| `account_status = ACTIVE/SUSPENDED/DISABLED` | 广播投递前二次校验，非 ACTIVE → 剩余投递 SKIPPED + 广播 CANCELED | 展示禁用态，隐藏发布入口 |
| `verification_status = VERIFIED/EXPIRED/…` | cron `expireOfficialVerifications` 权威置 EXPIRED，并收回 `broadcast` 能力 | 展示「认证已过期」 |
| `post.status = DRAFT/SCHEDULED/PUBLISHED/WITHDRAWN/DELETED` | cron `publishOfficialScheduledPosts` 到点推进，并二次校验账号能力与审核状态 | 按状态渲染，草稿仅成员可见 |
| `delivery.status` | 本轮新增 `SENDING` 在途态（见 Server 审计 Q1） | 客户端不感知（内部状态） |

**一致性风险**：客户端的「关注状态」是本地乐观更新的，最终以服务端 `following` 字段为准；Android/iOS 在关注后会重新拉详情，Web 依赖 React Query 失效重取 —— 三端策略不同但结果一致，属可接受差异。

---

## 5. 结论

- 官方账号全链路 **11 个方法逐字段核对无错位**，错误码语义统一。
- 唯一实质隐患是「ABI camelCase / 协议 snake_case 双约定」缺少契约测试兜底，已给出具体补齐方案。
- `seq`、WS 事件载荷、Token 刷新三类跨端约定本轮**未抽样**，不标记通过。