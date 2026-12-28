---
title: "REST API 参考（核心模块）"
description: "通用约定见 API_OVERVIEW.md。下表 认证 列：T=需 token，A=需管理员，-=匿名可调。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "api/REST_API_CORE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（路径与分组 100% 来自 `internal/api/router.go`；关键字段经代码核对）
> 适用范围：客户端/脚本开发；完整字段以 `third_party/aim-protocol` DTO 为准
> 最后更新时间：2026-12-28

通用约定见 [API_OVERVIEW.md](../overview)。下表 `认证` 列：`T`=需 token，`A`=需管理员，`-`=匿名可调。

## 1. 认证、二维码、设备、设置

| 方法 | 路径 | 用途 | 认证 | 关键入参 |
| --- | --- | --- | --- | --- |
| POST | `/auth/logto/exchange` | Logto token 换 AIM token | - | `logtoToken` |
| POST | `/auth/token/refresh` | 刷新 accessToken | - | `refreshToken` |
| POST | `/auth/get_user_token` | 取用户 token（内部/兼容） | T | `platformID`、`userID` |
| POST | `/auth/get_admin_token` | 管理员 token | A | `userID`、`platformID` |
| POST | `/auth/parse_token` | 解析 token 内容 | T | `token` |
| POST | `/auth/force_logout` | 强制下线指定用户 | A | `userID`、`platformID` |
| POST | `/auth/qr/create` | 创建扫码登录票据 | - | `platform`、`deviceID` |
| POST | `/auth/qr/poll` | 轮询票据状态 | - | `ticket` |
| POST | `/auth/qr/cancel` | 取消票据 | - | `ticket` |
| POST | `/qr/scan` | 移动端扫码 | T | `ticket` |
| POST | `/qr/confirm` | 移动端确认登录 | T | `ticket`、`approve` |
| GET | `/devices` | 已登录设备列表 | T | - |
| GET | `/devices/events` | 设备事件流 | T | - |
| POST | `/devices/:device_id/revoke` | 撤销指定设备 | T | path `device_id` |
| POST | `/devices/revoke-others` | 撤销其他设备 | T | - |
| POST | `/logout` / `/logout-all` | 登出 / 全设备登出 | T | - |
| GET / POST | `/settings` | 读取 / 更新个人设置 | T | 设置 KV |

### 1.1 示例：换 token

```http
POST /auth/logto/exchange
Content-Type: application/json

{ "logtoToken": "<LOGTO_ACCESS_TOKEN>" }
```

```json
{ "errCode": 0, "errMsg": "", "data": {
  "accessToken": "<ACCESS_TOKEN>", "refreshToken": "<REFRESH_TOKEN>",
  "accessTokenExpiresIn": 7200, "userID": "u_00000000-0000-7000-8000-000000000001"
} }
```

> `accessTokenExpiresIn` 单位秒（120 分钟）；`refreshToken` 30 天。

### 1.2 示例：扫码轮询

```json
// 请求
{ "ticket": "qr_0000000000000000" }
// 响应（待扫描）
{ "errCode": 0, "data": { "status": "pending" } }
// 响应（已确认）
{ "errCode": 0, "data": { "status": "confirmed", "accessToken": "<ACCESS_TOKEN>", "refreshToken": "<REFRESH_TOKEN>" } }
```

## 2. 用户 `/user`（22 个）

`user_register`、`update_user_info`、`update_user_info_ex`、`set_global_msg_recv_opt`、`get_users_info`、`get_all_users_uid`、`account_check`、`get_users`、`get_users_online_status`、`get_users_online_token_detail`、`subscribe_users_status`、`get_users_status`、`get_subscribe_users_status`、`process_user_command_add/delete/update/get/get_all`、`add_notification_account`、`update_notification_account`、`search_notification_account`、`GET user_name`、`set_user_name`、`GET check_user_name`、`GET search_by_user_name`。

要点：

