---
title: "REST API 参考（核心模块）"
description: "认证、用户、好友、群组、会话、消息、对象、第三方、隐私、管理与统计接口清单"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# REST API 参考（核心模块）

> 路径与数量以 `internal/api/router.go` 及 [路由全表](./route-table) 为准；字段细节以 `third_party/aim-protocol` DTO 与 handler 为准。下表 `认证`：`T`=需 token，`A`=需管理员，`-`=匿名。

## 1. 认证、二维码、设备、设置（`/auth` 19、`/qr` 8）

| 方法 | 路径 | 用途 | 认证 |
| --- | --- | --- | --- |
| POST | `/auth/logto/exchange` | Logto token 换 AIM token | - |
| POST | `/auth/token/refresh` | 刷新 accessToken | - |
| POST | `/auth/get_user_token` | 取用户 token（内部/兼容） | T |
| POST | `/auth/get_admin_token` | 管理员 token | A |
| POST | `/auth/parse_token` | 解析 token 内容 | T |
| POST | `/auth/force_logout` | 强制下线指定用户 | A |
| POST | `/auth/qr/create` | 创建扫码登录票据 | - |
| POST | `/auth/qr/poll` | 轮询票据状态 | - |
| POST | `/auth/qr/cancel` | 取消票据 | - |
| POST | `/auth/qr/scan` | 移动端扫码 | T |
| POST | `/auth/qr/confirm` | 移动端确认登录 | T |
| GET | `/auth/devices` | 已登录设备列表 | T |
| GET | `/auth/devices/events` | 设备事件流 | T |
| POST | `/auth/devices/:device_id/revoke` | 撤销指定设备 | T |
| POST | `/auth/devices/revoke-others` | 撤销其他设备 | T |
| POST | `/auth/logout` / `/auth/logout-all` | 登出 / 全设备登出 | T |
| GET / POST | `/auth/settings` | 读取 / 更新个人设置 | T |

`/qr` 组 8 条为个人/群二维码邀请业务路由（创建、解析、接受、撤销等），完整路径见路由全表。

### 1.1 示例：换 token

```http
POST /auth/logto/exchange
Content-Type: application/json

{ "logtoToken": "<LOGTO_ACCESS_TOKEN>" }
```

```json
{ "errCode": 0, "errMsg": "", "errDlt": "", "data": {
  "accessToken": "<ACCESS_TOKEN>", "refreshToken": "<REFRESH_TOKEN>",
  "accessTokenExpiresIn": 7200, "userID": "u_00000000-0000-7000-8000-000000000001"
} }
```

### 1.2 示例：扫码轮询

```json
// 请求
{ "ticket": "qr_0000000000000000" }
// 响应（待扫描）
{ "errCode": 0, "errDlt": "", "data": { "status": "pending" } }
// 响应（已确认）
{ "errCode": 0, "errDlt": "", "data": { "status": "confirmed", "accessToken": "<ACCESS_TOKEN>", "refreshToken": "<REFRESH_TOKEN>" } }
```

## 2. 用户 `/user`（25 个）

路径清单：`user_register`、`update_user_info`、`update_user_info_ex`、`set_global_msg_recv_opt`、`get_users_info`、`get_all_users_uid`、`account_check`、`get_users`、`get_users_online_status`、`get_users_online_token_detail`、`subscribe_users_status`、`get_users_status`、`get_subscribe_users_status`、`process_user_command_add/delete/update/get/get_all`、`add_notification_account`、`update_notification_account`、`search_notification_account`、`GET user_name`、`set_user_name`、`GET check_user_name`、`GET search_by_user_name`。

要点：`user_name` 可空但设置后全局唯一；`user_id` 为内部 UUIDv7 稳定标识。

## 3. 好友 `/friend`（22 个）

`add_friend`、`add_friend_response`、`delete_friend`、`get_friend_list`、`get_friend_apply_list`、`get_designated_friend_apply`、`get_self_friend_apply_list`、`get_designated_friends`、`get_specified_friends_info`、`set_friend_remark`、`update_friends`、`import_friend`、`is_friend`、`get_friend_id`、`get_incremental_friends`、`get_full_friend_user_ids`、`get_self_unhandled_apply_count`；黑名单：`add_black`、`remove_black`、`get_black_list`、`get_specified_blacks`、`get_incremental_blacks`。

## 4. 群组 `/group`（32 个）

