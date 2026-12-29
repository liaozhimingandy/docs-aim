---
title: "REST 路由总表"
description: "aim-server router.go 真实注册的 257 条 REST 路由总表，附业务模块与详情文档链接"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# REST 路由总表

> 从 `internal/api/router.go` 自动解析，共 **257** 条路由（唯一 257，重复 0）。模块详情页链接见每行“文档”列；自动生成，勿手工修改。

| 方法 | 路径 | 接口名称 | 模块 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- | --- |
| POST | `/user/user_register` | 用户注册（旧接口） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-user-register) |
| POST | `/user/update_user_info` | 更新用户资料 | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-update-user-info) |
| POST | `/user/update_user_info_ex` | update_user_info_ex（UpdateUserInfoEx） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-update-user-info-ex) |
| POST | `/user/set_global_msg_recv_opt` | set_global_msg_recv_opt（SetGlobalRecvMessageOpt） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-set-global-msg-recv-opt) |
| POST | `/user/get_users_info` | 获取用户公开资料 | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-users-info) |
| POST | `/user/get_all_users_uid` | get_all_users_uid（GetAllUserID） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-all-users-uid) |
| POST | `/user/account_check` | account_check（AccountCheck） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-account-check) |
| POST | `/user/get_users` | 分页/条件查询用户 | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-users) |
| POST | `/user/get_users_online_status` | get_users_online_status | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-users-online-status) |
| POST | `/user/get_users_online_token_detail` | get_users_online_token_detail | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-users-online-token-detail) |
| POST | `/user/subscribe_users_status` | subscribe_users_status（SubscribeOrCancelUsersStatus） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-subscribe-users-status) |
| POST | `/user/get_users_status` | get_users_status（GetUserStatus） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-users-status) |
| POST | `/user/get_subscribe_users_status` | get_subscribe_users_status（GetSubscribeUsersStatus） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-get-subscribe-users-status) |
| POST | `/user/process_user_command_add` | process_user_command_add（ProcessUserCommandAdd） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-process-user-command-add) |
| POST | `/user/process_user_command_delete` | process_user_command_delete（ProcessUserCommandDelete） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-process-user-command-delete) |
| POST | `/user/process_user_command_update` | process_user_command_update（ProcessUserCommandUpdate） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-process-user-command-update) |
| POST | `/user/process_user_command_get` | process_user_command_get（ProcessUserCommandGet） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-process-user-command-get) |
| POST | `/user/process_user_command_get_all` | process_user_command_get_all（ProcessUserCommandGetAll） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-process-user-command-get-all) |
| POST | `/user/add_notification_account` | add_notification_account（AddNotificationAccount） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-add-notification-account) |
| POST | `/user/update_notification_account` | update_notification_account（UpdateNotificationAccountInfo） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-update-notification-account) |
| POST | `/user/search_notification_account` | search_notification_account（SearchNotificationAccount） | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-search-notification-account) |
| GET | `/user/user_name` | user_name | 用户 | 无强制鉴权 | [详情](./user.md#route-get-user-user-name) |
| POST | `/user/set_user_name` | 设置用户名 | 用户 | 旧 token 请求头：`token: <aimToken>` | [详情](./user.md#route-post-user-set-user-name) |
| GET | `/user/check_user_name` | 检查用户名可用性 | 用户 | 无强制鉴权 | [详情](./user.md#route-get-user-check-user-name) |
| GET | `/user/search_by_user_name` | 按用户名搜索用户 | 用户 | 无强制鉴权 | [详情](./user.md#route-get-user-search-by-user-name) |
| POST | `/friend/delete_friend` | 删除好友 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-delete-friend) |
| POST | `/friend/get_friend_apply_list` | 获取收到的好友申请列表 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-friend-apply-list) |
| POST | `/friend/get_designated_friend_apply` | get_designated_friend_apply（GetDesignatedFriendsApply） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-designated-friend-apply) |
| POST | `/friend/get_self_friend_apply_list` | get_self_friend_apply_list（GetPaginationFriendsApplyFrom） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-self-friend-apply-list) |
| POST | `/friend/get_friend_list` | 获取好友列表 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-friend-list) |
| POST | `/friend/get_designated_friends` | get_designated_friends（GetDesignatedFriends） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-designated-friends) |
| POST | `/friend/add_friend` | 发送好友申请 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-add-friend) |
| POST | `/friend/add_friend_response` | 处理好友申请 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-add-friend-response) |
| POST | `/friend/set_friend_remark` | 设置好友备注 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-set-friend-remark) |
| POST | `/friend/add_black` | 拉黑用户 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-add-black) |
| POST | `/friend/get_black_list` | 获取黑名单 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-black-list) |
| POST | `/friend/get_specified_blacks` | get_specified_blacks（GetSpecifiedBlacks） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-specified-blacks) |
| POST | `/friend/remove_black` | 解除拉黑 | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-remove-black) |
| POST | `/friend/get_incremental_blacks` | get_incremental_blacks（GetIncrementalBlacks） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-incremental-blacks) |
| POST | `/friend/import_friend` | import_friend（ImportFriends） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-import-friend) |
| POST | `/friend/is_friend` | is_friend（IsFriend） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-is-friend) |
| POST | `/friend/get_friend_id` | get_friend_id（GetFriendIDs） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-friend-id) |
| POST | `/friend/get_specified_friends_info` | get_specified_friends_info（GetSpecifiedFriendsInfo） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-specified-friends-info) |
| POST | `/friend/update_friends` | update_friends（UpdateFriends） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-update-friends) |
| POST | `/friend/get_incremental_friends` | get_incremental_friends（GetIncrementalFriends） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-incremental-friends) |
| POST | `/friend/get_full_friend_user_ids` | get_full_friend_user_ids（GetFullFriendUserIDs） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-full-friend-user-ids) |
| POST | `/friend/get_self_unhandled_apply_count` | get_self_unhandled_apply_count（GetSelfUnhandledApplyCount） | 好友与黑名单 | 旧 token 请求头：`token: <aimToken>` | [详情](./friend.md#route-post-friend-get-self-unhandled-apply-count) |
| POST | `/group/create_group` | 创建群组 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-create-group) |
| POST | `/group/set_group_info` | set_group_info（SetGroupInfo） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-set-group-info) |
| POST | `/group/set_group_info_ex` | set_group_info_ex（SetGroupInfoEx） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-set-group-info-ex) |
| POST | `/group/join_group` | 加入群组 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-join-group) |
| POST | `/group/quit_group` | 退出群组 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-quit-group) |
| POST | `/group/group_application_response` | group_application_response（GroupApplicationResponse） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-group-application-response) |
| POST | `/group/transfer_group` | transfer_group（TransferGroupOwner） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-transfer-group) |
| POST | `/group/get_recv_group_applicationList` | get_recv_group_applicationList（GetGroupApplicationList） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-recv-group-applicationlist) |
| POST | `/group/get_user_req_group_applicationList` | get_user_req_group_applicationList（GetUserReqApplicationList） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-user-req-group-applicationlist) |
| POST | `/group/get_group_users_req_application_list` | get_group_users_req_application_list（GetGroupUsersReqApplicationList） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-group-users-req-application-list) |
| POST | `/group/get_specified_user_group_request_info` | get_specified_user_group_request_info（GetSpecifiedUserGroupRequestInfo） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-specified-user-group-request-info) |
| POST | `/group/get_groups_info` | 获取群资料 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-groups-info) |
| POST | `/group/kick_group` | 移出群成员 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-kick-group) |
| POST | `/group/get_group_members_info` | get_group_members_info（GetGroupMembersInfo） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-group-members-info) |
| POST | `/group/get_group_member_list` | 获取群成员列表 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-group-member-list) |
| POST | `/group/invite_user_to_group` | 邀请用户入群 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-invite-user-to-group) |
| POST | `/group/get_joined_group_list` | 获取已加入群列表 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-joined-group-list) |
| POST | `/group/dismiss_group` | 解散群组 | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-dismiss-group) |
| POST | `/group/mute_group_member` | mute_group_member（MuteGroupMember） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-mute-group-member) |
| POST | `/group/cancel_mute_group_member` | cancel_mute_group_member（CancelMuteGroupMember） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-cancel-mute-group-member) |
| POST | `/group/mute_group` | mute_group（MuteGroup） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-mute-group) |
| POST | `/group/cancel_mute_group` | cancel_mute_group（CancelMuteGroup） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-cancel-mute-group) |
| POST | `/group/set_group_member_info` | set_group_member_info（SetGroupMemberInfo） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-set-group-member-info) |
| POST | `/group/get_group_abstract_info` | get_group_abstract_info（GetGroupAbstractInfo） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-group-abstract-info) |
| POST | `/group/get_groups` | get_groups（GetGroups） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-groups) |
| POST | `/group/get_group_member_user_id` | get_group_member_user_id（GetGroupMemberUserIDs） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-group-member-user-id) |
| POST | `/group/get_incremental_join_groups` | get_incremental_join_groups（GetIncrementalJoinGroup） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-incremental-join-groups) |
| POST | `/group/get_incremental_group_members` | get_incremental_group_members（GetIncrementalGroupMember） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-incremental-group-members) |
| POST | `/group/get_incremental_group_members_batch` | get_incremental_group_members_batch（BatchGetIncrementalGroupMember） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-incremental-group-members-batch) |
| POST | `/group/get_full_group_member_user_ids` | get_full_group_member_user_ids（GetFullGroupMemberUserIDs） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-full-group-member-user-ids) |
| POST | `/group/get_full_join_group_ids` | get_full_join_group_ids（GetFullJoinGroupIDs） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-full-join-group-ids) |
| POST | `/group/get_group_application_unhandled_count` | get_group_application_unhandled_count（GetGroupApplicationUnhandledCount） | 群组 | 旧 token 请求头：`token: <aimToken>` | [详情](./group.md#route-post-group-get-group-application-unhandled-count) |
| POST | `/auth/get_admin_token` | 获取管理员 Token（旧接口） | 认证与登录 | 接口自有凭据 | [详情](./auth.md#route-post-auth-get-admin-token) |
| POST | `/auth/get_user_token` | 获取用户 Token（旧接口） | 认证与登录 | 旧 token 请求头：`token: <aimToken>` | [详情](./auth.md#route-post-auth-get-user-token) |
| POST | `/auth/parse_token` | 解析 Token（旧接口） | 认证与登录 | 接口自有凭据 | [详情](./auth.md#route-post-auth-parse-token) |
| POST | `/auth/force_logout` | 强制下线用户（旧接口） | 认证与登录 | 旧 token 请求头：`token: <aimToken>` | [详情](./auth.md#route-post-auth-force-logout) |
| POST | `/auth/logto/exchange` | Logto 登录换取 AIM Token | 认证与登录 | Logto Access Token | [详情](./auth.md#route-post-auth-logto-exchange) |
| POST | `/auth/token/refresh` | 刷新 AIM Token | 认证与登录 | Refresh Token | [详情](./auth.md#route-post-auth-token-refresh) |
| POST | `/auth/qr/create` | create | 认证与登录 | 二维码登录自有凭据 | [详情](./auth.md#route-post-auth-qr-create) |
| POST | `/auth/qr/poll` | poll | 认证与登录 | 二维码登录自有凭据 | [详情](./auth.md#route-post-auth-qr-poll) |
| POST | `/auth/qr/cancel` | cancel | 认证与登录 | 二维码登录自有凭据 | [详情](./auth.md#route-post-auth-qr-cancel) |
| POST | `/auth/qr/scan` | scan | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-qr-scan) |
| POST | `/auth/qr/confirm` | confirm | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-qr-confirm) |
| GET | `/auth/devices` | 获取已登录设备列表 | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-get-auth-devices) |
| GET | `/auth/devices/events` | events | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-get-auth-devices-events) |
| POST | `/auth/devices/revoke-others` | revoke-others | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-devices-revoke-others) |
| POST | `/auth/devices/:device_id/revoke` | 剔除指定登录设备 | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-devices-device-id-revoke) |
| POST | `/auth/logout` | 退出当前登录 | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-logout) |
| POST | `/auth/logout-all` | logout-all | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-logout-all) |
| GET | `/auth/settings` | 获取账户安全设置 | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-get-auth-settings) |
| POST | `/auth/settings` | 更新账户安全设置 | 认证与登录 | AIM Access Token：`Authorization: Bearer <token>` | [详情](./auth.md#route-post-auth-settings) |
| POST | `/qr/friend/create` | create | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-friend-create) |
| POST | `/qr/friend/refresh` | refresh | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-friend-refresh) |
| POST | `/qr/group/create` | create | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-group-create) |
| POST | `/qr/resolve` | resolve | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-resolve) |
| POST | `/qr/friend/accept` | accept | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-friend-accept) |
| POST | `/qr/group/accept` | accept | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-group-accept) |
| POST | `/qr/revoke` | revoke | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-post-qr-revoke) |
| GET | `/qr/list` | list | 邀请与二维码 | 旧 token 请求头 | [详情](./qr.md#route-get-qr-list) |
| GET | `/healthz` | 存活探针 | 其他 | 无需鉴权 | [详情](./other.md#route-get-healthz) |
| GET | `/readyz` | 就绪探针 | 其他 | 无需鉴权 | [详情](./other.md#route-get-readyz) |
| POST | `/sticker/packs` | packs | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-packs) |
| POST | `/sticker/pack/detail` | detail | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-pack-detail) |
| POST | `/sticker/updates` | updates | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-updates) |
| POST | `/sticker/user/packs` | packs | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-user-packs) |
| POST | `/sticker/user/add_pack` | add_pack | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-user-add-pack) |
| POST | `/sticker/user/remove_pack` | remove_pack | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-user-remove-pack) |
| POST | `/sticker/user/reorder_packs` | reorder_packs | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-user-reorder-packs) |
| POST | `/sticker/favorites` | favorites | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-favorites) |
| POST | `/sticker/favorite/add` | add | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-favorite-add) |
| POST | `/sticker/favorite/remove` | remove | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-favorite-remove) |
| POST | `/sticker/recent` | recent | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-recent) |
| POST | `/sticker/recent/report` | report | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-recent-report) |
| POST | `/sticker/asset_url` | asset_url | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-asset-url) |
| POST | `/sticker/custom/create` | create | 表情与贴纸 | 旧 token 请求头：`token: <aimToken>` | [详情](./sticker.md#route-post-sticker-custom-create) |
| GET | `/sticker/file/*path` | *path | 表情与贴纸 | 无强制鉴权 | [详情](./sticker.md#route-get-sticker-file-path) |
| POST | `/official/accounts` | accounts | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-accounts) |
| POST | `/official/account/detail` | detail | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-detail) |
| POST | `/official/account/resolve` | resolve | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-resolve) |
| POST | `/official/account/create` | create | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-create) |
| POST | `/official/account/update` | update | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-update) |
| POST | `/official/account/follow` | follow | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-follow) |
| POST | `/official/account/unfollow` | unfollow | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-unfollow) |
| POST | `/official/account/notify` | notify | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-notify) |
| POST | `/official/account/following` | following | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-following) |
| POST | `/official/account/open_chat` | open_chat | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-open-chat) |
| POST | `/official/account/message/send` | send | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-message-send) |
| POST | `/official/account/verify/apply` | apply | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-verify-apply) |
| POST | `/official/account/verify/info` | info | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-verify-info) |
| POST | `/official/account/verify/history` | history | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-verify-history) |
| POST | `/official/account/members` | members | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-members) |
| POST | `/official/account/member/add` | add | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-member-add) |
| POST | `/official/account/member/update` | update | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-member-update) |
| POST | `/official/account/member/remove` | remove | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-member-remove) |
| POST | `/official/account/member/transfer` | transfer | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-member-transfer) |
| POST | `/official/account/audit` | audit | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-account-audit) |
| POST | `/official/post/create` | create | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-create) |
| POST | `/official/post/update` | update | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-update) |
| POST | `/official/post/publish` | publish | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-publish) |
| POST | `/official/post/withdraw` | withdraw | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-withdraw) |
| POST | `/official/post/delete` | delete | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-delete) |
| POST | `/official/post/list` | list | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-list) |
| POST | `/official/post/detail` | detail | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-detail) |
| POST | `/official/post/report` | report | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-report) |
| POST | `/official/post/schedule` | schedule | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-schedule) |
| POST | `/official/post/cancel_schedule` | cancel_schedule | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-post-cancel-schedule) |
| POST | `/official/feed` | feed | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-feed) |
| POST | `/official/broadcast/create` | create | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-broadcast-create) |
| POST | `/official/broadcast/preview` | preview | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-broadcast-preview) |
| POST | `/official/broadcast/start` | start | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-broadcast-start) |
| POST | `/official/broadcast/cancel` | cancel | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-broadcast-cancel) |
| POST | `/official/broadcast/list` | list | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-broadcast-list) |
| POST | `/official/admin/verify/list` | list | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-verify-list) |
| POST | `/official/admin/verify/review` | review | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-verify-review) |
| POST | `/official/admin/account/action` | action | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-account-action) |
| POST | `/official/admin/reports` | reports | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-reports) |
| POST | `/official/admin/report/handle` | handle | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-report-handle) |
| POST | `/official/admin/posts` | posts | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-posts) |
| POST | `/official/admin/post/review` | review | 官方账号 | 旧 token 请求头：`token: <aimToken>` | [详情](./official-account.md#route-post-official-admin-post-review) |
| POST | `/msg/reaction/add` | 添加消息 Reaction | 消息 Reaction | 旧 token 请求头：`token: <aimToken>` | [详情](./message-reaction.md#route-post-msg-reaction-add) |
| POST | `/msg/reaction/remove` | 删除消息 Reaction | 消息 Reaction | 旧 token 请求头：`token: <aimToken>` | [详情](./message-reaction.md#route-post-msg-reaction-remove) |
| POST | `/msg/reaction/list` | 查询消息 Reaction 列表 | 消息 Reaction | 旧 token 请求头：`token: <aimToken>` | [详情](./message-reaction.md#route-post-msg-reaction-list) |
| GET | `/third/prometheus` | prometheus | 其他 | 无强制鉴权 | [详情](./other.md#route-get-third-prometheus) |
| POST | `/third/fcm_update_token` | fcm_update_token（FcmUpdateToken） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-third-fcm-update-token) |
| POST | `/third/set_app_badge` | set_app_badge（SetAppBadge） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-third-set-app-badge) |
| POST | `/third/logs/upload` | upload（UploadLogs） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-third-logs-upload) |
| POST | `/third/logs/delete` | delete（DeleteLogs） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-third-logs-delete) |
| POST | `/third/logs/search` | search（SearchLogs） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-third-logs-search) |
| POST | `/object/part_limit` | part_limit（PartLimit） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-part-limit) |
| POST | `/object/part_size` | part_size（PartSize） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-part-size) |
| POST | `/object/initiate_multipart_upload` | initiate_multipart_upload（InitiateMultipartUpload） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-initiate-multipart-upload) |
| POST | `/object/auth_sign` | auth_sign（AuthSign） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-auth-sign) |
| POST | `/object/complete_multipart_upload` | complete_multipart_upload（CompleteMultipartUpload） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-complete-multipart-upload) |
| POST | `/object/access_url` | access_url（AccessURL） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-access-url) |
| POST | `/object/initiate_form_data` | initiate_form_data（InitiateFormData） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-initiate-form-data) |
| POST | `/object/complete_form_data` | complete_form_data（CompleteFormData） | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-complete-form-data) |
| POST | `/object/avatar_upload` | avatar_upload | 文件与对象存储 | 旧 token 请求头：`token: <aimToken>` | [详情](./file.md#route-post-object-avatar-upload) |
| GET | `/object/*name` | 对象访问重定向（预签名/对象读取） | 文件与对象存储 | 无强制鉴权 | [详情](./file.md#route-get-object-name) |
| POST | `/msg/newest_seq` | newest_seq（GetMaxSeq） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-newest-seq) |
| POST | `/msg/search_msg` | search_msg（SearchMessage） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-search-msg) |
| POST | `/msg/send_msg` | 发送单聊/群聊消息 | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-send-msg) |
| POST | `/msg/send_business_notification` | send_business_notification | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-send-business-notification) |
| POST | `/msg/pull_msg_by_seq` | pull_msg_by_seq（PullMessageBySeqs） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-pull-msg-by-seq) |
| POST | `/msg/revoke_msg` | 撤回消息 | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-revoke-msg) |
| POST | `/msg/mark_msgs_as_read` | 批量标记消息已读 | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-mark-msgs-as-read) |
| POST | `/msg/mark_conversation_as_read` | 标记会话已读 | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-mark-conversation-as-read) |
| POST | `/msg/get_conversations_has_read_and_max_seq` | 获取会话已读与最大 Seq | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-get-conversations-has-read-and-max-seq) |
| POST | `/msg/set_conversation_has_read_seq` | set_conversation_has_read_seq（SetConversationHasReadSeq） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-set-conversation-has-read-seq) |
| POST | `/msg/clear_conversation_msg` | clear_conversation_msg（ClearConversationsMsg） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-clear-conversation-msg) |
| POST | `/msg/user_clear_all_msg` | user_clear_all_msg（UserClearAllMsg） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-user-clear-all-msg) |
| POST | `/msg/delete_msgs` | delete_msgs（DeleteMsgs） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-delete-msgs) |
| POST | `/msg/delete_msg_phsical_by_seq` | delete_msg_phsical_by_seq（DeleteMsgPhysicalBySeq） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-delete-msg-phsical-by-seq) |
| POST | `/msg/delete_msg_physical` | delete_msg_physical（DeleteMsgPhysical） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-delete-msg-physical) |
| POST | `/msg/batch_send_msg` | batch_send_msg | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-batch-send-msg) |
| POST | `/msg/check_msg_is_send_success` | check_msg_is_send_success（GetSendMsgStatus） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-check-msg-is-send-success) |
| POST | `/msg/get_server_time` | get_server_time（GetServerTime） | 消息 | 旧 token 请求头：`token: <aimToken>` | [详情](./message.md#route-post-msg-get-server-time) |
| POST | `/msg/ephemeral/get_policy` | get_policy | 阅后即焚 | 旧 token 请求头：`token: <aimToken>` | [详情](./ephemeral-message.md#route-post-msg-ephemeral-get-policy) |
| POST | `/msg/ephemeral/set_policy` | set_policy | 阅后即焚 | 旧 token 请求头：`token: <aimToken>` | [详情](./ephemeral-message.md#route-post-msg-ephemeral-set-policy) |
| POST | `/msg/ephemeral/read` | read | 阅后即焚 | 旧 token 请求头：`token: <aimToken>` | [详情](./ephemeral-message.md#route-post-msg-ephemeral-read) |
| POST | `/msg/ephemeral/get_status` | get_status | 阅后即焚 | 旧 token 请求头：`token: <aimToken>` | [详情](./ephemeral-message.md#route-post-msg-ephemeral-get-status) |
| POST | `/msg/ephemeral/open_view_once` | open_view_once | 阅后即焚 | 旧 token 请求头：`token: <aimToken>` | [详情](./ephemeral-message.md#route-post-msg-ephemeral-open-view-once) |
| POST | `/msg/ephemeral/view_once_status` | view_once_status | 阅后即焚 | 旧 token 请求头：`token: <aimToken>` | [详情](./ephemeral-message.md#route-post-msg-ephemeral-view-once-status) |
| POST | `/conversation/get_sorted_conversation_list` | get_sorted_conversation_list（GetSortedConversationList） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-sorted-conversation-list) |
| POST | `/conversation/get_all_conversations` | get_all_conversations（GetAllConversations） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-all-conversations) |
| POST | `/conversation/get_conversation` | get_conversation（GetConversation） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-conversation) |
| POST | `/conversation/get_conversations` | get_conversations（GetConversations） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-conversations) |
| POST | `/conversation/set_conversations` | set_conversations（SetConversations） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-set-conversations) |
| POST | `/conversation/get_conversation_offline_push_user_ids` | get_conversation_offline_push_user_ids（GetConversationOfflinePushUserIDs） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-conversation-offline-push-user-ids) |
| POST | `/conversation/get_full_conversation_ids` | get_full_conversation_ids（GetFullOwnerConversationIDs） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-full-conversation-ids) |
| POST | `/conversation/get_incremental_conversations` | get_incremental_conversations（GetIncrementalConversation） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-incremental-conversations) |
| POST | `/conversation/get_owner_conversation` | get_owner_conversation（GetOwnerConversation） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-owner-conversation) |
| POST | `/conversation/get_not_notify_conversation_ids` | get_not_notify_conversation_ids（GetNotNotifyConversationIDs） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-not-notify-conversation-ids) |
| POST | `/conversation/get_pinned_conversation_ids` | get_pinned_conversation_ids（GetPinnedConversationIDs） | 会话 | 旧 token 请求头：`token: <aimToken>` | [详情](./conversation.md#route-post-conversation-get-pinned-conversation-ids) |
| POST | `/privacy/get_stranger_msg_policy` | get_stranger_msg_policy（GetStrangerMsgPolicy） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-privacy-get-stranger-msg-policy) |
| POST | `/privacy/set_stranger_msg_policy` | set_stranger_msg_policy（SetStrangerMsgPolicy） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-privacy-set-stranger-msg-policy) |
| POST | `/privacy/get_stranger_msg_requests` | get_stranger_msg_requests（GetStrangerMsgRequests） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-privacy-get-stranger-msg-requests) |
| POST | `/privacy/respond_stranger_msg_request` | respond_stranger_msg_request（RespondStrangerMsgRequest） | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-privacy-respond-stranger-msg-request) |
| POST | `/rtc/start_call` | start_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-start-call) |
| POST | `/rtc/accept_call` | accept_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-accept-call) |
| POST | `/rtc/reject_call` | reject_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-reject-call) |
| POST | `/rtc/cancel_call` | cancel_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-cancel-call) |
| POST | `/rtc/end_call` | end_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-end-call) |
| POST | `/rtc/get_call_state` | get_call_state | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-get-call-state) |
| POST | `/rtc/get_incoming_calls` | get_incoming_calls | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-get-incoming-calls) |
| POST | `/rtc/get_token` | get_token | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-get-token) |
| POST | `/rtc/group/start_call` | start_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-start-call) |
| POST | `/rtc/group/invite` | invite | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-invite) |
| POST | `/rtc/group/accept_call` | accept_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-accept-call) |
| POST | `/rtc/group/reject_call` | reject_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-reject-call) |
| POST | `/rtc/group/join_call` | join_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-join-call) |
| POST | `/rtc/group/leave_call` | leave_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-leave-call) |
| POST | `/rtc/group/end_call` | end_call | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-end-call) |
| POST | `/rtc/group/remove_member` | remove_member | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-remove-member) |
| POST | `/rtc/group/get_call_state` | get_call_state | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-get-call-state) |
| POST | `/rtc/group/get_participants` | get_participants | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-get-participants) |
| POST | `/rtc/group/get_incoming_calls` | get_incoming_calls | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-get-incoming-calls) |
| POST | `/rtc/group/report_connection` | report_connection | RTC | 旧 token 请求头：`token: <aimToken>` | [详情](./rtc.md#route-post-rtc-group-report-connection) |
| POST | `/rtc/webhook/livekit` | LiveKit Webhook 回调 | RTC | LiveKit Webhook JWT | [详情](./rtc.md#route-post-rtc-webhook-livekit) |
| POST | `/admin/users/:user_id/disable` | disable | 其他 | 管理员：`ginAdminAuth` | [详情](./other.md#route-post-admin-users-user-id-disable) |
| POST | `/admin/users/:user_id/enable` | enable | 其他 | 管理员：`ginAdminAuth` | [详情](./other.md#route-post-admin-users-user-id-enable) |
| GET | `/admin/users/:user_id/status` | status | 其他 | 管理员：`ginAdminAuth` | [详情](./other.md#route-get-admin-users-user-id-status) |
| GET | `/admin/users/:user_id/ban-records` | ban-records | 其他 | 管理员：`ginAdminAuth` | [详情](./other.md#route-get-admin-users-user-id-ban-records) |
| GET | `/admin/users/:user_id/sessions` | sessions | 其他 | 管理员：`ginAdminAuth` | [详情](./other.md#route-get-admin-users-user-id-sessions) |
| POST | `/admin/users/:user_id/force-logout` | force-logout | 其他 | 管理员：`ginAdminAuth` | [详情](./other.md#route-post-admin-users-user-id-force-logout) |
| POST | `/statistics/user/register` | register（UserRegisterCount） | 其他 | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](./other.md#route-post-statistics-user-register) |
| POST | `/statistics/user/active` | active（GetActiveUser） | 其他 | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](./other.md#route-post-statistics-user-active) |
| POST | `/statistics/group/create` | create（GroupCreateCount） | 其他 | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](./other.md#route-post-statistics-group-create) |
| POST | `/statistics/group/active` | active（GetActiveGroup） | 其他 | 管理员：`ginAdminAuth` + `ginRequireAdmin` | [详情](./other.md#route-post-statistics-group-active) |
| POST | `/jssdk/get_conversations` | get_conversations | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-jssdk-get-conversations) |
| POST | `/jssdk/get_active_conversations` | get_active_conversations | 其他 | 旧 token 请求头：`token: <aimToken>` | [详情](./other.md#route-post-jssdk-get-active-conversations) |

