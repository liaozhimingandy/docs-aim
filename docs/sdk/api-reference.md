---
title: "SDK Core 公开 API 参考（165 方法逐条）"
description: "AIM Core SDK 165 个公开方法逐条参考（依据 p7b golden 与源码）"
status: IMPLEMENTED
source:
  repository: aim-core-sdk
  path: "aim_sdk/testdata/p7b_public_api.golden.txt, aim_sdk/*.go, bindings/unified/protocol.go, platforms/{android,ios}, packages/web"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-sdk-reference.mjs
---

# SDK Core 公开 API 参考

> 本页由 `scripts/generate-sdk-reference.mjs` 从 `aim_sdk/testdata/p7b_public_api.golden.txt`（**165** 个公开方法，**165** 条已逐条生成）与 `aim_sdk/*.go` 源码生成，`generated: true`。
> SDK 版本：`v27.1.0-beta`；源码 Commit：`9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`；生成日期：2026-12-29。
> 签名与源码位置为自动提取；参数业务语义与回调行为以源码和测试为准，示例统一标注 **ILLUSTRATIVE**。

## 口径说明

- 公开 API 口径：`p7b_public_api.golden.txt` **165** 个；`p7b_invoke_registry.golden.txt` 对应统一协议调用面，见 [统一协议方法表](./unified-api.md)。
- 异步形式：`func(callback aim_sdk_callback.Base, operationID string, ...)` 为回调式；其余为同步返回。
- 错误处理：回调式调用失败走 `Base.OnError(errCode, errMsg)`；同步返回 `error` 的方法直接检查 error。
- 跨平台真实方法名对照见 [平台 API 与跨平台对照](./platforms.md)；未核对的方法不得视为平台已实现。
- SDK 测试证据与事件一致性：`bindings/unified/protocol_test.go`、`bindings/unified/event_audit_test.go`、`aim_sdk/testdata/p7b_*`。

## 方法索引（按业务分组）

### 初始化与生命周期（7）