创建/信息：`create_group`、`set_group_info`、`set_group_info_ex`、`get_groups_info`、`get_group_abstract_info`、`get_groups`、`get_joined_group_list`、`dismiss_group`、`transfer_group`。成员/申请/禁言/增量等完整路径见路由全表；`/group` 以实际注册为准，不采用历史文档的 43 个口径。

## 5. 会话 `/conversation`（11 个）

`get_sorted_conversation_list`、`get_all_conversations`、`get_conversation`、`get_conversations`、`set_conversations`、`get_conversation_offline_push_user_ids`、`get_full_conversation_ids`、`get_incremental_conversations`、`get_owner_conversation`、`get_not_notify_conversation_ids`、`get_pinned_conversation_ids`。

## 6. 消息 `/msg`（一级前缀 27；纯 `/msg` 18 + reaction 3 + ephemeral 6）

| 路径 | 用途 | 关键入参 |
| --- | --- | --- |
| `/msg/send_msg` | 发送单条（幂等） | `conversationID`、`clientMsgID`、`content`、`contentType` |
| `/msg/batch_send_msg` | 批量发送 | `msgs[]` |
| `/msg/pull_msg_by_seq` | 按 seq 补拉 | `conversationID`、`beginSeq`、`endSeq`/`count` |
| `/msg/newest_seq` | 会话最新 seq | `conversationIDs[]` |
| `/msg/search_msg` | 服务端搜索 | `keyword`、`conversationID`、分页 |
| `/msg/revoke_msg` | 撤回 | 消息标识 |
| `/msg/mark_msgs_as_read` | 批量已读 | `conversationID`、消息标识 |
| `/msg/mark_conversation_as_read` | 会话已读至 seq | `conversationID`、`hasReadSeq` |
| `/msg/get_conversations_has_read_and_max_seq` | 已读/最新 seq 对照 | `conversationIDs[]` |
| `/msg/set_conversation_has_read_seq` | 设置已读 seq | `conversationID`、`hasReadSeq` |
| `/msg/clear_conversation_msg` | 清空会话消息 | `conversationID` |
| `/msg/user_clear_all_msg` | 清空全部 | - |
| `/msg/delete_msgs` | 逻辑删除 | 消息标识 |
| `/msg/delete_msg_physical` | 物理删除 | 消息标识 |
| `/msg/delete_msg_phsical_by_seq` | 按 seq 物理删除（历史拼写） | `conversationID`、`seq` |
| `/msg/send_business_notification` | 业务通知（服务端） | `userID`、`content` |
| `/msg/check_msg_is_send_success` | 发送结果校验 | `clientMsgID` |
| `/msg/get_server_time` | 服务端时间 | - |

Reaction（3）见 [专项接口](./official-rtc-sticker) §4；阅后即焚（6）见 §5。

## 7. 对象与文件 `/object`（10 个）

`part_limit`、`part_size`、`initiate_multipart_upload`、`auth_sign`、`complete_multipart_upload`、`access_url`、`initiate_form_data`、`complete_form_data`、`avatar_upload`，以及 `GET /object/*name` 对象读取（catch-all，不能带尾斜杠）。

## 8. 第三方 `/third`（6 个）

`GET /third/prometheus`、`fcm_update_token`、`set_app_badge`、`logs/upload`、`logs/delete`、`logs/search`。

## 9. 隐私 `/privacy`（4 个）

`get_stranger_msg_policy`、`set_stranger_msg_policy`、`get_stranger_msg_requests`、`respond_stranger_msg_request`。

## 10. 管理 `/admin`（6 个）与统计 `/statistics`（4 个）

- `/admin/users/:user_id/disable`、`enable`、`status`、`ban-records`、`sessions`、`force-logout`（6）。
- `/statistics/user/register`、`user/active`、`group/create`、`group/active`（4），挂 `ginAdminAuth` + `requireAdmin`。

## 11. JS SDK `/jssdk`（2 个）

`get_conversations`、`get_active_conversations`。

## 12. 幂等性总表

| 接口 | 幂等键 | 重复调用行为 |
| --- | --- | --- |
| `/msg/send_msg`、`/msg/batch_send_msg` | `clientMsgID` | 返回首次结果 |
| `/auth/qr/create` | 无 | 每次生成新票据 |
| `/official/broadcast/start` | `broadcast_id` | 二次 start 拒绝（状态机约束） |
| `/official/account/follow` | 账号+用户 | 重复关注幂等 |
| `/object/complete_*` | 上传 ID | 重复完成按服务端实现返回 |

## 13. 相关文档

[官方账号 / RTC / 表情 / Reaction / 阅后即焚](./official-rtc-sticker) · [错误码](../errors) · [REST 总览](./)
