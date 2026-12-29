---
title: "REST 路由全表"
description: "由 aim-server internal/api/router.go 自动生成的全部 REST 路由（方法 + 路径），共 257 条"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# REST 路由全表

本页由 `scripts/extract-routes.ps1` 从 `internal/api/router.go` 解析生成，**不要手工编辑**；路由变更后重新生成。2026-12-29 已重新对拍当前代码 Commit `386986a1853bda210ca7b2df870a3a9503b71662`，257 条一致。

服务端路由**没有 `/api` 前缀**，客户端 base_url 直接指向域名根。除 `/healthz`、`/readyz`、`/auth/logto/exchange`、`/auth/token/refresh`、`/auth/qr/*`、`/auth/get_*_token`、`/rtc/webhook/*` 外，均需要请求头 `token: <AIM Access Token>`。

## 按分组统计

| 分组 | 接口数 |
| --- | --- |
| `/admin` | 6 |
| `/auth` | 19 |
| `/conversation` | 11 |
| `/friend` | 22 |
| `/group` | 32 |
| `/healthz` | 1 |
| `/jssdk` | 2 |
| `/msg` | 27 |
| `/object` | 10 |
| `/official` | 43 |
| `/privacy` | 4 |
| `/qr` | 8 |
| `/readyz` | 1 |
| `/rtc` | 21 |
| `/statistics` | 4 |
| `/sticker` | 15 |
| `/third` | 6 |
| `/user` | 25 |

## 全量路由

### /admin

| 方法 | 路径 |
| --- | --- |
| GET | `/admin/users/:user_id/ban-records` |
| POST | `/admin/users/:user_id/disable` |
| POST | `/admin/users/:user_id/enable` |
| POST | `/admin/users/:user_id/force-logout` |
| GET | `/admin/users/:user_id/sessions` |
| GET | `/admin/users/:user_id/status` |

### /auth

| 方法 | 路径 |
| --- | --- |
| GET | `/auth/devices` |
| POST | `/auth/devices/:device_id/revoke` |
| GET | `/auth/devices/events` |
| POST | `/auth/devices/revoke-others` |
| POST | `/auth/force_logout` |
| POST | `/auth/get_admin_token` |
| POST | `/auth/get_user_token` |
| POST | `/auth/logout` |
| POST | `/auth/logout-all` |
| POST | `/auth/logto/exchange` |
| POST | `/auth/parse_token` |
| POST | `/auth/qr/cancel` |
| POST | `/auth/qr/confirm` |
| POST | `/auth/qr/create` |
| POST | `/auth/qr/poll` |
| POST | `/auth/qr/scan` |
| GET | `/auth/settings` |
| POST | `/auth/settings` |
| POST | `/auth/token/refresh` |

### /conversation

| 方法 | 路径 |
| --- | --- |
| POST | `/conversation/get_all_conversations` |
| POST | `/conversation/get_conversation` |
| POST | `/conversation/get_conversation_offline_push_user_ids` |
| POST | `/conversation/get_conversations` |
| POST | `/conversation/get_full_conversation_ids` |
| POST | `/conversation/get_incremental_conversations` |
| POST | `/conversation/get_not_notify_conversation_ids` |
| POST | `/conversation/get_owner_conversation` |
| POST | `/conversation/get_pinned_conversation_ids` |
| POST | `/conversation/get_sorted_conversation_list` |
| POST | `/conversation/set_conversations` |

### /friend

| 方法 | 路径 |
| --- | --- |
| POST | `/friend/add_black` |
| POST | `/friend/add_friend` |
| POST | `/friend/add_friend_response` |
| POST | `/friend/delete_friend` |
| POST | `/friend/get_black_list` |
| POST | `/friend/get_designated_friend_apply` |
| POST | `/friend/get_designated_friends` |
| POST | `/friend/get_friend_apply_list` |
| POST | `/friend/get_friend_id` |
| POST | `/friend/get_friend_list` |
| POST | `/friend/get_full_friend_user_ids` |
| POST | `/friend/get_incremental_blacks` |
| POST | `/friend/get_incremental_friends` |
| POST | `/friend/get_self_friend_apply_list` |
| POST | `/friend/get_self_unhandled_apply_count` |
| POST | `/friend/get_specified_blacks` |
| POST | `/friend/get_specified_friends_info` |
| POST | `/friend/import_friend` |
| POST | `/friend/is_friend` |
| POST | `/friend/remove_black` |
| POST | `/friend/set_friend_remark` |
| POST | `/friend/update_friends` |

### /group