[`CheckResourceLoad`](#sdk-checkresourceload) · [`GetSdkVersion`](#sdk-getsdkversion) · [`InitSDK`](#sdk-initsdk) · [`Invoke`](#sdk-invoke) · [`MethodKind`](#sdk-methodkind) · [`NewLoginMgr`](#sdk-newloginmgr) · [`UnInitSDK`](#sdk-uninitsdk)

### 登录认证与连接管理（8）

[`GetLoginStatus`](#sdk-getloginstatus) · [`GetLoginUserID`](#sdk-getloginuserid) · [`Login`](#sdk-login) · [`Logout`](#sdk-logout) · [`NetworkStatusChanged`](#sdk-networkstatuschanged) · [`SetAppBackgroundStatus`](#sdk-setappbackgroundstatus) · [`SetAppBadge`](#sdk-setappbadge) · [`UpdateFcmToken`](#sdk-updatefcmtoken)

### 事件监听器注册（9）

[`SetAdvancedMsgListener`](#sdk-setadvancedmsglistener) · [`SetBatchMsgListener`](#sdk-setbatchmsglistener) · [`SetConversationListener`](#sdk-setconversationlistener) · [`SetCustomBusinessListener`](#sdk-setcustombusinesslistener) · [`SetEphemeralListener`](#sdk-setephemerallistener) · [`SetFriendListener`](#sdk-setfriendlistener) · [`SetGroupListener`](#sdk-setgrouplistener) · [`SetMessageKvInfoListener`](#sdk-setmessagekvinfolistener) · [`SetUserListener`](#sdk-setuserlistener)

### 官方账号（16）

[`CreateOfficialBroadcast`](#sdk-createofficialbroadcast) · [`CreateOfficialPost`](#sdk-createofficialpost) · [`FollowOfficialAccount`](#sdk-followofficialaccount) · [`GetOfficialAccount`](#sdk-getofficialaccount) · [`GetOfficialFeed`](#sdk-getofficialfeed) · [`GetOfficialPost`](#sdk-getofficialpost) · [`ListFollowedOfficialAccounts`](#sdk-listfollowedofficialaccounts) · [`ListOfficialAccounts`](#sdk-listofficialaccounts) · [`ListOfficialPosts`](#sdk-listofficialposts) · [`OpenOfficialConversation`](#sdk-openofficialconversation) · [`PreviewOfficialBroadcast`](#sdk-previewofficialbroadcast) · [`ResolveOfficialIdentity`](#sdk-resolveofficialidentity) · [`SendOfficialMessage`](#sdk-sendofficialmessage) · [`SetOfficialNotifyPolicy`](#sdk-setofficialnotifypolicy) · [`StartOfficialBroadcast`](#sdk-startofficialbroadcast) · [`UnfollowOfficialAccount`](#sdk-unfollowofficialaccount)

### 阅后即焚（7）

[`GetEphemeralPolicy`](#sdk-getephemeralpolicy) · [`GetViewOnceStatus`](#sdk-getviewoncestatus) · [`OpenViewOnce`](#sdk-openviewonce) · [`ReconcileEphemeral`](#sdk-reconcileephemeral) · [`ReportEphemeralRead`](#sdk-reportephemeralread) · [`SendEphemeralMessage`](#sdk-sendephemeralmessage) · [`SetEphemeralPolicy`](#sdk-setephemeralpolicy)

### 好友与黑名单（16）

[`AcceptFriendApplication`](#sdk-acceptfriendapplication) · [`AddBlack`](#sdk-addblack) · [`AddFriend`](#sdk-addfriend) · [`CheckFriend`](#sdk-checkfriend) · [`DeleteFriend`](#sdk-deletefriend) · [`GetBlackList`](#sdk-getblacklist) · [`GetFriendApplicationListAsApplicant`](#sdk-getfriendapplicationlistasapplicant) · [`GetFriendApplicationListAsRecipient`](#sdk-getfriendapplicationlistasrecipient) · [`GetFriendApplicationUnhandledCount`](#sdk-getfriendapplicationunhandledcount) · [`GetFriendList`](#sdk-getfriendlist) · [`GetFriendListPage`](#sdk-getfriendlistpage) · [`GetSpecifiedFriendsInfo`](#sdk-getspecifiedfriendsinfo) · [`RefuseFriendApplication`](#sdk-refusefriendapplication) · [`RemoveBlack`](#sdk-removeblack) · [`SearchFriends`](#sdk-searchfriends) · [`UpdateFriends`](#sdk-updatefriends)

### 群组管理（28）

[`AcceptGroupApplication`](#sdk-acceptgroupapplication) · [`ChangeGroupMemberMute`](#sdk-changegroupmembermute) · [`ChangeGroupMute`](#sdk-changegroupmute) · [`CreateGroup`](#sdk-creategroup) · [`DismissGroup`](#sdk-dismissgroup) · [`GetGroupApplicationListAsApplicant`](#sdk-getgroupapplicationlistasapplicant) · [`GetGroupApplicationListAsRecipient`](#sdk-getgroupapplicationlistasrecipient) · [`GetGroupApplicationUnhandledCount`](#sdk-getgroupapplicationunhandledcount) · [`GetGroupMemberList`](#sdk-getgroupmemberlist) · [`GetGroupMemberListByJoinTimeFilter`](#sdk-getgroupmemberlistbyjointimefilter) · [`GetGroupMemberOwnerAndAdmin`](#sdk-getgroupmemberownerandadmin) · [`GetJoinedGroupList`](#sdk-getjoinedgrouplist) · [`GetJoinedGroupListPage`](#sdk-getjoinedgrouplistpage) · [`GetSpecifiedGroupMembersInfo`](#sdk-getspecifiedgroupmembersinfo) · [`GetSpecifiedGroupsInfo`](#sdk-getspecifiedgroupsinfo) · [`GetUsersInGroup`](#sdk-getusersingroup) · [`InsertGroupMessageToLocalStorage`](#sdk-insertgroupmessagetolocalstorage) · [`InviteUserToGroup`](#sdk-inviteusertogroup) · [`IsJoinGroup`](#sdk-isjoingroup) · [`JoinGroup`](#sdk-joingroup) · [`KickGroupMember`](#sdk-kickgroupmember) · [`QuitGroup`](#sdk-quitgroup) · [`RefuseGroupApplication`](#sdk-refusegroupapplication) · [`SearchGroupMembers`](#sdk-searchgroupmembers) · [`SearchGroups`](#sdk-searchgroups) · [`SetGroupInfo`](#sdk-setgroupinfo) · [`SetGroupMemberInfo`](#sdk-setgroupmemberinfo) · [`TransferGroupOwner`](#sdk-transfergroupowner)

### 会话管理（14）

[`ClearConversationAndDeleteAllMsg`](#sdk-clearconversationanddeleteallmsg) · [`DeleteConversationAndDeleteAllMsg`](#sdk-deleteconversationanddeleteallmsg) · [`GetAllConversationList`](#sdk-getallconversationlist) · [`GetConversationIDBySessionType`](#sdk-getconversationidbysessiontype) · [`GetConversationListSplit`](#sdk-getconversationlistsplit) · [`GetMultipleConversation`](#sdk-getmultipleconversation) · [`GetOneConversation`](#sdk-getoneconversation) · [`HideAllConversations`](#sdk-hideallconversations) · [`HideConversation`](#sdk-hideconversation) · [`MarkAllConversationMessageAsRead`](#sdk-markallconversationmessageasread) · [`MarkConversationMessageAsRead`](#sdk-markconversationmessageasread) · [`SearchConversation`](#sdk-searchconversation) · [`SetConversation`](#sdk-setconversation) · [`SetConversationDraft`](#sdk-setconversationdraft)

### 用户资料与在线状态（13）

[`AddUserCommand`](#sdk-addusercommand) · [`ChangeInputStates`](#sdk-changeinputstates) · [`DeleteUserCommand`](#sdk-deleteusercommand) · [`GetAllUserCommands`](#sdk-getallusercommands) · [`GetInputStates`](#sdk-getinputstates) · [`GetSelfUserInfo`](#sdk-getselfuserinfo) · [`GetSubscribeUsersStatus`](#sdk-getsubscribeusersstatus) · [`GetUserStatus`](#sdk-getuserstatus) · [`GetUsersInfo`](#sdk-getusersinfo) · [`SetSelfInfo`](#sdk-setselfinfo) · [`SubscribeUsersStatus`](#sdk-subscribeusersstatus) · [`TypingStatusUpdate`](#sdk-typingstatusupdate) · [`UnsubscribeUsersStatus`](#sdk-unsubscribeusersstatus)

### 消息构造（本地创建）（23）

[`CreateAdvancedQuoteMessage`](#sdk-createadvancedquotemessage) · [`CreateAdvancedTextMessage`](#sdk-createadvancedtextmessage) · [`CreateCardMessage`](#sdk-createcardmessage) · [`CreateCustomMessage`](#sdk-createcustommessage) · [`CreateFaceMessage`](#sdk-createfacemessage) · [`CreateFileMessage`](#sdk-createfilemessage) · [`CreateFileMessageByURL`](#sdk-createfilemessagebyurl) · [`CreateFileMessageFromFullPath`](#sdk-createfilemessagefromfullpath) · [`CreateForwardMessage`](#sdk-createforwardmessage) · [`CreateImageMessage`](#sdk-createimagemessage) · [`CreateImageMessageByURL`](#sdk-createimagemessagebyurl) · [`CreateImageMessageFromFullPath`](#sdk-createimagemessagefromfullpath) · [`CreateLocationMessage`](#sdk-createlocationmessage) · [`CreateMergerMessage`](#sdk-createmergermessage) · [`CreateQuoteMessage`](#sdk-createquotemessage) · [`CreateSoundMessage`](#sdk-createsoundmessage) · [`CreateSoundMessageByURL`](#sdk-createsoundmessagebyurl) · [`CreateSoundMessageFromFullPath`](#sdk-createsoundmessagefromfullpath) · [`CreateTextAtMessage`](#sdk-createtextatmessage) · [`CreateTextMessage`](#sdk-createtextmessage) · [`CreateVideoMessage`](#sdk-createvideomessage) · [`CreateVideoMessageByURL`](#sdk-createvideomessagebyurl) · [`CreateVideoMessageFromFullPath`](#sdk-createvideomessagefromfullpath)

### 消息发送、撤回与删除（9）

[`DeleteAllMsgFromLocal`](#sdk-deleteallmsgfromlocal) · [`DeleteAllMsgFromLocalAndSvr`](#sdk-deleteallmsgfromlocalandsvr) · [`DeleteMessage`](#sdk-deletemessage) · [`DeleteMessageFromLocalStorage`](#sdk-deletemessagefromlocalstorage) · [`InsertSingleMessageToLocalStorage`](#sdk-insertsinglemessagetolocalstorage) · [`MarkMessagesAsReadByMsgID`](#sdk-markmessagesasreadbymsgid) · [`RevokeMessage`](#sdk-revokemessage) · [`SendMessage`](#sdk-sendmessage) · [`SendMessageNotOss`](#sdk-sendmessagenotoss)

### 消息历史与搜索（6）

[`FindMessageList`](#sdk-findmessagelist) · [`GetAdvancedHistoryMessageList`](#sdk-getadvancedhistorymessagelist) · [`GetAdvancedHistoryMessageListReverse`](#sdk-getadvancedhistorymessagelistreverse) · [`GetMessageLifecycle`](#sdk-getmessagelifecycle) · [`SearchLocalMessages`](#sdk-searchlocalmessages) · [`SetMessageLocalEx`](#sdk-setmessagelocalex)

### 文件与日志上传（3）

[`Logs`](#sdk-logs) · [`UploadFile`](#sdk-uploadfile) · [`UploadLogs`](#sdk-uploadlogs)

### 隐私与陌生人消息（4）

[`GetStrangerMsgPolicy`](#sdk-getstrangermsgpolicy) · [`GetStrangerMsgRequests`](#sdk-getstrangermsgrequests) · [`RespondStrangerMsgRequest`](#sdk-respondstrangermsgrequest) · [`SetStrangerMsgPolicy`](#sdk-setstrangermsgpolicy)

### 其他公开能力（2）

[`GetAtAllTag`](#sdk-getatalltag) · [`GetTotalUnreadMsgCount`](#sdk-gettotalunreadmsgcount)

## 逐方法参考

## 初始化与生命周期

SDK 初始化、反初始化、版本与通用调用入口。

<a id="sdk-checkresourceload"></a>

### 10. `CheckResourceLoad`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CheckResourceLoad` |
| 签名 | `CheckResourceLoad func(uSDK *LoginMgr, funcName string) error` |
| 返回类型 | `error` |
| 异步形式 | 同步返回 `error` |
| 错误处理 | 直接返回 Go error；由调用方检查并记录 |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/userRelated.go:72` |
| 测试位置 | `aim_sdk/p7b_compat_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `uSDK` | `*LoginMgr` | 按 golden 签名传入 |
| `funcName` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
if err := sdk.CheckResourceLoad(nil, ""); err != nil {
	log.Printf("CheckResourceLoad failed: %v", err)
}
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getsdkversion"></a>

### 79. `GetSdkVersion`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetSdkVersion` |
| 签名 | `GetSdkVersion func() string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: AIMProtocol（协议版本常量）/ 未见同名方法；iOS: AIMProtocol（协议版本常量）/ 未见同名方法；Web: AIMProtocol（协议版本常量）/ 未见同名方法 |
| 源码位置 | `aim_sdk/init_login.go:35` |
| 测试位置 | `aim_sdk/invoke_test.go`、`aim_sdk/p7b_compat_test.go` |

**参数**

无参数。

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.GetSdkVersion()
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-initsdk"></a>

### 94. `InitSDK`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.InitSDK` |
| 签名 | `InitSDK func(listener aim_sdk_callback.OnConnListener, operationID string, config string) bool` |
| 返回类型 | `bool` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: AIMClient.create(config)（伴生对象）；iOS: AIMClient(config:) async throws；Web: new AIMClient(options) + initialize() |
| 源码位置 | `aim_sdk/init_login.go:44` |
| 测试位置 | `aim_sdk/invoke_test.go`、`msgtest/message_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnConnListener` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `config` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.InitSDK(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-invoke"></a>

### 98. `Invoke`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.Invoke` |
| 签名 | `Invoke func(callback aim_sdk_callback.SendMsgCallBack, operationID, method, argsJSON string) (string, error)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/invoke.go:39` |
| 测试位置 | `aim_sdk/invoke_test.go`、`aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.SendMsgCallBack` | 回调接口实现 |
| `operationID` | `(string` | 操作 ID，用于关联回调 |
| `method` | `(string` | 按 golden 签名传入 |
| `argsJSON string)` | `(string` | 按 golden 签名传入 |
| `error` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.Invoke(sendCb, "op-1", , , "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-methodkind"></a>

### 111. `MethodKind`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.MethodKind` |
| 签名 | `MethodKind func(method string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/invoke.go:131` |
| 测试位置 | `aim_sdk/invoke_test.go`、`aim_sdk/p7b_compat_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `method` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.MethodKind("")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-newloginmgr"></a>

### 113. `NewLoginMgr`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.NewLoginMgr` |
| 签名 | `NewLoginMgr func() *LoginMgr` |
| 返回类型 | `*LoginMgr` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/userRelated.go:301` |
| 测试位置 | `aim_sdk/p7br_delegate_test.go`、`aim_sdk/p7b_compat_test.go` |

**参数**

无参数。

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.NewLoginMgr()
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-uninitsdk"></a>

### 159. `UnInitSDK`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UnInitSDK` |
| 签名 | `UnInitSDK func(operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/init_login.go:80` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UnInitSDK("op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 登录认证与连接管理

登录、登出、登录状态、网络与后台状态、推送 Token。

<a id="sdk-getloginstatus"></a>

### 71. `GetLoginStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetLoginStatus` |
| 签名 | `GetLoginStatus func(operationID string) int` |
| 返回类型 | `int` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: AIMClient.status()；iOS: AIMClient.status()；Web: AIMClient.status() |
| 源码位置 | `aim_sdk/init_login.go:105` |
| 测试位置 | `aim_sdk/p7br_delegate_test.go`、`legacyadapter/adapter_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.GetLoginStatus("op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getloginuserid"></a>

### 72. `GetLoginUserID`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetLoginUserID` |
| 签名 | `GetLoginUserID func() string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/init_login.go:118` |
| 测试位置 | `aim_sdk/p7br_delegate_test.go`、`legacyadapter/adapter_test.go` |

**参数**

无参数。

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.GetLoginUserID()
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-login"></a>

### 105. `Login`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.Login` |
| 签名 | `Login func(callback aim_sdk_callback.Base, operationID string, userID, token string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: AIMClient.login(userID, token)；iOS: AIMClient.login(userID:token:)；Web: AIMClient.login(options: LoginOptions) |
| 源码位置 | `aim_sdk/init_login.go:90` |
| 测试位置 | `aim_sdk/invoke_test.go`、`aim_sdk/p7br_delegate_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userID` | `string` | 按 golden 签名传入 |
| `token` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.Login(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-logout"></a>

### 106. `Logout`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.Logout` |
| 签名 | `Logout func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: AIMClient.logout()；iOS: AIMClient.logout()；Web: AIMClient.logout() |
| 源码位置 | `aim_sdk/init_login.go:94` |
| 测试位置 | `client/client_test.go`、`client/p7b_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.Logout(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-networkstatuschanged"></a>

### 112. `NetworkStatusChanged`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.NetworkStatusChanged` |
| 签名 | `NetworkStatusChanged func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/init_login.go:101` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.NetworkStatusChanged(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setappbackgroundstatus"></a>

### 136. `SetAppBackgroundStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetAppBackgroundStatus` |
| 签名 | `SetAppBackgroundStatus func(callback aim_sdk_callback.Base, operationID string, isBackground bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/init_login.go:98` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `isBackground` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetAppBackgroundStatus(cb, "op-1", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setappbadge"></a>

### 137. `SetAppBadge`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetAppBadge` |
| 签名 | `SetAppBadge func(callback aim_sdk_callback.Base, operationID string, appUnreadCount int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/third.go:27` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `appUnreadCount` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetAppBadge(cb, "op-1", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-updatefcmtoken"></a>

### 162. `UpdateFcmToken`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UpdateFcmToken` |
| 签名 | `UpdateFcmToken func(callback aim_sdk_callback.Base, operationID, fcmToken string, expireTime int64)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/third.go:23` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `fcmToken` | `string` | 按 golden 签名传入 |
| `expireTime` | `int64` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UpdateFcmToken(cb, "op-1", "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 事件监听器注册

连接、好友、群组、会话、高级消息、批量消息、用户、业务消息、阅后即焚监听器。

<a id="sdk-setadvancedmsglistener"></a>

### 135. `SetAdvancedMsgListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetAdvancedMsgListener` |
| 签名 | `SetAdvancedMsgListener func(listener aim_sdk_callback.OnAdvancedMsgListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:29` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnAdvancedMsgListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetAdvancedMsgListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setbatchmsglistener"></a>

### 138. `SetBatchMsgListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetBatchMsgListener` |
| 签名 | `SetBatchMsgListener func(listener aim_sdk_callback.OnBatchMsgListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:33` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnBatchMsgListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetBatchMsgListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setconversationlistener"></a>

### 141. `SetConversationListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetConversationListener` |
| 签名 | `SetConversationListener func(listener aim_sdk_callback.OnConversationListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:25` |
| 测试位置 | `client/p7b_test.go`、`legacyadapter/adapter_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnConversationListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetConversationListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setcustombusinesslistener"></a>

### 142. `SetCustomBusinessListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetCustomBusinessListener` |
| 签名 | `SetCustomBusinessListener func(listener aim_sdk_callback.OnCustomBusinessListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:46` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnCustomBusinessListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetCustomBusinessListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setephemerallistener"></a>

### 143. `SetEphemeralListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetEphemeralListener` |
| 签名 | `SetEphemeralListener func(listener aim_sdk_callback.OnEphemeralListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:26` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnEphemeralListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetEphemeralListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setfriendlistener"></a>

### 145. `SetFriendListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetFriendListener` |
| 签名 | `SetFriendListener func(listener aim_sdk_callback.OnFriendshipListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:42` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnFriendshipListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetFriendListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setgrouplistener"></a>

### 147. `SetGroupListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetGroupListener` |
| 签名 | `SetGroupListener func(listener aim_sdk_callback.OnGroupListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:21` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnGroupListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetGroupListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setmessagekvinfolistener"></a>

### 149. `SetMessageKvInfoListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetMessageKvInfoListener` |
| 签名 | `SetMessageKvInfoListener func(listener aim_sdk_callback.OnMessageKvInfoListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:50` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnMessageKvInfoListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetMessageKvInfoListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setuserlistener"></a>

### 154. `SetUserListener`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetUserListener` |
| 签名 | `SetUserListener func(listener aim_sdk_callback.OnUserListener)` |
| 返回类型 | `无返回值` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/listener.go:37` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `listener` | `aim_sdk_callback.OnUserListener` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetUserListener(cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 官方账号

官方账号列表/详情、关注、消息、内容、广播与通知策略。

<a id="sdk-createofficialbroadcast"></a>

### 27. `CreateOfficialBroadcast`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateOfficialBroadcast` |
| 签名 | `CreateOfficialBroadcast func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.CreateBroadcastReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:138` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.CreateBroadcastReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.CreateOfficialBroadcast(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createofficialpost"></a>

### 28. `CreateOfficialPost`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateOfficialPost` |
| 签名 | `CreateOfficialPost func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.CreatePostReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:134` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.CreatePostReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.CreateOfficialPost(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-followofficialaccount"></a>

### 47. `FollowOfficialAccount`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.FollowOfficialAccount` |
| 签名 | `FollowOfficialAccount func(callback aim_sdk_callback.Base, operationID string, accountID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:98` |
| 测试位置 | `aim_sdk/official_test.go`、`client/im_official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `accountID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.FollowOfficialAccount(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getofficialaccount"></a>

### 75. `GetOfficialAccount`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetOfficialAccount` |
| 签名 | `GetOfficialAccount func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.GetAccountReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:90` |
| 测试位置 | `aim_sdk/official_test.go`、`client/im_official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.GetAccountReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetOfficialAccount(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getofficialfeed"></a>

### 76. `GetOfficialFeed`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetOfficialFeed` |
| 签名 | `GetOfficialFeed func(callback aim_sdk_callback.Base, operationID string, page int32, pageSize int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:122` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `page` | `int32` | 按 golden 签名传入 |
| `pageSize` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetOfficialFeed(cb, "op-1", 0, 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getofficialpost"></a>

### 77. `GetOfficialPost`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetOfficialPost` |
| 签名 | `GetOfficialPost func(callback aim_sdk_callback.Base, operationID string, postID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:130` |
| 测试位置 | `aim_sdk/official_test.go`、`client/im_official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `postID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetOfficialPost(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-listfollowedofficialaccounts"></a>

### 102. `ListFollowedOfficialAccounts`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ListFollowedOfficialAccounts` |
| 签名 | `ListFollowedOfficialAccounts func(callback aim_sdk_callback.Base, operationID string, page int32, pageSize int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:110` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `page` | `int32` | 按 golden 签名传入 |
| `pageSize` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ListFollowedOfficialAccounts(cb, "op-1", 0, 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-listofficialaccounts"></a>

### 103. `ListOfficialAccounts`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ListOfficialAccounts` |
| 签名 | `ListOfficialAccounts func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.ListAccountsReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:86` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.ListAccountsReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ListOfficialAccounts(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-listofficialposts"></a>

### 104. `ListOfficialPosts`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ListOfficialPosts` |
| 签名 | `ListOfficialPosts func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.ListPostsReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:126` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.ListPostsReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ListOfficialPosts(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-openofficialconversation"></a>

### 114. `OpenOfficialConversation`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.OpenOfficialConversation` |
| 签名 | `OpenOfficialConversation func(callback aim_sdk_callback.Base, operationID string, accountID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:114` |
| 测试位置 | `aim_sdk/official_test.go`、`client/im_official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `accountID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.OpenOfficialConversation(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-previewofficialbroadcast"></a>

### 116. `PreviewOfficialBroadcast`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.PreviewOfficialBroadcast` |
| 签名 | `PreviewOfficialBroadcast func(callback aim_sdk_callback.Base, operationID string, broadcastID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:142` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `broadcastID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.PreviewOfficialBroadcast(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-resolveofficialidentity"></a>

### 123. `ResolveOfficialIdentity`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ResolveOfficialIdentity` |
| 签名 | `ResolveOfficialIdentity func(callback aim_sdk_callback.Base, operationID string, imUserID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:94` |
| 测试位置 | `aim_sdk/official_test.go`、`client/im_official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `imUserID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ResolveOfficialIdentity(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-sendofficialmessage"></a>

### 134. `SendOfficialMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SendOfficialMessage` |
| 签名 | `SendOfficialMessage func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.SendOfficialMessageReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:118` |
| 测试位置 | `aim_sdk/official_test.go`、`client/im_official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.SendOfficialMessageReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SendOfficialMessage(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setofficialnotifypolicy"></a>

### 151. `SetOfficialNotifyPolicy`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetOfficialNotifyPolicy` |
| 签名 | `SetOfficialNotifyPolicy func(callback aim_sdk_callback.Base, operationID string, req *pbofficial.UpdateNotifyPolicyReq)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:106` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `*pbofficial.UpdateNotifyPolicyReq` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetOfficialNotifyPolicy(cb, "op-1", nil)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-startofficialbroadcast"></a>

### 155. `StartOfficialBroadcast`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.StartOfficialBroadcast` |
| 签名 | `StartOfficialBroadcast func(callback aim_sdk_callback.Base, operationID string, broadcastID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:146` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `broadcastID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.StartOfficialBroadcast(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-unfollowofficialaccount"></a>

### 160. `UnfollowOfficialAccount`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UnfollowOfficialAccount` |
| 签名 | `UnfollowOfficialAccount func(callback aim_sdk_callback.Base, operationID string, accountID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/official.go:102` |
| 测试位置 | `aim_sdk/official_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `accountID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UnfollowOfficialAccount(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 阅后即焚

阅后即焚策略、发送、打开、已读上报、状态查询与对账。

<a id="sdk-getephemeralpolicy"></a>

### 56. `GetEphemeralPolicy`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetEphemeralPolicy` |
| 签名 | `GetEphemeralPolicy func(callback aim_sdk_callback.Base, operationID string, conversationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:48` |
| 测试位置 | `pkg/api/ephemeral_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetEphemeralPolicy(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getviewoncestatus"></a>

### 91. `GetViewOnceStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetViewOnceStatus` |
| 签名 | `GetViewOnceStatus func(callback aim_sdk_callback.Base, operationID string, conversationID string, messageID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:79` |
| 测试位置 | `pkg/ephemeral/service_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `messageID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetViewOnceStatus(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-openviewonce"></a>

### 115. `OpenViewOnce`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.OpenViewOnce` |
| 签名 | `OpenViewOnce func(callback aim_sdk_callback.Base, operationID string, conversationID string, messageID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:89` |
| 测试位置 | `pkg/ephemeral/service_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `messageID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.OpenViewOnce(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-reconcileephemeral"></a>

### 118. `ReconcileEphemeral`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ReconcileEphemeral` |
| 签名 | `ReconcileEphemeral func(callback aim_sdk_callback.Base, operationID string, conversationID string, messageIDsJSON string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:69` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `messageIDsJSON` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ReconcileEphemeral(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-reportephemeralread"></a>

### 122. `ReportEphemeralRead`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ReportEphemeralRead` |
| 签名 | `ReportEphemeralRead func(callback aim_sdk_callback.Base, operationID string, conversationID string, messageIDsJSON string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:64` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `messageIDsJSON` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ReportEphemeralRead(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-sendephemeralmessage"></a>

### 131. `SendEphemeralMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SendEphemeralMessage` |
| 签名 | `SendEphemeralMessage func(callback aim_sdk_callback.SendMsgCallBack, operationID string, message, recvID, groupID, offlinePushInfo string, isOnlineOnly bool, mode string, durationSeconds int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:134` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.SendMsgCallBack` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `message` | `string` | 按 golden 签名传入 |
| `recvID` | `string` | 按 golden 签名传入 |
| `groupID` | `string` | 按 golden 签名传入 |
| `offlinePushInfo` | `string` | 按 golden 签名传入 |
| `isOnlineOnly` | `bool` | 按 golden 签名传入 |
| `mode` | `string` | 按 golden 签名传入 |
| `durationSeconds` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SendEphemeralMessage(sendCb, "op-1", "", "", "", "", false, "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setephemeralpolicy"></a>

### 144. `SetEphemeralPolicy`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetEphemeralPolicy` |
| 签名 | `SetEphemeralPolicy func(callback aim_sdk_callback.Base, operationID string, conversationID string, mode string, durationSeconds int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:55` |
| 测试位置 | `pkg/api/ephemeral_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `mode` | `string` | 按 golden 签名传入 |
| `durationSeconds` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetEphemeralPolicy(cb, "op-1", "", "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 好友与黑名单

好友申请、好友列表与检索、备注更新、黑名单。

<a id="sdk-acceptfriendapplication"></a>

### 1. `AcceptFriendApplication`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.AcceptFriendApplication` |
| 签名 | `AcceptFriendApplication func(callback aim_sdk_callback.Base, operationID string, userIDHandleMsg string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:59` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDHandleMsg` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.AcceptFriendApplication(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-addblack"></a>

### 3. `AddBlack`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.AddBlack` |
| 签名 | `AddBlack func(callback aim_sdk_callback.Base, operationID string, blackUserID string, ex string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:67` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `blackUserID` | `string` | 按 golden 签名传入 |
| `ex` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.AddBlack(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-addfriend"></a>

### 4. `AddFriend`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.AddFriend` |
| 签名 | `AddFriend func(callback aim_sdk_callback.Base, operationID string, userIDReqMsg string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: ImApi.addFriend(toUserID, reqMsg)；iOS: im.addFriend(toUserID:reqMsg:)；Web: IMAPI.addFriend(toUserID, reqMsg) |
| 源码位置 | `aim_sdk/relation.go:39` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDReqMsg` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.AddFriend(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-checkfriend"></a>

### 9. `CheckFriend`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CheckFriend` |
| 签名 | `CheckFriend func(callback aim_sdk_callback.Base, operationID string, userIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:35` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.CheckFriend(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-deletefriend"></a>

### 41. `DeleteFriend`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteFriend` |
| 签名 | `DeleteFriend func(callback aim_sdk_callback.Base, operationID string, friendUserID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:47` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `friendUserID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteFriend(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getblacklist"></a>

### 53. `GetBlackList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetBlackList` |
| 签名 | `GetBlackList func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:71` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetBlackList(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getfriendapplicationlistasapplicant"></a>

### 57. `GetFriendApplicationListAsApplicant`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetFriendApplicationListAsApplicant` |
| 签名 | `GetFriendApplicationListAsApplicant func(callback aim_sdk_callback.Base, operationID, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:55` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetFriendApplicationListAsApplicant(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getfriendapplicationlistasrecipient"></a>

### 58. `GetFriendApplicationListAsRecipient`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetFriendApplicationListAsRecipient` |
| 签名 | `GetFriendApplicationListAsRecipient func(callback aim_sdk_callback.Base, operationID, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:51` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetFriendApplicationListAsRecipient(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getfriendapplicationunhandledcount"></a>

### 59. `GetFriendApplicationUnhandledCount`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetFriendApplicationUnhandledCount` |
| 签名 | `GetFriendApplicationUnhandledCount func(callback aim_sdk_callback.Base, operationID, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:79` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetFriendApplicationUnhandledCount(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getfriendlist"></a>

### 60. `GetFriendList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetFriendList` |
| 签名 | `GetFriendList func(callback aim_sdk_callback.Base, operationID string, filterBlack bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: ImApi.friends()；iOS: im.friends()；Web: IMAPI.friends() |
| 源码位置 | `aim_sdk/relation.go:23` |
| 测试位置 | `pkg/db/friend_model_test.go`、`test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `filterBlack` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetFriendList(cb, "op-1", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getfriendlistpage"></a>

### 61. `GetFriendListPage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetFriendListPage` |
| 签名 | `GetFriendListPage func(callback aim_sdk_callback.Base, operationID string, offset int32, count int32, filterBlack bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:27` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `offset` | `int32` | 按 golden 签名传入 |
| `count` | `int32` | 按 golden 签名传入 |
| `filterBlack` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetFriendListPage(cb, "op-1", 0, 0, false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getspecifiedfriendsinfo"></a>

### 81. `GetSpecifiedFriendsInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetSpecifiedFriendsInfo` |
| 签名 | `GetSpecifiedFriendsInfo func(callback aim_sdk_callback.Base, operationID string, userIDList string, filterBlack bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:19` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDList` | `string` | 按 golden 签名传入 |
| `filterBlack` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetSpecifiedFriendsInfo(cb, "op-1", "", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-refusefriendapplication"></a>

### 119. `RefuseFriendApplication`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.RefuseFriendApplication` |
| 签名 | `RefuseFriendApplication func(callback aim_sdk_callback.Base, operationID string, userIDHandleMsg string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:63` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDHandleMsg` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.RefuseFriendApplication(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-removeblack"></a>

### 121. `RemoveBlack`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.RemoveBlack` |
| 签名 | `RemoveBlack func(callback aim_sdk_callback.Base, operationID string, removeUserID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:75` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `removeUserID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.RemoveBlack(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-searchfriends"></a>

### 127. `SearchFriends`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SearchFriends` |
| 签名 | `SearchFriends func(callback aim_sdk_callback.Base, operationID string, searchParam string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:31` |
| 测试位置 | `test/friend_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `searchParam` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SearchFriends(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-updatefriends"></a>

### 163. `UpdateFriends`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UpdateFriends` |
| 签名 | `UpdateFriends func(callback aim_sdk_callback.Base, operationID string, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/relation.go:43` |
| 测试位置 | `third_party/aim-tools/apiresp/resp_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UpdateFriends(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 群组管理

群创建、群资料、成员管理、禁言、申请、转让群主。

<a id="sdk-acceptgroupapplication"></a>

### 2. `AcceptGroupApplication`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.AcceptGroupApplication` |
| 签名 | `AcceptGroupApplication func(callback aim_sdk_callback.Base, operationID string, groupID string, fromUserID string, handleMsg string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:115` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `fromUserID` | `string` | 按 golden 签名传入 |
| `handleMsg` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.AcceptGroupApplication(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-changegroupmembermute"></a>

### 6. `ChangeGroupMemberMute`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ChangeGroupMemberMute` |
| 签名 | `ChangeGroupMemberMute func(callback aim_sdk_callback.Base, operationID string, groupID string, userID string, mutedSeconds int)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:39` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `userID` | `string` | 按 golden 签名传入 |
| `mutedSeconds` | `int` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ChangeGroupMemberMute(cb, "op-1", "", "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-changegroupmute"></a>

### 7. `ChangeGroupMute`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ChangeGroupMute` |
| 签名 | `ChangeGroupMute func(callback aim_sdk_callback.Base, operationID string, groupID string, isMute bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:35` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `isMute` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ChangeGroupMute(cb, "op-1", "", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-creategroup"></a>

### 21. `CreateGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateGroup` |
| 签名 | `CreateGroup func(callback aim_sdk_callback.Base, operationID string, groupReqInfo string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: ImApi.createGroup(groupName, memberUserIDs)；iOS: im.createGroup(groupName:memberUserIDs:)；Web: IMAPI.createGroup(groupName, memberUserIDs) |
| 源码位置 | `aim_sdk/group.go:19` |
| 测试位置 | `pkg/api/qr_test.go`、`test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupReqInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.CreateGroup(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-dismissgroup"></a>

### 45. `DismissGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DismissGroup` |
| 签名 | `DismissGroup func(callback aim_sdk_callback.Base, operationID string, groupID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:31` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DismissGroup(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getgroupapplicationlistasapplicant"></a>

### 62. `GetGroupApplicationListAsApplicant`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetGroupApplicationListAsApplicant` |
| 签名 | `GetGroupApplicationListAsApplicant func(callback aim_sdk_callback.Base, operationID, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:95` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetGroupApplicationListAsApplicant(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getgroupapplicationlistasrecipient"></a>

### 63. `GetGroupApplicationListAsRecipient`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetGroupApplicationListAsRecipient` |
| 签名 | `GetGroupApplicationListAsRecipient func(callback aim_sdk_callback.Base, operationID, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:91` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetGroupApplicationListAsRecipient(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getgroupapplicationunhandledcount"></a>

### 64. `GetGroupApplicationUnhandledCount`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetGroupApplicationUnhandledCount` |
| 签名 | `GetGroupApplicationUnhandledCount func(callback aim_sdk_callback.Base, operationID string, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:123` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetGroupApplicationUnhandledCount(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getgroupmemberlist"></a>

### 65. `GetGroupMemberList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetGroupMemberList` |
| 签名 | `GetGroupMemberList func(callback aim_sdk_callback.Base, operationID string, groupID string, filter int32, offset int32, count int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:87` |
| 测试位置 | `pkg/db/group_model_test.go`、`test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `filter` | `int32` | 按 golden 签名传入 |
| `offset` | `int32` | 按 golden 签名传入 |
| `count` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetGroupMemberList(cb, "op-1", "", 0, 0, 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getgroupmemberlistbyjointimefilter"></a>

### 66. `GetGroupMemberListByJoinTimeFilter`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetGroupMemberListByJoinTimeFilter` |
| 签名 | `GetGroupMemberListByJoinTimeFilter func(callback aim_sdk_callback.Base, operationID string, groupID string, offset int32, count int32, joinTimeBegin int64, joinTimeEnd int64, filterUserIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:79` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `offset` | `int32` | 按 golden 签名传入 |
| `count` | `int32` | 按 golden 签名传入 |
| `joinTimeBegin` | `int64` | 按 golden 签名传入 |
| `joinTimeEnd` | `int64` | 按 golden 签名传入 |
| `filterUserIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetGroupMemberListByJoinTimeFilter(cb, "op-1", "", 0, 0, 0, 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getgroupmemberownerandadmin"></a>

### 67. `GetGroupMemberOwnerAndAdmin`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetGroupMemberOwnerAndAdmin` |
| 签名 | `GetGroupMemberOwnerAndAdmin func(callback aim_sdk_callback.Base, operationID string, groupID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:75` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetGroupMemberOwnerAndAdmin(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getjoinedgrouplist"></a>

### 69. `GetJoinedGroupList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetJoinedGroupList` |
| 签名 | `GetJoinedGroupList func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:59` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetJoinedGroupList(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getjoinedgrouplistpage"></a>

### 70. `GetJoinedGroupListPage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetJoinedGroupListPage` |
| 签名 | `GetJoinedGroupListPage func(callback aim_sdk_callback.Base, operationID string, offset, count int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:63` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `offset` | `int32` | 按 golden 签名传入 |
| `count` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetJoinedGroupListPage(cb, "op-1", 0, 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getspecifiedgroupmembersinfo"></a>

### 82. `GetSpecifiedGroupMembersInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetSpecifiedGroupMembersInfo` |
| 签名 | `GetSpecifiedGroupMembersInfo func(callback aim_sdk_callback.Base, operationID string, groupID string, userIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:83` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `userIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetSpecifiedGroupMembersInfo(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getspecifiedgroupsinfo"></a>

### 83. `GetSpecifiedGroupsInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetSpecifiedGroupsInfo` |
| 签名 | `GetSpecifiedGroupsInfo func(callback aim_sdk_callback.Base, operationID string, groupIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:67` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetSpecifiedGroupsInfo(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getusersingroup"></a>

### 89. `GetUsersInGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetUsersInGroup` |
| 签名 | `GetUsersInGroup func(callback aim_sdk_callback.Base, operationID string, groupID, userIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:107` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `userIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetUsersInGroup(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-insertgroupmessagetolocalstorage"></a>

### 95. `InsertGroupMessageToLocalStorage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.InsertGroupMessageToLocalStorage` |
| 签名 | `InsertGroupMessageToLocalStorage func(callback aim_sdk_callback.Base, operationID string, message string, groupID string, sendID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:247` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `message` | `string` | 按 golden 签名传入 |
| `groupID` | `string` | 按 golden 签名传入 |
| `sendID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.InsertGroupMessageToLocalStorage(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-inviteusertogroup"></a>

### 97. `InviteUserToGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.InviteUserToGroup` |
| 签名 | `InviteUserToGroup func(callback aim_sdk_callback.Base, operationID string, groupID string, reason string, userIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:111` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `reason` | `string` | 按 golden 签名传入 |
| `userIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.InviteUserToGroup(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-isjoingroup"></a>

### 99. `IsJoinGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.IsJoinGroup` |
| 签名 | `IsJoinGroup func(callback aim_sdk_callback.Base, operationID string, groupID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:103` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.IsJoinGroup(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-joingroup"></a>

### 100. `JoinGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.JoinGroup` |
| 签名 | `JoinGroup func(callback aim_sdk_callback.Base, operationID string, groupID string, reqMsg string, joinSource int32, ex string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:23` |
| 测试位置 | `rtc/group_test.go`、`test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `reqMsg` | `string` | 按 golden 签名传入 |
| `joinSource` | `int32` | 按 golden 签名传入 |
| `ex` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.JoinGroup(cb, "op-1", "", "", 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-kickgroupmember"></a>

### 101. `KickGroupMember`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.KickGroupMember` |
| 签名 | `KickGroupMember func(callback aim_sdk_callback.Base, operationID string, groupID string, reason string, userIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:47` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `reason` | `string` | 按 golden 签名传入 |
| `userIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.KickGroupMember(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-quitgroup"></a>

### 117. `QuitGroup`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.QuitGroup` |
| 签名 | `QuitGroup func(callback aim_sdk_callback.Base, operationID string, groupID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:27` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.QuitGroup(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-refusegroupapplication"></a>

### 120. `RefuseGroupApplication`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.RefuseGroupApplication` |
| 签名 | `RefuseGroupApplication func(callback aim_sdk_callback.Base, operationID string, groupID string, fromUserID string, handleMsg string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:119` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `fromUserID` | `string` | 按 golden 签名传入 |
| `handleMsg` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.RefuseGroupApplication(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-searchgroupmembers"></a>

### 128. `SearchGroupMembers`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SearchGroupMembers` |
| 签名 | `SearchGroupMembers func(callback aim_sdk_callback.Base, operationID string, searchParam string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:99` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `searchParam` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SearchGroupMembers(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-searchgroups"></a>

### 129. `SearchGroups`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SearchGroups` |
| 签名 | `SearchGroups func(callback aim_sdk_callback.Base, operationID string, searchParam string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:71` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `searchParam` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SearchGroups(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setgroupinfo"></a>

### 146. `SetGroupInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetGroupInfo` |
| 签名 | `SetGroupInfo func(callback aim_sdk_callback.Base, operationID string, groupInfo string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:51` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetGroupInfo(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setgroupmemberinfo"></a>

### 148. `SetGroupMemberInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetGroupMemberInfo` |
| 签名 | `SetGroupMemberInfo func(callback aim_sdk_callback.Base, operationID string, groupMemberInfo string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:55` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupMemberInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetGroupMemberInfo(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-transfergroupowner"></a>

### 157. `TransferGroupOwner`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.TransferGroupOwner` |
| 签名 | `TransferGroupOwner func(callback aim_sdk_callback.Base, operationID string, groupID string, newOwnerUserID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/group.go:43` |
| 测试位置 | `test/group_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `groupID` | `string` | 按 golden 签名传入 |
| `newOwnerUserID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.TransferGroupOwner(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 会话管理

会话查询、置顶/免打扰、草稿、清空、隐藏、已读。

<a id="sdk-clearconversationanddeleteallmsg"></a>

### 11. `ClearConversationAndDeleteAllMsg`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ClearConversationAndDeleteAllMsg` |
| 签名 | `ClearConversationAndDeleteAllMsg func(callback aim_sdk_callback.Base, operationID string, conversationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:235` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ClearConversationAndDeleteAllMsg(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-deleteconversationanddeleteallmsg"></a>

### 40. `DeleteConversationAndDeleteAllMsg`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteConversationAndDeleteAllMsg` |
| 签名 | `DeleteConversationAndDeleteAllMsg func(callback aim_sdk_callback.Base, operationID string, conversationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:239` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteConversationAndDeleteAllMsg(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getallconversationlist"></a>

### 50. `GetAllConversationList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetAllConversationList` |
| 签名 | `GetAllConversationList func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: ImApi.conversations()；iOS: im.conversations()；Web: IMAPI.conversations() |
| 源码位置 | `aim_sdk/conversation_msg.go:23` |
| 测试位置 | `aim_sdk/p7br_delegate_test.go`、`test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetAllConversationList(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getconversationidbysessiontype"></a>

### 54. `GetConversationIDBySessionType`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetConversationIDBySessionType` |
| 签名 | `GetConversationIDBySessionType func(operationID string, sourceID string, sessionType int) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:144` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `sourceID` | `string` | 按 golden 签名传入 |
| `sessionType` | `int` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.GetConversationIDBySessionType("op-1", "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getconversationlistsplit"></a>

### 55. `GetConversationListSplit`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetConversationListSplit` |
| 签名 | `GetConversationListSplit func(callback aim_sdk_callback.Base, operationID string, offset int, count int)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: ImApi.conversations()；iOS: im.conversations()；Web: IMAPI.conversations() |
| 源码位置 | `aim_sdk/conversation_msg.go:41` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `offset` | `int` | 按 golden 签名传入 |
| `count` | `int` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetConversationListSplit(cb, "op-1", 0, 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getmultipleconversation"></a>

### 74. `GetMultipleConversation`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetMultipleConversation` |
| 签名 | `GetMultipleConversation func(callback aim_sdk_callback.Base, operationID string, conversationIDList string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:49` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationIDList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetMultipleConversation(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getoneconversation"></a>

### 78. `GetOneConversation`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetOneConversation` |
| 签名 | `GetOneConversation func(callback aim_sdk_callback.Base, operationID string, sessionType int32, sourceID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:45` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `sessionType` | `int32` | 按 golden 签名传入 |
| `sourceID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetOneConversation(cb, "op-1", 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-hideallconversations"></a>

### 92. `HideAllConversations`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.HideAllConversations` |
| 签名 | `HideAllConversations func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:223` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.HideAllConversations(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-hideconversation"></a>

### 93. `HideConversation`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.HideConversation` |
| 签名 | `HideConversation func(callback aim_sdk_callback.Base, operationID string, conversationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:57` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.HideConversation(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-markallconversationmessageasread"></a>

### 108. `MarkAllConversationMessageAsRead`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.MarkAllConversationMessageAsRead` |
| 签名 | `MarkAllConversationMessageAsRead func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:207` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.MarkAllConversationMessageAsRead(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-markconversationmessageasread"></a>

### 109. `MarkConversationMessageAsRead`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.MarkConversationMessageAsRead` |
| 签名 | `MarkConversationMessageAsRead func(callback aim_sdk_callback.Base, operationID string, conversationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: ImApi.markConversationRead(conversationID)；iOS: im.markConversationRead(conversationID:)；Web: IMAPI.markConversationRead(conversationID) |
| 源码位置 | `aim_sdk/conversation_msg.go:203` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.MarkConversationMessageAsRead(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-searchconversation"></a>

### 126. `SearchConversation`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SearchConversation` |
| 签名 | `SearchConversation func(callback aim_sdk_callback.Base, operationID string, searchParam string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:258` |
| 测试位置 | `client/p7b_test.go`、`legacyadapter/adapter_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `searchParam` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SearchConversation(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setconversation"></a>

### 139. `SetConversation`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetConversation` |
| 签名 | `SetConversation func(callback aim_sdk_callback.Base, operationID string, conversationID string, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: ImApi.setConversation(...)；iOS: im.setConversation(...)；Web: IMAPI.setConversation(...) |
| 源码位置 | `aim_sdk/conversation_msg.go:53` |
| 测试位置 | `client/p7b_test.go`、`legacyadapter/adapter_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetConversation(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setconversationdraft"></a>

### 140. `SetConversationDraft`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetConversationDraft` |
| 签名 | `SetConversationDraft func(callback aim_sdk_callback.Base, operationID string, conversationID string, draftText string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:61` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `draftText` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetConversationDraft(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 用户资料与在线状态

个人资料、用户查询、用户名、订阅在线状态、用户命令、输入状态。

<a id="sdk-addusercommand"></a>

### 5. `AddUserCommand`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.AddUserCommand` |
| 签名 | `AddUserCommand func(callback aim_sdk_callback.Base, operationID string, Type int32, uuid string, value string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/user.go:41` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `Type` | `int32` | 按 golden 签名传入 |
| `uuid` | `string` | 按 golden 签名传入 |
| `value` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.AddUserCommand(cb, "op-1", 0, "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-changeinputstates"></a>

### 8. `ChangeInputStates`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.ChangeInputStates` |
| 签名 | `ChangeInputStates func(callback aim_sdk_callback.Base, operationID string, conversationID string, focus bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:262` |
| 测试位置 | `test/empty_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `focus` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.ChangeInputStates(cb, "op-1", "", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-deleteusercommand"></a>

### 44. `DeleteUserCommand`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteUserCommand` |
| 签名 | `DeleteUserCommand func(callback aim_sdk_callback.Base, operationID string, Type int32, uuid string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/user.go:46` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `Type` | `int32` | 按 golden 签名传入 |
| `uuid` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteUserCommand(cb, "op-1", 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getallusercommands"></a>

### 51. `GetAllUserCommands`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetAllUserCommands` |
| 签名 | `GetAllUserCommands func(callback aim_sdk_callback.Base, operationID string, Type int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/user.go:51` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `Type` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetAllUserCommands(cb, "op-1", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getinputstates"></a>

### 68. `GetInputStates`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetInputStates` |
| 签名 | `GetInputStates func(callback aim_sdk_callback.Base, operationID string, conversationID string, userID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:266` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `userID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetInputStates(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getselfuserinfo"></a>

### 80. `GetSelfUserInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetSelfUserInfo` |
| 签名 | `GetSelfUserInfo func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: UserApi.self()；iOS: user.self()；Web: IMAPI.self() / UserAPI |
| 源码位置 | `aim_sdk/user.go:36` |
| 测试位置 | `test/user_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetSelfUserInfo(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getsubscribeusersstatus"></a>

### 86. `GetSubscribeUsersStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetSubscribeUsersStatus` |
| 签名 | `GetSubscribeUsersStatus func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/online.go:18` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetSubscribeUsersStatus(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getuserstatus"></a>

### 88. `GetUserStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetUserStatus` |
| 签名 | `GetUserStatus func(callback aim_sdk_callback.Base, operationID string, userIDs string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/online.go:23` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDs` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetUserStatus(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getusersinfo"></a>

### 90. `GetUsersInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetUsersInfo` |
| 签名 | `GetUsersInfo func(callback aim_sdk_callback.Base, operationID string, userIDs string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/user.go:21` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDs` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetUsersInfo(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setselfinfo"></a>

### 152. `SetSelfInfo`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetSelfInfo` |
| 签名 | `SetSelfInfo func(callback aim_sdk_callback.Base, operationID string, userInfo string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: ImApi.updateSelfInfo(nickname, faceURL, ex)；iOS: im.updateSelfInfo(nickname:faceURL:ex:)；Web: IMAPI.updateSelfInfo(nickname, faceURL, ex) |
| 源码位置 | `aim_sdk/user.go:26` |
| 测试位置 | `test/user_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetSelfInfo(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-subscribeusersstatus"></a>

### 156. `SubscribeUsersStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SubscribeUsersStatus` |
| 签名 | `SubscribeUsersStatus func(callback aim_sdk_callback.Base, operationID string, userIDs string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/online.go:8` |
| 测试位置 | `test/long_conn_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDs` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SubscribeUsersStatus(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-typingstatusupdate"></a>

### 158. `TypingStatusUpdate`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.TypingStatusUpdate` |
| 签名 | `TypingStatusUpdate func(callback aim_sdk_callback.Base, operationID string, recvID string, msgTip string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:198` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `recvID` | `string` | 按 golden 签名传入 |
| `msgTip` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.TypingStatusUpdate(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-unsubscribeusersstatus"></a>

### 161. `UnsubscribeUsersStatus`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UnsubscribeUsersStatus` |
| 签名 | `UnsubscribeUsersStatus func(callback aim_sdk_callback.Base, operationID string, userIDs string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/online.go:13` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `userIDs` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UnsubscribeUsersStatus(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 消息构造（本地创建）

创建文本、图片、语音、视频、文件、位置、卡片、引用、转发、合并、@ 等消息体。

<a id="sdk-createadvancedquotemessage"></a>

### 12. `CreateAdvancedQuoteMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateAdvancedQuoteMessage` |
| 签名 | `CreateAdvancedQuoteMessage func(operationID string, text string, message, messageEntityList string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:91` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `text` | `string` | 按 golden 签名传入 |
| `message` | `string` | 按 golden 签名传入 |
| `messageEntityList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateAdvancedQuoteMessage("op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createadvancedtextmessage"></a>

### 13. `CreateAdvancedTextMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateAdvancedTextMessage` |
| 签名 | `CreateAdvancedTextMessage func(operationID string, text, messageEntityList string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:72` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `text` | `string` | 按 golden 签名传入 |
| `messageEntityList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateAdvancedTextMessage("op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createcardmessage"></a>

### 14. `CreateCardMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateCardMessage` |
| 签名 | `CreateCardMessage func(operationID string, cardInfo string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:94` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `cardInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateCardMessage("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createcustommessage"></a>

### 15. `CreateCustomMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateCustomMessage` |
| 签名 | `CreateCustomMessage func(operationID string, data, extension string, description string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:85` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `data` | `string` | 按 golden 签名传入 |
| `extension` | `string` | 按 golden 签名传入 |
| `description` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateCustomMessage("op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createfacemessage"></a>

### 16. `CreateFaceMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateFaceMessage` |
| 签名 | `CreateFaceMessage func(operationID string, index int, data string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:138` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `index` | `int` | 按 golden 签名传入 |
| `data` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateFaceMessage("op-1", 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createfilemessage"></a>

### 17. `CreateFileMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateFileMessage` |
| 签名 | `CreateFileMessage func(operationID string, filePath string, fileName string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:132` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `filePath` | `string` | 按 golden 签名传入 |
| `fileName` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateFileMessage("op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createfilemessagebyurl"></a>

### 18. `CreateFileMessageByURL`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateFileMessageByURL` |
| 签名 | `CreateFileMessageByURL func(operationID string, fileBaseInfo string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:129` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `fileBaseInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateFileMessageByURL("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createfilemessagefromfullpath"></a>

### 19. `CreateFileMessageFromFullPath`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateFileMessageFromFullPath` |
| 签名 | `CreateFileMessageFromFullPath func(operationID string, fileFullPath, fileName string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:107` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `fileFullPath` | `string` | 按 golden 签名传入 |
| `fileName` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateFileMessageFromFullPath("op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createforwardmessage"></a>

### 20. `CreateForwardMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateForwardMessage` |
| 签名 | `CreateForwardMessage func(operationID string, m string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:141` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `m` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateForwardMessage("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createimagemessage"></a>

### 22. `CreateImageMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateImageMessage` |
| 签名 | `CreateImageMessage func(operationID string, imagePath string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:110` |
| 测试位置 | `test/conversation_test.go`、`test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `imagePath` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateImageMessage("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createimagemessagebyurl"></a>

### 23. `CreateImageMessageByURL`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateImageMessageByURL` |
| 签名 | `CreateImageMessageByURL func(operationID string, sourcePath string, sourcePicture, bigPicture, snapshotPicture string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:113` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `sourcePath` | `string` | 按 golden 签名传入 |
| `sourcePicture` | `string` | 按 golden 签名传入 |
| `bigPicture` | `string` | 按 golden 签名传入 |
| `snapshotPicture` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateImageMessageByURL("op-1", "", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createimagemessagefromfullpath"></a>

### 24. `CreateImageMessageFromFullPath`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateImageMessageFromFullPath` |
| 签名 | `CreateImageMessageFromFullPath func(operationID string, imageFullPath string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:101` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `imageFullPath` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateImageMessageFromFullPath("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createlocationmessage"></a>

### 25. `CreateLocationMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateLocationMessage` |
| 签名 | `CreateLocationMessage func(operationID string, description string, longitude, latitude float64) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:82` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `description` | `string` | 按 golden 签名传入 |
| `longitude` | `float64` | 按 golden 签名传入 |
| `latitude` | `float64` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateLocationMessage("op-1", "", , )
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createmergermessage"></a>

### 26. `CreateMergerMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateMergerMessage` |
| 签名 | `CreateMergerMessage func(operationID string, messageList, title, summaryList string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:135` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `messageList` | `string` | 按 golden 签名传入 |
| `title` | `string` | 按 golden 签名传入 |
| `summaryList` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateMergerMessage("op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createquotemessage"></a>

### 29. `CreateQuoteMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateQuoteMessage` |
| 签名 | `CreateQuoteMessage func(operationID string, text string, message string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:88` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `text` | `string` | 按 golden 签名传入 |
| `message` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateQuoteMessage("op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createsoundmessage"></a>

### 30. `CreateSoundMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateSoundMessage` |
| 签名 | `CreateSoundMessage func(operationID string, soundPath string, duration int64) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:120` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `soundPath` | `string` | 按 golden 签名传入 |
| `duration` | `int64` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateSoundMessage("op-1", "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createsoundmessagebyurl"></a>

### 31. `CreateSoundMessageByURL`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateSoundMessageByURL` |
| 签名 | `CreateSoundMessageByURL func(operationID string, soundBaseInfo string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:117` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `soundBaseInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateSoundMessageByURL("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createsoundmessagefromfullpath"></a>

### 32. `CreateSoundMessageFromFullPath`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateSoundMessageFromFullPath` |
| 签名 | `CreateSoundMessageFromFullPath func(operationID string, soundPath string, duration int64) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:104` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `soundPath` | `string` | 按 golden 签名传入 |
| `duration` | `int64` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateSoundMessageFromFullPath("op-1", "", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createtextatmessage"></a>

### 33. `CreateTextAtMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateTextAtMessage` |
| 签名 | `CreateTextAtMessage func(operationID string, text, atUserList, atUsersInfo, message string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:75` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `text` | `string` | 按 golden 签名传入 |
| `atUserList` | `string` | 按 golden 签名传入 |
| `atUsersInfo` | `string` | 按 golden 签名传入 |
| `message` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateTextAtMessage("op-1", "", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createtextmessage"></a>

### 34. `CreateTextMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateTextMessage` |
| 签名 | `CreateTextMessage func(operationID string, text string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:78` |
| 测试位置 | `aim_sdk/p7b_compat_test.go`、`client/p7b_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `text` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateTextMessage("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createvideomessage"></a>

### 35. `CreateVideoMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateVideoMessage` |
| 签名 | `CreateVideoMessage func(operationID string, videoPath string, videoType string, duration int64, snapshotPath string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:126` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `videoPath` | `string` | 按 golden 签名传入 |
| `videoType` | `string` | 按 golden 签名传入 |
| `duration` | `int64` | 按 golden 签名传入 |
| `snapshotPath` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateVideoMessage("op-1", "", "", 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createvideomessagebyurl"></a>

### 36. `CreateVideoMessageByURL`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateVideoMessageByURL` |
| 签名 | `CreateVideoMessageByURL func(operationID string, videoBaseInfo string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:123` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `videoBaseInfo` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateVideoMessageByURL("op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-createvideomessagefromfullpath"></a>

### 37. `CreateVideoMessageFromFullPath`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.CreateVideoMessageFromFullPath` |
| 签名 | `CreateVideoMessageFromFullPath func(operationID string, videoFullPath string, videoType string, duration int64, snapshotFullPath string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 仅构造本地消息体，不发送、不触发网络或事件。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:98` |
| 测试位置 | `test/create_msg_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `videoFullPath` | `string` | 按 golden 签名传入 |
| `videoType` | `string` | 按 golden 签名传入 |
| `duration` | `int64` | 按 golden 签名传入 |
| `snapshotFullPath` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.CreateVideoMessageFromFullPath("op-1", "", "", 0, "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 消息发送、撤回与删除

发送消息、本地插入消息、撤回、删除、会话已读。

<a id="sdk-deleteallmsgfromlocal"></a>

### 38. `DeleteAllMsgFromLocal`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteAllMsgFromLocal` |
| 签名 | `DeleteAllMsgFromLocal func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:231` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteAllMsgFromLocal(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-deleteallmsgfromlocalandsvr"></a>

### 39. `DeleteAllMsgFromLocalAndSvr`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteAllMsgFromLocalAndSvr` |
| 签名 | `DeleteAllMsgFromLocalAndSvr func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:227` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteAllMsgFromLocalAndSvr(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-deletemessage"></a>

### 42. `DeleteMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteMessage` |
| 签名 | `DeleteMessage func(callback aim_sdk_callback.Base, operationID string, conversationID string, clientMsgID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:219` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `clientMsgID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteMessage(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-deletemessagefromlocalstorage"></a>

### 43. `DeleteMessageFromLocalStorage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.DeleteMessageFromLocalStorage` |
| 签名 | `DeleteMessageFromLocalStorage func(callback aim_sdk_callback.Base, operationID string, conversationID string, clientMsgID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:215` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `clientMsgID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.DeleteMessageFromLocalStorage(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-insertsinglemessagetolocalstorage"></a>

### 96. `InsertSingleMessageToLocalStorage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.InsertSingleMessageToLocalStorage` |
| 签名 | `InsertSingleMessageToLocalStorage func(callback aim_sdk_callback.Base, operationID string, message string, recvID string, sendID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:243` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `message` | `string` | 按 golden 签名传入 |
| `recvID` | `string` | 按 golden 签名传入 |
| `sendID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.InsertSingleMessageToLocalStorage(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-markmessagesasreadbymsgid"></a>

### 110. `MarkMessagesAsReadByMsgID`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.MarkMessagesAsReadByMsgID` |
| 签名 | `MarkMessagesAsReadByMsgID func(callback aim_sdk_callback.Base, operationID string, conversationID string, clientMsgIDs string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:211` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `clientMsgIDs` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.MarkMessagesAsReadByMsgID(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-revokemessage"></a>

### 125. `RevokeMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.RevokeMessage` |
| 签名 | `RevokeMessage func(callback aim_sdk_callback.Base, operationID string, conversationID, clientMsgID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: ImApi.revokeMessage(conversationID, clientMsgID)；iOS: im.revokeMessage(conversationID:clientMsgID:)；Web: IMAPI.revokeMessage(conversationID, clientMsgID) |
| 源码位置 | `aim_sdk/conversation_msg.go:194` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `clientMsgID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.RevokeMessage(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-sendmessage"></a>

### 132. `SendMessage`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SendMessage` |
| 签名 | `SendMessage func(callback aim_sdk_callback.SendMsgCallBack, operationID, message, recvID, groupID, offlinePushInfo string, isOnlineOnly bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: ImApi.sendMessage(...)；iOS: im.sendMessage(...)；Web: IMAPI.sendMessage(...) |
| 源码位置 | `aim_sdk/conversation_msg.go:147` |
| 测试位置 | `aim_sdk/p7br_delegate_test.go`、`aim_sdk/p7b_compat_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.SendMsgCallBack` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `message` | `string` | 按 golden 签名传入 |
| `recvID` | `string` | 按 golden 签名传入 |
| `groupID` | `string` | 按 golden 签名传入 |
| `offlinePushInfo` | `string` | 按 golden 签名传入 |
| `isOnlineOnly` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SendMessage(sendCb, "op-1", "", "", "", "", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-sendmessagenotoss"></a>

### 133. `SendMessageNotOss`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SendMessageNotOss` |
| 签名 | `SendMessageNotOss func(callback aim_sdk_callback.SendMsgCallBack, operationID string, message, recvID, groupID string, offlinePushInfo string, isOnlineOnly bool)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。 |
| 平台支持 | Android: ImApi.sendMessage(...)（是否走 OSS 由平台封装决定）；iOS: im.invoke("im.sendMessage", ...)；Web: IMAPI.sendMessage(...) |
| 源码位置 | `aim_sdk/conversation_msg.go:164` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.SendMsgCallBack` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `message` | `string` | 按 golden 签名传入 |
| `recvID` | `string` | 按 golden 签名传入 |
| `groupID` | `string` | 按 golden 签名传入 |
| `offlinePushInfo` | `string` | 按 golden 签名传入 |
| `isOnlineOnly` | `bool` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SendMessageNotOss(sendCb, "op-1", "", "", "", "", false)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 消息历史与搜索

历史消息、消息检索、会话搜索、消息生命周期、消息本地扩展。

<a id="sdk-findmessagelist"></a>

### 46. `FindMessageList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.FindMessageList` |
| 签名 | `FindMessageList func(callback aim_sdk_callback.Base, operationID string, findMessageOptions string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 只读本地/服务端历史与搜索，不改变连接状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:168` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `findMessageOptions` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.FindMessageList(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getadvancedhistorymessagelist"></a>

### 48. `GetAdvancedHistoryMessageList`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetAdvancedHistoryMessageList` |
| 签名 | `GetAdvancedHistoryMessageList func(callback aim_sdk_callback.Base, operationID string, getMessageOptions string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 只读本地/服务端历史与搜索，不改变连接状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:172` |
| 测试位置 | `aim_sdk/p7br_delegate_test.go`、`test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `getMessageOptions` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetAdvancedHistoryMessageList(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getadvancedhistorymessagelistreverse"></a>

### 49. `GetAdvancedHistoryMessageListReverse`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetAdvancedHistoryMessageListReverse` |
| 签名 | `GetAdvancedHistoryMessageListReverse func(callback aim_sdk_callback.Base, operationID string, getMessageOptions string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 只读本地/服务端历史与搜索，不改变连接状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:190` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `getMessageOptions` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetAdvancedHistoryMessageListReverse(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getmessagelifecycle"></a>

### 73. `GetMessageLifecycle`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetMessageLifecycle` |
| 签名 | `GetMessageLifecycle func(callback aim_sdk_callback.Base, operationID string, conversationID string, messageID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 只读本地/服务端历史与搜索，不改变连接状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/ephemeral.go:74` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `messageID` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetMessageLifecycle(cb, "op-1", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-searchlocalmessages"></a>

### 130. `SearchLocalMessages`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SearchLocalMessages` |
| 签名 | `SearchLocalMessages func(callback aim_sdk_callback.Base, operationID string, searchParam string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 只读本地/服务端历史与搜索，不改变连接状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:251` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `searchParam` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SearchLocalMessages(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setmessagelocalex"></a>

### 150. `SetMessageLocalEx`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetMessageLocalEx` |
| 签名 | `SetMessageLocalEx func(callback aim_sdk_callback.Base, operationID string, conversationID, clientMsgID, localEx string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 只读本地/服务端历史与搜索，不改变连接状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:254` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `conversationID` | `string` | 按 golden 签名传入 |
| `clientMsgID` | `string` | 按 golden 签名传入 |
| `localEx` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetMessageLocalEx(cb, "op-1", "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 文件与日志上传

文件上传与调试日志上报。

<a id="sdk-logs"></a>

### 107. `Logs`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.Logs` |
| 签名 | `Logs func(callback aim_sdk_callback.Base, operationID string, logLevel int, file string, line int, msgs string, err string, keyAndValue string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 上传进度通过 `UploadFileCallback` 回报；日志上传不改变 IM 状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/third.go:35` |
| 测试位置 | `pkg/db/legacy_table_migration_test.go`、`test/third_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `logLevel` | `int` | 按 golden 签名传入 |
| `file` | `string` | 按 golden 签名传入 |
| `line` | `int` | 按 golden 签名传入 |
| `msgs` | `string` | 按 golden 签名传入 |
| `err` | `string` | 按 golden 签名传入 |
| `keyAndValue` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.Logs(cb, "op-1", 0, "", 0, "", "", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-uploadfile"></a>

### 164. `UploadFile`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UploadFile` |
| 签名 | `UploadFile func(callback aim_sdk_callback.Base, operationID string, req string, progress aim_sdk_callback.UploadFileCallback)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 上传进度通过 `UploadFileCallback` 回报；日志上传不改变 IM 状态。 |
| 平台支持 | Android: ImApi.uploadFile(...)；iOS: NOT_VERIFIED（平台层未核对）；Web: NOT_VERIFIED（平台层未核对） |
| 源码位置 | `aim_sdk/third.go:43` |
| 测试位置 | `internal/third/file/file_seek_test.go`、`internal/third/file/file_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |
| `progress` | `aim_sdk_callback.UploadFileCallback` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UploadFile(cb, "op-1", "", cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-uploadlogs"></a>

### 165. `UploadLogs`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.UploadLogs` |
| 签名 | `UploadLogs func(callback aim_sdk_callback.Base, operationID string, line int, ex string, progress aim_sdk_callback.UploadLogProgress)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 上传进度通过 `UploadFileCallback` 回报；日志上传不改变 IM 状态。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/third.go:31` |
| 测试位置 | `test/third_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `line` | `int` | 按 golden 签名传入 |
| `ex` | `string` | 按 golden 签名传入 |
| `progress` | `aim_sdk_callback.UploadLogProgress` | 回调接口实现 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.UploadLogs(cb, "op-1", 0, "", cb)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 隐私与陌生人消息

陌生人消息策略、请求列表与处理。

<a id="sdk-getstrangermsgpolicy"></a>

### 84. `GetStrangerMsgPolicy`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetStrangerMsgPolicy` |
| 签名 | `GetStrangerMsgPolicy func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 陌生人消息策略/请求为请求-响应调用，不产生主动事件（以服务端推送为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/privacy.go:21` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetStrangerMsgPolicy(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-getstrangermsgrequests"></a>

### 85. `GetStrangerMsgRequests`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetStrangerMsgRequests` |
| 签名 | `GetStrangerMsgRequests func(callback aim_sdk_callback.Base, operationID string, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 陌生人消息策略/请求为请求-响应调用，不产生主动事件（以服务端推送为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/privacy.go:33` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetStrangerMsgRequests(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-respondstrangermsgrequest"></a>

### 124. `RespondStrangerMsgRequest`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.RespondStrangerMsgRequest` |
| 签名 | `RespondStrangerMsgRequest func(callback aim_sdk_callback.Base, operationID string, req string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 陌生人消息策略/请求为请求-响应调用，不产生主动事件（以服务端推送为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/privacy.go:39` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `req` | `string` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.RespondStrangerMsgRequest(cb, "op-1", "")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-setstrangermsgpolicy"></a>

### 153. `SetStrangerMsgPolicy`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.SetStrangerMsgPolicy` |
| 签名 | `SetStrangerMsgPolicy func(callback aim_sdk_callback.Base, operationID string, policy int32)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 陌生人消息策略/请求为请求-响应调用，不产生主动事件（以服务端推送为准）。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/privacy.go:27` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |
| `policy` | `int32` | 按 golden 签名传入 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.SetStrangerMsgPolicy(cb, "op-1", 0)
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

## 其他公开能力

未归入以上分类的公开方法。

<a id="sdk-getatalltag"></a>

### 52. `GetAtAllTag`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetAtAllTag` |
| 签名 | `GetAtAllTag func(operationID string) string` |
| 返回类型 | `string` |
| 异步形式 | 同步返回 |
| 错误处理 | 无 callback/error（字符串消息体或同步查询） |
| 事件影响 | 按方法语义影响对应模块；事件监听器注册见 `Set*Listener` 方法。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:68` |
| 测试位置 | `aim_sdk/testdata/p7b_public_api.golden.txt`（签名快照） |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
result := sdk.GetAtAllTag("op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

<a id="sdk-gettotalunreadmsgcount"></a>

### 87. `GetTotalUnreadMsgCount`

| 字段 | 内容 |
| --- | --- |
| 所属接口/类 | Go SDK Core 包级公开函数 `aim_sdk.GetTotalUnreadMsgCount` |
| 签名 | `GetTotalUnreadMsgCount func(callback aim_sdk_callback.Base, operationID string)` |
| 返回类型 | `无返回值` |
| 异步形式 | Callback：`aim_sdk_callback.Base`（`OnError(errCode, errMsg)` / `OnSuccess(data string)`） |
| 错误处理 | 回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码 |
| 事件影响 | 按方法语义影响对应模块；事件监听器注册见 `Set*Listener` 方法。 |
| 平台支持 | Android: NOT_VERIFIED（未在平台封装中核对）；iOS: NOT_VERIFIED（未在平台封装中核对）；Web: NOT_VERIFIED（未在平台封装中核对） |
| 源码位置 | `aim_sdk/conversation_msg.go:65` |
| 测试位置 | `test/conversation_test.go` |

**参数**

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `callback` | `aim_sdk_callback.Base` | 回调接口实现 |
| `operationID` | `string` | 操作 ID，用于关联回调 |

**最小调用示例（ILLUSTRATIVE）**

```go
// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）
sdk.GetTotalUnreadMsgCount(cb, "op-1")
```

**使用条件与说明**：需在 `InitSDK` 成功后调用；异步方法必须提供实现 `aim_sdk_callback.Base` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。

---