- `user_name` 可空但设置后全局唯一，是公开身份；`user_id` 是内部标识。
- `set_user_name` 需校验唯一性与格式；`check_user_name` 供输入时预检。
- `add_notification_account` 系列用于官方账号/通知账号的本地登记，与 `official/account/*` 职责不同。

## 3. 好友 `/friend`（25 个）

`add_friend`、`add_friend_response`、`delete_friend`、`get_friend_list`、`get_friend_apply_list`、`get_designated_friend_apply`、`get_self_friend_apply_list`、`get_designated_friends`、`get_specified_friends_info`、`set_friend_remark`、`update_friends`、`import_friend`、`is_friend`、`get_friend_id`、`get_incremental_friends`、`get_full_friend_user_ids`、`get_self_unhandled_apply_count`；黑名单：`add_black`、`remove_black`、`get_black_list`、`get_specified_blacks`、`get_incremental_blacks`。

业务要点：好友备注 > 群昵称 > 用户昵称 的展示优先级由客户端渲染，服务端只提供数据。

## 4. 群组 `/group`（43 个）

创建/信息：`create_group`、`set_group_info`、`set_group_info_ex`、`get_groups_info`、`get_group_abstract_info`、`get_groups`、`dismiss_group`、`transfer_group`
成员：`invite_user_to_group`、`kick_group`、`get_group_member_list`、`get_group_members_info`、`get_group_member_user_id`、`set_group_member_info`、`get_full_group_member_user_ids`
申请：`join_group`、`quit_group`、`group_application_response`、`get_recv_group_applicationList`、`get_user_req_group_applicationList`、`get_group_users_req_application_list`、`get_specified_user_group_request_info`、`get_group_application_unhandled_count`
禁言：`mute_group`、`cancel_mute_group`、`mute_group_member`、`cancel_mute_group_member`
增量：`get_incremental_join_groups`、`get_incremental_group_members`、`get_incremental_group_members_batch`、`get_full_join_group_ids`
（其余为重载/兼容变体，见 router.go）

## 5. 会话 `/conversation`（11 个）

`get_sorted_conversation_list`、`get_all_conversations`、`get_conversation`、`get_conversations`、`set_conversations`、`get_conversation_offline_push_user_ids`、`get_full_conversation_ids`、`get_incremental_conversations`、`get_owner_conversation`、`get_not_notify_conversation_ids`、`get_pinned_conversation_ids`。

排序规则：置顶优先，其次按最后消息时间倒序（不做聚合置顶）。

## 6. 消息 `/msg`（18 个）

| 路径 | 用途 | 关键入参 |
| --- | --- | --- |
| `/msg/send_msg` | 发送单条 | `conversationID`、`clientMsgID`、`content`、`contentType`、可选的 `offlinePushInfo`/生命周期策略 |
| `/msg/batch_send_msg` | 批量发送 | `msgs[]` |
| `/msg/pull_msg_by_seq` | 按 seq 补拉 | `conversationID`、`beginSeq`、`endSeq`/`count` |
| `/msg/newest_seq` | 各会话最新 seq | `conversationIDs[]` |
| `/msg/search_msg` | 服务端搜索 | `keyword`、`conversationID`、分页 |
| `/msg/revoke_msg` | 撤回 | `conversationID`、`clientMsgID`/`serverMsgID` |
| `/msg/mark_msgs_as_read` | 批量已读 | `conversationID`、`clientMsgIDs[]` |
| `/msg/mark_conversation_as_read` | 会话已读至 seq | `conversationID`、`hasReadSeq` |
| `/msg/get_conversations_has_read_and_max_seq` | 已读/最新 seq 对照 | `conversationIDs[]` |
| `/msg/set_conversation_has_read_seq` | 设置已读 seq | `conversationID`、`hasReadSeq` |
| `/msg/clear_conversation_msg` | 清空会话消息 | `conversationID` |
| `/msg/user_clear_all_msg` | 清空全部 | - |
| `/msg/delete_msgs` | 逻辑删除 | `conversationID`、`clientMsgIDs[]` |
| `/msg/delete_msg_physical` | 物理删除 | `conversationID`、`clientMsgID` |
| `/msg/delete_msg_phsical_by_seq` | 按 seq 物理删除（历史拼写） | `conversationID`、`seq` |
| `/msg/send_business_notification` | 业务通知（服务端） | `userID`、`content` |
| `/msg/check_msg_is_send_success` | 发送结果校验 | `clientMsgID` |
| `/msg/get_server_time` | 服务端时间（对齐 seq/时间） | - |