| 方法 | 路径 |
| --- | --- |
| POST | `/group/cancel_mute_group` |
| POST | `/group/cancel_mute_group_member` |
| POST | `/group/create_group` |
| POST | `/group/dismiss_group` |
| POST | `/group/get_full_group_member_user_ids` |
| POST | `/group/get_full_join_group_ids` |
| POST | `/group/get_group_abstract_info` |
| POST | `/group/get_group_application_unhandled_count` |
| POST | `/group/get_group_member_list` |
| POST | `/group/get_group_member_user_id` |
| POST | `/group/get_group_members_info` |
| POST | `/group/get_group_users_req_application_list` |
| POST | `/group/get_groups` |
| POST | `/group/get_groups_info` |
| POST | `/group/get_incremental_group_members` |
| POST | `/group/get_incremental_group_members_batch` |
| POST | `/group/get_incremental_join_groups` |
| POST | `/group/get_joined_group_list` |
| POST | `/group/get_recv_group_applicationList` |
| POST | `/group/get_specified_user_group_request_info` |
| POST | `/group/get_user_req_group_applicationList` |
| POST | `/group/group_application_response` |
| POST | `/group/invite_user_to_group` |
| POST | `/group/join_group` |
| POST | `/group/kick_group` |
| POST | `/group/mute_group` |
| POST | `/group/mute_group_member` |
| POST | `/group/quit_group` |
| POST | `/group/set_group_info` |
| POST | `/group/set_group_info_ex` |
| POST | `/group/set_group_member_info` |
| POST | `/group/transfer_group` |

### /healthz

| 方法 | 路径 |
| --- | --- |
| GET | `/healthz` |

### /jssdk

| 方法 | 路径 |
| --- | --- |
| POST | `/jssdk/get_active_conversations` |
| POST | `/jssdk/get_conversations` |

### /msg

| 方法 | 路径 |
| --- | --- |
| POST | `/msg/batch_send_msg` |
| POST | `/msg/check_msg_is_send_success` |
| POST | `/msg/clear_conversation_msg` |
| POST | `/msg/delete_msg_phsical_by_seq` |
| POST | `/msg/delete_msg_physical` |
| POST | `/msg/delete_msgs` |
| POST | `/msg/ephemeral/get_policy` |
| POST | `/msg/ephemeral/get_status` |
| POST | `/msg/ephemeral/open_view_once` |
| POST | `/msg/ephemeral/read` |
| POST | `/msg/ephemeral/set_policy` |
| POST | `/msg/ephemeral/view_once_status` |
| POST | `/msg/get_conversations_has_read_and_max_seq` |
| POST | `/msg/get_server_time` |
| POST | `/msg/mark_conversation_as_read` |
| POST | `/msg/mark_msgs_as_read` |
| POST | `/msg/newest_seq` |
| POST | `/msg/pull_msg_by_seq` |
| POST | `/msg/reaction/add` |
| POST | `/msg/reaction/list` |
| POST | `/msg/reaction/remove` |
| POST | `/msg/revoke_msg` |
| POST | `/msg/search_msg` |
| POST | `/msg/send_business_notification` |
| POST | `/msg/send_msg` |
| POST | `/msg/set_conversation_has_read_seq` |
| POST | `/msg/user_clear_all_msg` |

### /object

| 方法 | 路径 |
| --- | --- |
| GET | `/object/*name` |
| POST | `/object/access_url` |
| POST | `/object/auth_sign` |
| POST | `/object/avatar_upload` |
| POST | `/object/complete_form_data` |
| POST | `/object/complete_multipart_upload` |
| POST | `/object/initiate_form_data` |
| POST | `/object/initiate_multipart_upload` |
| POST | `/object/part_limit` |
| POST | `/object/part_size` |

### /official

| 方法 | 路径 |
| --- | --- |
| POST | `/official/account/audit` |
| POST | `/official/account/create` |
| POST | `/official/account/detail` |
| POST | `/official/account/follow` |
| POST | `/official/account/following` |
| POST | `/official/account/member/add` |
| POST | `/official/account/member/remove` |
| POST | `/official/account/member/transfer` |
| POST | `/official/account/member/update` |
| POST | `/official/account/members` |
| POST | `/official/account/message/send` |
| POST | `/official/account/notify` |
| POST | `/official/account/open_chat` |
| POST | `/official/account/resolve` |
| POST | `/official/account/unfollow` |
| POST | `/official/account/update` |
| POST | `/official/account/verify/apply` |
| POST | `/official/account/verify/history` |
| POST | `/official/account/verify/info` |
| POST | `/official/accounts` |
| POST | `/official/admin/account/action` |
| POST | `/official/admin/post/review` |
| POST | `/official/admin/posts` |
| POST | `/official/admin/report/handle` |
| POST | `/official/admin/reports` |
| POST | `/official/admin/verify/list` |
| POST | `/official/admin/verify/review` |
| POST | `/official/broadcast/cancel` |
| POST | `/official/broadcast/create` |
| POST | `/official/broadcast/list` |
| POST | `/official/broadcast/preview` |
| POST | `/official/broadcast/start` |
| POST | `/official/feed` |
| POST | `/official/post/cancel_schedule` |
| POST | `/official/post/create` |
| POST | `/official/post/delete` |
| POST | `/official/post/detail` |
| POST | `/official/post/list` |
| POST | `/official/post/publish` |
| POST | `/official/post/report` |
| POST | `/official/post/schedule` |
| POST | `/official/post/update` |
| POST | `/official/post/withdraw` |

