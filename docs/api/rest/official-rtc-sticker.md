---
title: "REST API 参考（官方账号 / RTC / Sticker / Reaction / 阅后即焚）"
description: "官方账号、RTC、表情、Reaction 与阅后即焚的 REST 路径、口径与客户端证据状态"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# REST API 参考（官方账号 / RTC / Sticker / Reaction / 阅后即焚）

> Server 路径与数量以 `router.go` 和路由全表为准；客户端接入状态按代码入口、工作区 dirty 与构建验证证据分级。

## 1. 官方账号 `/official`（43 个，实际路由）

账号与身份：`/official/accounts`、`/official/account/detail`、`/official/account/resolve`（仅接受 `im_user_id`）、`/official/account/create`、`/official/account/update`、`/official/account/audit`。
关注与消息：`follow`、`unfollow`、`notify`、`following`、`open_chat`、`message/send`。
认证与成员：`verify/apply|info|history`、`members`、`member/add|update|remove|transfer`。
内容与信息流：`post/create|update|publish|withdraw|delete|list|detail|report|schedule|cancel_schedule`、`feed`。
广播：`broadcast/create|preview|start|cancel|list`。
管理端：`/official/admin/verify/list|review`、`account/action`、`reports`、`report/handle`、`posts`、`post/review`。

限流错误码 `1952`；参数错误 `1951`；审核待处理 `1953`。详细路径以 [路由全表](./route-table) 为准。

### 1.1 客户端状态（如实标注）

| 端 | 状态 | 证据/限制 |
| --- | --- | --- |
| Server | IMPLEMENTED | `router.go` 43 条 + 迁移 `0033`–`0036` |
| SDK Core | IMPLEMENTED（代码与 golden） | `aim_sdk/official.go`、golden 165/152；本轮未在 Windows 重新执行完整 `go test` |
| Android | PARTIAL | 代码入口与本地 AAR 存在；本轮未重新构建/真机复验 |
| iOS | PARTIAL | 工作区存在未提交 `ChatIOS/Features/Official/` 等修改；未 Xcode 编译验证 |
| Web | PARTIAL | 工作区 dirty，`src/features/official/` 未提交；线上 WASM build-info 指向旧提交 |

## 2. RTC `/rtc`（21 个）

单聊：`/start_call`、`/accept_call`、`/reject_call`、`/cancel_call`、`/end_call`、`/get_call_state`、`/get_incoming_calls`、`/get_token`（8）。
群聊：`/group/start_call|invite|accept_call|reject_call|join_call|leave_call|end_call|remove_member|get_call_state|get_participants|get_incoming_calls|report_connection`（12）。
回调：`/webhook/livekit`（1）。`RTC_LIVEKITURL=wss://rtc.aim.alsoapp.com` 仅信令；媒体网络验证状态见 [RTC 架构](../../architecture/rtc-architecture)（PARTIAL/NOT_VERIFIED）。

## 3. 表情 `/sticker`（15 个）

市场：`/packs`、`/pack/detail`、`/updates`；我的：`/user/packs`、`/user/add_pack`、`/user/remove_pack`、`/user/reorder_packs`；收藏：`/favorites`、`/favorite/add`、`/favorite/remove`；最近：`/recent`、`/recent/report`；素材/自定义：`/asset_url`、`/custom/create`、`GET /file/*path`。

## 4. Reaction `/msg/reaction`（3 个）

`/add`、`/remove`、`/list`；属于 `/msg` 一级前缀 27 条之内。

## 5. 阅后即焚 `/msg/ephemeral`（6 个）

| 路径 | 用途 |
| --- | --- |
| `/get_policy`、`/set_policy` | 会话级生命周期策略 |
| `/read` | 标记已读（计时/次数起点） |
| `/get_status` | 查询消息生命周期状态 |
| `/open_view_once` | 打开一次性查看（仅一次成功） |
| `/view_once_status` | 查询一次性查看状态 |

语义：服务端权威；销毁后内容不可恢复；客户端本地库与缓存必须清理。

## 6. 相关文档

[REST 核心接口](./core) · [官方账号架构](../../architecture/official-account) · [阅后即焚架构](../../architecture/ephemeral-message) · [RTC 架构](../../architecture/rtc-architecture)