### 6.1 示例：发送文本（幂等）

```http
POST /msg/send_msg
token: <ACCESS_TOKEN>

{ "conversationID": "si_u_...0001$u_...0002", "clientMsgID": "c_01J0000000000000000000000",
  "contentType": 101, "content": "{\"content\":\"hello\"}" }
```

```json
{ "errCode": 0, "data": { "clientMsgID": "c_01J...", "serverMsgID": "s_01J...", "seq": "1042", "sendTime": 1798000000000 } }
```

重复提交同一 `clientMsgID` 返回首次结果，不产生新消息、不消耗新 seq。

## 7. 对象与文件 `/object`（9 个）

`part_limit`、`part_size`、`initiate_multipart_upload`、`auth_sign`、`complete_multipart_upload`、`access_url`、`initiate_form_data`、`complete_form_data`、`avatar_upload`；读取走 `GET /object/*name`。

```json
// POST /object/avatar_upload 响应示例
{ "errCode": 0, "data": { "url": "https://file.aim.alsoapp.com/aim/avatar/u_0001/1.png", "objectName": "avatar/u_0001/1.png" } }
```

## 8. 日志 `/logs`（3 个）

`upload`（SDK 日志上报，保留 28 天）、`delete`、`search`（需权限）。

## 9. 第三方 `/third`（3 个）

`GET /third/prometheus`（指标）、`fcm_update_token`（推送令牌更新）、`set_app_badge`（角标）。

## 10. 隐私 `/privacy`（4 个）

`get_stranger_msg_policy`、`set_stranger_msg_policy`、`get_stranger_msg_requests`、`respond_stranger_msg_request`。陌生人消息落 `stranger_msg_requests`，需接收方同意才进入会话。

## 11. 管理 `/admin/users`（6 个）

`POST :user_id/disable`、`POST :user_id/enable`、`GET :user_id/status`、`GET :user_id/ban-records`、`GET :user_id/sessions`、`POST :user_id/force-logout`。全部需管理员；禁用后阻止登录并使既有 token 失效。

## 12. 统计 `/statistics`（4 个）

`user/register`、`user/active`、`group/create`、`group/active`。**本轮安全修复**：已挂 `ginAdminAuth` + `ginRequireAdmin`，此前匿名可访问属高危缺陷（已修复，测试 `TestGinRequireAdmin` 3/3 PASS）。

## 13. JS SDK `/jssdk`（2 个）

`get_conversations`、`get_active_conversations`，供 Web 嵌入场景。

## 14. 幂等性总表

| 接口 | 幂等键 | 重复调用行为 |
| --- | --- | --- |
| `/msg/send_msg`、`/msg/batch_send_msg` | `clientMsgID` | 返回首次结果 |
| `/auth/qr/create` | 无 | 每次生成新票据 |
| `/official/broadcast/start` | `broadcast_id` | 二次 start 拒绝（状态机约束） |
| `/official/account/follow` | 账号+用户 | 重复关注幂等 |
| `/object/complete_*` | 上传 ID | 重复完成返回已完成结果 |

## 15. 相关文档

[REST_API_OFFICIAL_RTC_STICKER.md](./official-rtc-sticker) · [ERROR_CODES.md](../errors) · [../architecture/MESSAGE_AND_REALTIME_ARCHITECTURE.md](../../architecture/message-architecture)