### /privacy

| 方法 | 路径 |
| --- | --- |
| POST | `/privacy/get_stranger_msg_policy` |
| POST | `/privacy/get_stranger_msg_requests` |
| POST | `/privacy/respond_stranger_msg_request` |
| POST | `/privacy/set_stranger_msg_policy` |

### /qr

| 方法 | 路径 |
| --- | --- |
| POST | `/qr/friend/accept` |
| POST | `/qr/friend/create` |
| POST | `/qr/friend/refresh` |
| POST | `/qr/group/accept` |
| POST | `/qr/group/create` |
| GET | `/qr/list` |
| POST | `/qr/resolve` |
| POST | `/qr/revoke` |

### /readyz

| 方法 | 路径 |
| --- | --- |
| GET | `/readyz` |

### /rtc

| 方法 | 路径 |
| --- | --- |
| POST | `/rtc/accept_call` |
| POST | `/rtc/cancel_call` |
| POST | `/rtc/end_call` |
| POST | `/rtc/get_call_state` |
| POST | `/rtc/get_incoming_calls` |
| POST | `/rtc/get_token` |
| POST | `/rtc/group/accept_call` |
| POST | `/rtc/group/end_call` |
| POST | `/rtc/group/get_call_state` |
| POST | `/rtc/group/get_incoming_calls` |
| POST | `/rtc/group/get_participants` |
| POST | `/rtc/group/invite` |
| POST | `/rtc/group/join_call` |
| POST | `/rtc/group/leave_call` |
| POST | `/rtc/group/reject_call` |
| POST | `/rtc/group/remove_member` |
| POST | `/rtc/group/report_connection` |
| POST | `/rtc/group/start_call` |
| POST | `/rtc/reject_call` |
| POST | `/rtc/start_call` |
| POST | `/rtc/webhook/livekit` |

### /statistics

| 方法 | 路径 |
| --- | --- |
| POST | `/statistics/group/active` |
| POST | `/statistics/group/create` |
| POST | `/statistics/user/active` |
| POST | `/statistics/user/register` |

### /sticker

| 方法 | 路径 |
| --- | --- |
| POST | `/sticker/asset_url` |
| POST | `/sticker/custom/create` |
| POST | `/sticker/favorite/add` |
| POST | `/sticker/favorite/remove` |
| POST | `/sticker/favorites` |
| GET | `/sticker/file/*path` |
| POST | `/sticker/pack/detail` |
| POST | `/sticker/packs` |
| POST | `/sticker/recent` |
| POST | `/sticker/recent/report` |
| POST | `/sticker/updates` |
| POST | `/sticker/user/add_pack` |
| POST | `/sticker/user/packs` |
| POST | `/sticker/user/remove_pack` |
| POST | `/sticker/user/reorder_packs` |

### /third

| 方法 | 路径 |
| --- | --- |
| POST | `/third/fcm_update_token` |
| POST | `/third/logs/delete` |
| POST | `/third/logs/search` |
| POST | `/third/logs/upload` |
| GET | `/third/prometheus` |
| POST | `/third/set_app_badge` |

### /user

| 方法 | 路径 |
| --- | --- |
| POST | `/user/account_check` |
| POST | `/user/add_notification_account` |
| GET | `/user/check_user_name` |
| POST | `/user/get_all_users_uid` |
| POST | `/user/get_subscribe_users_status` |
| POST | `/user/get_users` |
| POST | `/user/get_users_info` |
| POST | `/user/get_users_online_status` |
| POST | `/user/get_users_online_token_detail` |
| POST | `/user/get_users_status` |
| POST | `/user/process_user_command_add` |
| POST | `/user/process_user_command_delete` |
| POST | `/user/process_user_command_get` |
| POST | `/user/process_user_command_get_all` |
| POST | `/user/process_user_command_update` |
| GET | `/user/search_by_user_name` |
| POST | `/user/search_notification_account` |
| POST | `/user/set_global_msg_recv_opt` |
| POST | `/user/set_user_name` |
| POST | `/user/subscribe_users_status` |
| POST | `/user/update_notification_account` |
| POST | `/user/update_user_info` |
| POST | `/user/update_user_info_ex` |
| GET | `/user/user_name` |
| POST | `/user/user_register` |
