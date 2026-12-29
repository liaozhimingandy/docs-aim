---
title: "群组 API"
description: "群组模块全部真实 REST 路由、请求/响应与调用示例（自动生成）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
generated: true
generator: scripts/generate-api-reference.mjs
---

# 群组 API

> 本页由 `scripts/generate-api-reference.mjs` 从 aim-server `internal/api/router.go` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 `generated: true`。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；模块路由数：**32**。

群创建/解散/加入/退出、成员管理、禁言、转让群主与增量同步。

## 接口清单

| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |
| --- | --- | --- | --- | --- |
| POST | `/group/create_group` | 创建群组 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-create-group) |
| POST | `/group/set_group_info` | set_group_info（SetGroupInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-set-group-info) |
| POST | `/group/set_group_info_ex` | set_group_info_ex（SetGroupInfoEx） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-set-group-info-ex) |
| POST | `/group/join_group` | 加入群组 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-join-group) |
| POST | `/group/quit_group` | 退出群组 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-quit-group) |
| POST | `/group/group_application_response` | group_application_response（GroupApplicationResponse） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-group-application-response) |
| POST | `/group/transfer_group` | transfer_group（TransferGroupOwner） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-transfer-group) |
| POST | `/group/get_recv_group_applicationList` | get_recv_group_applicationList（GetGroupApplicationList） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-recv-group-applicationlist) |
| POST | `/group/get_user_req_group_applicationList` | get_user_req_group_applicationList（GetUserReqApplicationList） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-user-req-group-applicationlist) |
| POST | `/group/get_group_users_req_application_list` | get_group_users_req_application_list（GetGroupUsersReqApplicationList） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-group-users-req-application-list) |
| POST | `/group/get_specified_user_group_request_info` | get_specified_user_group_request_info（GetSpecifiedUserGroupRequestInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-specified-user-group-request-info) |
| POST | `/group/get_groups_info` | 获取群资料 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-groups-info) |
| POST | `/group/kick_group` | 移出群成员 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-kick-group) |
| POST | `/group/get_group_members_info` | get_group_members_info（GetGroupMembersInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-group-members-info) |
| POST | `/group/get_group_member_list` | 获取群成员列表 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-group-member-list) |
| POST | `/group/invite_user_to_group` | 邀请用户入群 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-invite-user-to-group) |
| POST | `/group/get_joined_group_list` | 获取已加入群列表 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-joined-group-list) |
| POST | `/group/dismiss_group` | 解散群组 | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-dismiss-group) |
| POST | `/group/mute_group_member` | mute_group_member（MuteGroupMember） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-mute-group-member) |
| POST | `/group/cancel_mute_group_member` | cancel_mute_group_member（CancelMuteGroupMember） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-cancel-mute-group-member) |
| POST | `/group/mute_group` | mute_group（MuteGroup） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-mute-group) |
| POST | `/group/cancel_mute_group` | cancel_mute_group（CancelMuteGroup） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-cancel-mute-group) |
| POST | `/group/set_group_member_info` | set_group_member_info（SetGroupMemberInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-set-group-member-info) |
| POST | `/group/get_group_abstract_info` | get_group_abstract_info（GetGroupAbstractInfo） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-group-abstract-info) |
| POST | `/group/get_groups` | get_groups（GetGroups） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-groups) |
| POST | `/group/get_group_member_user_id` | get_group_member_user_id（GetGroupMemberUserIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-group-member-user-id) |
| POST | `/group/get_incremental_join_groups` | get_incremental_join_groups（GetIncrementalJoinGroup） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-incremental-join-groups) |
| POST | `/group/get_incremental_group_members` | get_incremental_group_members（GetIncrementalGroupMember） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-incremental-group-members) |
| POST | `/group/get_incremental_group_members_batch` | get_incremental_group_members_batch（BatchGetIncrementalGroupMember） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-incremental-group-members-batch) |
| POST | `/group/get_full_group_member_user_ids` | get_full_group_member_user_ids（GetFullGroupMemberUserIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-full-group-member-user-ids) |
| POST | `/group/get_full_join_group_ids` | get_full_join_group_ids（GetFullJoinGroupIDs） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-full-join-group-ids) |
| POST | `/group/get_group_application_unhandled_count` | get_group_application_unhandled_count（GetGroupApplicationUnhandledCount） | 旧 token 请求头：`token: <aimToken>` | [详情](#route-post-group-get-group-application-unhandled-count) |

> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)

## 接口详情

<a id="route-post-group-create-group"></a>

### POST `/group/create_group` — 创建群组

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 创建群组 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/create_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | `im.createGroup` |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.CreateGroup`，完成「创建群组」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `CreateGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `memberUserIDs` | string[] | 未标注 | json:memberUserIDs；Go: `[]string` |
| `groupInfo` | object | 未标注 | json:groupInfo；Go: `*sdkws.GroupInfo` |
| `adminUserIDs` | string[] | 未标注 | json:adminUserIDs；Go: `[]string` |
| `ownerUserID` | string | 未标注 | json:ownerUserID；Go: `string` |
| `sendMessage` | boolean | 未标注 | json:sendMessage；Go: `*bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/create_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "memberUserIDs": [],
  "groupInfo": {
    "groupID": "",
    "groupName": "",
    "notification": "",
    "introduction": "",
    "faceURL": "",
    "ownerUserID": "",
    "createTime": 0,
    "memberCount": 0,
    "ex": "",
    "status": 0,
    "creatorUserID": "",
    "groupType": 0,
    "needVerification": 0,
    "lookMemberInfo": 0,
    "applyMemberFriend": 0,
    "notificationUpdateTime": 0,
    "notificationUserID": ""
  },
  "adminUserIDs": [],
  "ownerUserID": "",
  "sendMessage": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `CreateGroupResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupInfo` | object | 未标注 | json:groupInfo；Go: `*sdkws.GroupInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "groupInfo": {
      "groupID": "",
      "groupName": "",
      "notification": "",
      "introduction": "",
      "faceURL": "",
      "ownerUserID": "",
      "createTime": 0,
      "memberCount": 0,
      "ex": "",
      "status": 0,
      "creatorUserID": "",
      "groupType": 0,
      "needVerification": 0,
      "lookMemberInfo": 0,
      "applyMemberFriend": 0,
      "notificationUpdateTime": 0,
      "notificationUserID": ""
    }
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/create_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "memberUserIDs": [],
  "groupInfo": {
    "groupID": "",
    "groupName": "",
    "notification": "",
    "introduction": "",
    "faceURL": "",
    "ownerUserID": "",
    "createTime": 0,
    "memberCount": 0,
    "ex": "",
    "status": 0,
    "creatorUserID": "",
    "groupType": 0,
    "needVerification": 0,
    "lookMemberInfo": 0,
    "applyMemberFriend": 0,
    "notificationUpdateTime": 0,
    "notificationUserID": ""
  },
  "adminUserIDs": [],
  "ownerUserID": "",
  "sendMessage": false
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:188`
- gRPC：`third_party/aim-protocol/group`（`group.CreateGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-set-group-info"></a>

### POST `/group/set_group_info` — set_group_info（SetGroupInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_group_info（SetGroupInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/set_group_info` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.SetGroupInfo`，完成「set_group_info（SetGroupInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SetGroupInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupInfoForSet` | object | 未标注 | json:groupInfoForSet；Go: `*sdkws.GroupInfoForSet` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/set_group_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupInfoForSet": {
    "groupID": "",
    "groupName": "",
    "notification": "",
    "introduction": "",
    "faceURL": "",
    "ex": {
      "value": ""
    },
    "needVerification": {
      "value": 0
    },
    "lookMemberInfo": {
      "value": 0
    },
    "applyMemberFriend": {
      "value": 0
    }
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SetGroupInfoResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/set_group_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupInfoForSet": {
    "groupID": "",
    "groupName": "",
    "notification": "",
    "introduction": "",
    "faceURL": "",
    "ex": {
      "value": ""
    },
    "needVerification": {
      "value": 0
    },
    "lookMemberInfo": {
      "value": 0
    },
    "applyMemberFriend": {
      "value": 0
    }
  }
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:189`
- gRPC：`third_party/aim-protocol/group`（`group.SetGroupInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-set-group-info-ex"></a>

### POST `/group/set_group_info_ex` — set_group_info_ex（SetGroupInfoEx）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_group_info_ex（SetGroupInfoEx） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/set_group_info_ex` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.SetGroupInfoEx`，完成「set_group_info_ex（SetGroupInfoEx）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SetGroupInfoExReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `groupName` | object | 未标注 | json:groupName；Go: `*wrapperspb.StringValue` |
| `notification` | object | 未标注 | json:notification；Go: `*wrapperspb.StringValue` |
| `introduction` | object | 未标注 | json:introduction；Go: `*wrapperspb.StringValue` |
| `faceURL` | object | 未标注 | json:faceURL；Go: `*wrapperspb.StringValue` |
| `ex` | object | 未标注 | json:ex；Go: `*wrapperspb.StringValue` |
| `needVerification` | object | 未标注 | json:needVerification；Go: `*wrapperspb.Int32Value` |
| `lookMemberInfo` | object | 未标注 | json:lookMemberInfo；Go: `*wrapperspb.Int32Value` |
| `applyMemberFriend` | object | 未标注 | json:applyMemberFriend；Go: `*wrapperspb.Int32Value` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/set_group_info_ex' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "groupName": {
    "value": ""
  },
  "notification": {
    "value": ""
  },
  "introduction": {
    "value": ""
  },
  "faceURL": {
    "value": ""
  },
  "ex": {
    "value": ""
  },
  "needVerification": {
    "value": 0
  },
  "lookMemberInfo": {
    "value": 0
  },
  "applyMemberFriend": {
    "value": 0
  }
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SetGroupInfoExResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/set_group_info_ex' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "groupName": {
    "value": ""
  },
  "notification": {
    "value": ""
  },
  "introduction": {
    "value": ""
  },
  "faceURL": {
    "value": ""
  },
  "ex": {
    "value": ""
  },
  "needVerification": {
    "value": 0
  },
  "lookMemberInfo": {
    "value": 0
  },
  "applyMemberFriend": {
    "value": 0
  }
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:190`
- gRPC：`third_party/aim-protocol/group`（`group.SetGroupInfoEx`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-join-group"></a>

### POST `/group/join_group` — 加入群组

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 加入群组 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/join_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.JoinGroup`，完成「加入群组」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `JoinGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `reqMessage` | string | 未标注 | json:reqMessage；Go: `string` |
| `joinSource` | number | 未标注 | json:joinSource；Go: `int32` |
| `inviterUserID` | string | 未标注 | json:inviterUserID；Go: `string` |
| `ex` | string | 未标注 | json:ex；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/join_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "reqMessage": "",
  "joinSource": 0,
  "inviterUserID": "",
  "ex": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `JoinGroupResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/join_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "reqMessage": "",
  "joinSource": 0,
  "inviterUserID": "",
  "ex": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:191`
- gRPC：`third_party/aim-protocol/group`（`group.JoinGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-quit-group"></a>

### POST `/group/quit_group` — 退出群组

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 退出群组 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/quit_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.QuitGroup`，完成「退出群组」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `QuitGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/quit_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `QuitGroupResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/quit_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:192`
- gRPC：`third_party/aim-protocol/group`（`group.QuitGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-group-application-response"></a>

### POST `/group/group_application_response` — group_application_response（GroupApplicationResponse）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | group_application_response（GroupApplicationResponse） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/group_application_response` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GroupApplicationResponse`，完成「group_application_response（GroupApplicationResponse）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GroupApplicationResponseReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |
| `handledMsg` | string | 未标注 | json:handledMsg；Go: `string` |
| `handleResult` | number | 未标注 | json:handleResult；Go: `int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/group_application_response' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "fromUserID": "",
  "handledMsg": "",
  "handleResult": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GroupApplicationResponseResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/group_application_response' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "fromUserID": "",
  "handledMsg": "",
  "handleResult": 0
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:193`
- gRPC：`third_party/aim-protocol/group`（`group.GroupApplicationResponse`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-transfer-group"></a>

### POST `/group/transfer_group` — transfer_group（TransferGroupOwner）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | transfer_group（TransferGroupOwner） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/transfer_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.TransferGroupOwner`，完成「transfer_group（TransferGroupOwner）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `TransferGroupOwnerReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `oldOwnerUserID` | string | 未标注 | json:oldOwnerUserID；Go: `string` |
| `newOwnerUserID` | string | 未标注 | json:newOwnerUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/transfer_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "oldOwnerUserID": "",
  "newOwnerUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `TransferGroupOwnerResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/transfer_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "oldOwnerUserID": "",
  "newOwnerUserID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:194`
- gRPC：`third_party/aim-protocol/group`（`group.TransferGroupOwner`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-recv-group-applicationlist"></a>

### POST `/group/get_recv_group_applicationList` — get_recv_group_applicationList（GetGroupApplicationList）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_recv_group_applicationList（GetGroupApplicationList） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_recv_group_applicationList` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupApplicationList`，完成「get_recv_group_applicationList（GetGroupApplicationList）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupApplicationListReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |
| `groupIDs` | string[] | 未标注 | json:groupIDs；Go: `[]string` |
| `handleResults` | number[] | 未标注 | json:handleResults；Go: `[]int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_recv_group_applicationList' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "fromUserID": "",
  "groupIDs": [],
  "handleResults": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupApplicationListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `uint32` |
| `groupRequests` | object[] | 未标注 | json:groupRequests；Go: `[]*sdkws.GroupRequest` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "groupRequests": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_recv_group_applicationList' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "fromUserID": "",
  "groupIDs": [],
  "handleResults": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:195`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupApplicationList`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-user-req-group-applicationlist"></a>

### POST `/group/get_user_req_group_applicationList` — get_user_req_group_applicationList（GetUserReqApplicationList）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_user_req_group_applicationList（GetUserReqApplicationList） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_user_req_group_applicationList` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetUserReqApplicationList`，完成「get_user_req_group_applicationList（GetUserReqApplicationList）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetUserReqApplicationListReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `groupIDs` | string[] | 未标注 | json:groupIDs；Go: `[]string` |
| `handleResults` | number[] | 未标注 | json:handleResults；Go: `[]int32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_user_req_group_applicationList' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "userID": "",
  "groupIDs": [],
  "handleResults": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetUserReqApplicationListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `uint32` |
| `groupRequests` | object[] | 未标注 | json:groupRequests；Go: `[]*sdkws.GroupRequest` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "groupRequests": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_user_req_group_applicationList' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "userID": "",
  "groupIDs": [],
  "handleResults": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:196`
- gRPC：`third_party/aim-protocol/group`（`group.GetUserReqApplicationList`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-group-users-req-application-list"></a>

### POST `/group/get_group_users_req_application_list` — get_group_users_req_application_list（GetGroupUsersReqApplicationList）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_group_users_req_application_list（GetGroupUsersReqApplicationList） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_group_users_req_application_list` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupUsersReqApplicationList`，完成「get_group_users_req_application_list（GetGroupUsersReqApplicationList）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getGroupUsersReqApplicationListReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_users_req_application_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getGroupUsersReqApplicationListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `int64` |
| `groupRequests` | object[] | 未标注 | json:groupRequests；Go: `[]*sdkws.GroupRequest` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "groupRequests": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_users_req_application_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userIDs": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:197`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupUsersReqApplicationList`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-specified-user-group-request-info"></a>

### POST `/group/get_specified_user_group_request_info` — get_specified_user_group_request_info（GetSpecifiedUserGroupRequestInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_specified_user_group_request_info（GetSpecifiedUserGroupRequestInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_specified_user_group_request_info` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetSpecifiedUserGroupRequestInfo`，完成「get_specified_user_group_request_info（GetSpecifiedUserGroupRequestInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetSpecifiedUserGroupRequestInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_specified_user_group_request_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetSpecifiedUserGroupRequestInfoResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `uint32` |
| `groupRequests` | object[] | 未标注 | json:groupRequests；Go: `[]*sdkws.GroupRequest` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "groupRequests": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_specified_user_group_request_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:198`
- gRPC：`third_party/aim-protocol/group`（`group.GetSpecifiedUserGroupRequestInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-groups-info"></a>

### POST `/group/get_groups_info` — 获取群资料

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取群资料 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_groups_info` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupsInfo`，完成「获取群资料」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupsInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupIDs` | string[] | 未标注 | json:groupIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_groups_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupsInfoResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupInfos` | object[] | 未标注 | json:groupInfos；Go: `[]*sdkws.GroupInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "groupInfos": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_groups_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupIDs": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:199`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupsInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-kick-group"></a>

### POST `/group/kick_group` — 移出群成员

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 移出群成员 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/kick_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.KickGroupMember`，完成「移出群成员」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `KickGroupMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `kickedUserIDs` | string[] | 未标注 | json:kickedUserIDs；Go: `[]string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `sendMessage` | boolean | 未标注 | json:sendMessage；Go: `*bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/kick_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "kickedUserIDs": [],
  "reason": "",
  "sendMessage": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `KickGroupMemberResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/kick_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "kickedUserIDs": [],
  "reason": "",
  "sendMessage": false
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:200`
- gRPC：`third_party/aim-protocol/group`（`group.KickGroupMember`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-group-members-info"></a>

### POST `/group/get_group_members_info` — get_group_members_info（GetGroupMembersInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_group_members_info（GetGroupMembersInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_group_members_info` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupMembersInfo`，完成「get_group_members_info（GetGroupMembersInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupMembersInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_members_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupMembersInfoResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `members` | object[] | 未标注 | json:members；Go: `[]*sdkws.GroupMemberFullInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "members": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_members_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userIDs": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:201`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupMembersInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-group-member-list"></a>

### POST `/group/get_group_member_list` — 获取群成员列表

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取群成员列表 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_group_member_list` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupMemberList`，完成「获取群成员列表」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupMemberListReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `filter` | number | 未标注 | json:filter；Go: `int32` |
| `keyword` | string | 未标注 | json:keyword；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_member_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "groupID": "",
  "filter": 0,
  "keyword": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupMemberListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `uint32` |
| `members` | object[] | 未标注 | json:members；Go: `[]*sdkws.GroupMemberFullInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "members": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_member_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "groupID": "",
  "filter": 0,
  "keyword": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:202`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupMemberList`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-invite-user-to-group"></a>

### POST `/group/invite_user_to_group` — 邀请用户入群

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 邀请用户入群 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/invite_user_to_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.InviteUserToGroup`，完成「邀请用户入群」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `InviteUserToGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `reason` | string | 未标注 | json:reason；Go: `string` |
| `invitedUserIDs` | string[] | 未标注 | json:invitedUserIDs；Go: `[]string` |
| `sendMessage` | boolean | 未标注 | json:sendMessage；Go: `*bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/invite_user_to_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "reason": "",
  "invitedUserIDs": [],
  "sendMessage": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `InviteUserToGroupResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/invite_user_to_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "reason": "",
  "invitedUserIDs": [],
  "sendMessage": false
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:203`
- gRPC：`third_party/aim-protocol/group`（`group.InviteUserToGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-joined-group-list"></a>

### POST `/group/get_joined_group_list` — 获取已加入群列表

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 获取已加入群列表 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_joined_group_list` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetJoinedGroupList`，完成「获取已加入群列表」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetJoinedGroupListReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `fromUserID` | string | 未标注 | json:fromUserID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_joined_group_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "fromUserID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetJoinedGroupListResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `uint32` |
| `groups` | object[] | 未标注 | json:groups；Go: `[]*sdkws.GroupInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "groups": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_joined_group_list' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "fromUserID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:204`
- gRPC：`third_party/aim-protocol/group`（`group.GetJoinedGroupList`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-dismiss-group"></a>

### POST `/group/dismiss_group` — 解散群组

| 字段 | 内容 |
| --- | --- |
| 接口名称 | 解散群组 |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/dismiss_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.DismissGroup`，完成「解散群组」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `DismissGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `deleteMember` | boolean | 未标注 | json:deleteMember；Go: `bool` |
| `sendMessage` | boolean | 未标注 | json:sendMessage；Go: `*bool` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/dismiss_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "deleteMember": false,
  "sendMessage": false
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `DismissGroupResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/dismiss_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "deleteMember": false,
  "sendMessage": false
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:205`
- gRPC：`third_party/aim-protocol/group`（`group.DismissGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-mute-group-member"></a>

### POST `/group/mute_group_member` — mute_group_member（MuteGroupMember）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | mute_group_member（MuteGroupMember） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/mute_group_member` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.MuteGroupMember`，完成「mute_group_member（MuteGroupMember）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `MuteGroupMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `mutedSeconds` | number | 未标注 | json:mutedSeconds；Go: `uint32` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/mute_group_member' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": "",
  "mutedSeconds": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `MuteGroupMemberResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/mute_group_member' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": "",
  "mutedSeconds": 0
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:206`
- gRPC：`third_party/aim-protocol/group`（`group.MuteGroupMember`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-cancel-mute-group-member"></a>

### POST `/group/cancel_mute_group_member` — cancel_mute_group_member（CancelMuteGroupMember）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | cancel_mute_group_member（CancelMuteGroupMember） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/cancel_mute_group_member` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.CancelMuteGroupMember`，完成「cancel_mute_group_member（CancelMuteGroupMember）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `CancelMuteGroupMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/cancel_mute_group_member' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `CancelMuteGroupMemberResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/cancel_mute_group_member' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "userID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:207`
- gRPC：`third_party/aim-protocol/group`（`group.CancelMuteGroupMember`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-mute-group"></a>

### POST `/group/mute_group` — mute_group（MuteGroup）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | mute_group（MuteGroup） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/mute_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.MuteGroup`，完成「mute_group（MuteGroup）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `MuteGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/mute_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `MuteGroupResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/mute_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:208`
- gRPC：`third_party/aim-protocol/group`（`group.MuteGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-cancel-mute-group"></a>

### POST `/group/cancel_mute_group` — cancel_mute_group（CancelMuteGroup）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | cancel_mute_group（CancelMuteGroup） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/cancel_mute_group` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.CancelMuteGroup`，完成「cancel_mute_group（CancelMuteGroup）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `CancelMuteGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/cancel_mute_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `CancelMuteGroupResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/cancel_mute_group' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:209`
- gRPC：`third_party/aim-protocol/group`（`group.CancelMuteGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-set-group-member-info"></a>

### POST `/group/set_group_member_info` — set_group_member_info（SetGroupMemberInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | set_group_member_info（SetGroupMemberInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/set_group_member_info` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.SetGroupMemberInfo`，完成「set_group_member_info（SetGroupMemberInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `SetGroupMemberInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `members` | object[] | 未标注 | json:members；Go: `[]*SetGroupMemberInfo` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/set_group_member_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "members": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `SetGroupMemberInfoResp`。

无请求体字段（或请求体为空）。
**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {}
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/set_group_member_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "members": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:210`
- gRPC：`third_party/aim-protocol/group`（`group.SetGroupMemberInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-group-abstract-info"></a>

### POST `/group/get_group_abstract_info` — get_group_abstract_info（GetGroupAbstractInfo）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_group_abstract_info（GetGroupAbstractInfo） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_group_abstract_info` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupAbstractInfo`，完成「get_group_abstract_info（GetGroupAbstractInfo）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupAbstractInfoReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupIDs` | string[] | 未标注 | json:groupIDs；Go: `[]string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_abstract_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupIDs": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupAbstractInfoResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupAbstractInfos` | object[] | 未标注 | json:groupAbstractInfos；Go: `[]*GroupAbstractInfo` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "groupAbstractInfos": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_abstract_info' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupIDs": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:211`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupAbstractInfo`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-groups"></a>

### POST `/group/get_groups` — get_groups（GetGroups）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_groups（GetGroups） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_groups` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroups`，完成「get_groups（GetGroups）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `pagination` | object | 未标注 | json:pagination；Go: `*sdkws.RequestPagination` |
| `groupName` | string | 未标注 | json:groupName；Go: `string` |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_groups' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "groupName": "",
  "groupID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `total` | number | 未标注 | json:total；Go: `uint32` |
| `groups` | object[] | 未标注 | json:groups；Go: `[]*CMSGroup` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "total": 0,
    "groups": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_groups' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "pagination": {
    "pageNumber": 0,
    "showNumber": 0
  },
  "groupName": "",
  "groupID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:212`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroups`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-group-member-user-id"></a>

### POST `/group/get_group_member_user_id` — get_group_member_user_id（GetGroupMemberUserIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_group_member_user_id（GetGroupMemberUserIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_group_member_user_id` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupMemberUserIDs`，完成「get_group_member_user_id（GetGroupMemberUserIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupMemberUserIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_member_user_id' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupMemberUserIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "userIDs": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_member_user_id' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:213`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupMemberUserIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-incremental-join-groups"></a>

### POST `/group/get_incremental_join_groups` — get_incremental_join_groups（GetIncrementalJoinGroup）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incremental_join_groups（GetIncrementalJoinGroup） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_incremental_join_groups` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetIncrementalJoinGroup`，完成「get_incremental_join_groups（GetIncrementalJoinGroup）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getIncrementalJoinGroupReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `version` | number | 未标注 | json:version；Go: `uint64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_incremental_join_groups' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "versionID": "",
  "version": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getIncrementalJoinGroupResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `full` | boolean | 未标注 | json:full；Go: `bool` |
| `delete` | string[] | 未标注 | json:delete；Go: `[]string` |
| `insert` | object[] | 未标注 | json:insert；Go: `[]*sdkws.GroupInfo` |
| `update` | object[] | 未标注 | json:update；Go: `[]*sdkws.GroupInfo` |
| `sortVersion` | number | 未标注 | json:sortVersion；Go: `uint64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "version": 0,
    "versionID": "",
    "full": false,
    "delete": [],
    "insert": [],
    "update": [],
    "sortVersion": 0
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_incremental_join_groups' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "versionID": "",
  "version": 0
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:214`
- gRPC：`third_party/aim-protocol/group`（`group.GetIncrementalJoinGroup`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-incremental-group-members"></a>

### POST `/group/get_incremental_group_members` — get_incremental_group_members（GetIncrementalGroupMember）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incremental_group_members（GetIncrementalGroupMember） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_incremental_group_members` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetIncrementalGroupMember`，完成「get_incremental_group_members（GetIncrementalGroupMember）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `getIncrementalGroupMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `version` | number | 未标注 | json:version；Go: `uint64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_incremental_group_members' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "versionID": "",
  "version": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `getIncrementalGroupMemberResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `full` | boolean | 未标注 | json:full；Go: `bool` |
| `delete` | string[] | 未标注 | json:delete；Go: `[]string` |
| `insert` | object[] | 未标注 | json:insert；Go: `[]*sdkws.GroupMemberFullInfo` |
| `update` | object[] | 未标注 | json:update；Go: `[]*sdkws.GroupMemberFullInfo` |
| `group` | object | 未标注 | json:group；Go: `*sdkws.GroupInfo` |
| `sortVersion` | number | 未标注 | json:sortVersion；Go: `uint64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "version": 0,
    "versionID": "",
    "full": false,
    "delete": [],
    "insert": [],
    "update": [],
    "group": {
      "groupID": "",
      "groupName": "",
      "notification": "",
      "introduction": "",
      "faceURL": "",
      "ownerUserID": "",
      "createTime": 0,
      "memberCount": 0,
      "ex": "",
      "status": 0,
      "creatorUserID": "",
      "groupType": 0,
      "needVerification": 0,
      "lookMemberInfo": 0,
      "applyMemberFriend": 0,
      "notificationUpdateTime": 0,
      "notificationUserID": ""
    },
    "sortVersion": 0
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_incremental_group_members' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "groupID": "",
  "versionID": "",
  "version": 0
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:215`
- gRPC：`third_party/aim-protocol/group`（`group.GetIncrementalGroupMember`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-incremental-group-members-batch"></a>

### POST `/group/get_incremental_group_members_batch` — get_incremental_group_members_batch（BatchGetIncrementalGroupMember）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_incremental_group_members_batch（BatchGetIncrementalGroupMember） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_incremental_group_members_batch` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.BatchGetIncrementalGroupMember`，完成「get_incremental_group_members_batch（BatchGetIncrementalGroupMember）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `BatchGetIncrementalGroupMemberReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `reqList` | object[] | 未标注 | json:reqList；Go: `[]*GetIncrementalGroupMemberReq` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_incremental_group_members_batch' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "reqList": []
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `BatchGetIncrementalGroupMemberResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `respList` | object | 未标注 | json:respList；Go: `map[string]*GetIncrementalGroupMemberResp` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "respList": {}
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_incremental_group_members_batch' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "reqList": []
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:216`
- gRPC：`third_party/aim-protocol/group`（`group.BatchGetIncrementalGroupMember`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-full-group-member-user-ids"></a>

### POST `/group/get_full_group_member_user_ids` — get_full_group_member_user_ids（GetFullGroupMemberUserIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_full_group_member_user_ids（GetFullGroupMemberUserIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_full_group_member_user_ids` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetFullGroupMemberUserIDs`，完成「get_full_group_member_user_ids（GetFullGroupMemberUserIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetFullGroupMemberUserIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `idHash` | number | 未标注 | json:idHash；Go: `uint64` |
| `groupID` | string | 未标注 | json:groupID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_full_group_member_user_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "groupID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetFullGroupMemberUserIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `equal` | boolean | 未标注 | json:equal；Go: `bool` |
| `userIDs` | string[] | 未标注 | json:userIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "version": 0,
    "versionID": "",
    "equal": false,
    "userIDs": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_full_group_member_user_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "groupID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:217`
- gRPC：`third_party/aim-protocol/group`（`group.GetFullGroupMemberUserIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-full-join-group-ids"></a>

### POST `/group/get_full_join_group_ids` — get_full_join_group_ids（GetFullJoinGroupIDs）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_full_join_group_ids（GetFullJoinGroupIDs） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_full_join_group_ids` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetFullJoinGroupIDs`，完成「get_full_join_group_ids（GetFullJoinGroupIDs）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetFullJoinGroupIDsReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `idHash` | number | 未标注 | json:idHash；Go: `uint64` |
| `userID` | string | 未标注 | json:userID；Go: `string` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_full_join_group_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "userID": ""
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetFullJoinGroupIDsResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `version` | number | 未标注 | json:version；Go: `uint64` |
| `versionID` | string | 未标注 | json:versionID；Go: `string` |
| `equal` | boolean | 未标注 | json:equal；Go: `bool` |
| `groupIDs` | string[] | 未标注 | json:groupIDs；Go: `[]string` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "version": 0,
    "versionID": "",
    "equal": false,
    "groupIDs": []
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_full_join_group_ids' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "idHash": 0,
  "userID": ""
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:218`
- gRPC：`third_party/aim-protocol/group`（`group.GetFullJoinGroupIDs`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

<a id="route-post-group-get-group-application-unhandled-count"></a>

### POST `/group/get_group_application_unhandled_count` — get_group_application_unhandled_count（GetGroupApplicationUnhandledCount）

| 字段 | 内容 |
| --- | --- |
| 接口名称 | get_group_application_unhandled_count（GetGroupApplicationUnhandledCount） |
| HTTP 方法 | `POST` |
| 请求路径 | `/group/get_group_application_unhandled_count` |
| 业务模块 | 群组 |
| 鉴权要求 | 旧 token 请求头：`token: <aimToken>`（`GinParseToken`） |
| SDK 对应方法 | —（未在统一方法表建立一一映射，见 SDK API 参考） |
| 实现状态 | IMPLEMENTED（文档由源码自动提取；未独立运行验证） |

**接口用途**：调用 gRPC `group.GetGroupApplicationUnhandledCount`，完成「get_group_application_unhandled_count（GetGroupApplicationUnhandledCount）」相关业务；请求/响应 DTO 来自 proto 定义。

**请求参数**

数据来源：`a2r/proto`，请求类型 `GetGroupApplicationUnhandledCountReq`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `userID` | string | 未标注 | json:userID；Go: `string` |
| `time` | number | 未标注 | json:time；Go: `int64` |

**请求示例**

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_application_unhandled_count' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "time": 0
}'
```

**响应参数**

统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。

数据来源：`a2r/proto`，响应类型 `GetGroupApplicationUnhandledCountResp`。

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `count` | number | 未标注 | json:count；Go: `int64` |

**响应示例**

```json
{
  "errCode": 0,
  "errMsg": "",
  "errDlt": "",
  "data": {
    "count": 0
  }
}
```

**错误码**

常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：

| Code | 名称 | 说明 |
| --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 |
| 1002 | `NoPermissionError` | 权限不足 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 |
| 1004 | `RecordNotFoundError` | 记录不存在 |
| 500 | `ServerInternalError` | 服务端内部错误 |
| 90002 | `DatabaseError` | 数据库错误 |
| 90004 | `NetworkError` | 网络错误 |
| 90007 | `DataError` | 数据错误 |

**调用 Demo（REST curl）**

Demo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。

```bash
curl -X POST \
  'https://api.aim.alsoapp.com/group/get_group_application_unhandled_count' \
  -H 'token: YOUR_AIM_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "userID": "",
  "time": 0
}'
```

**关联接口**

群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。

**实现位置**

- Router：`internal/api/router.go:219`
- gRPC：`third_party/aim-protocol/group`（`group.GetGroupApplicationUnhandledCount`）
- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）
- 文档生成：`scripts/generate-api-reference.mjs`（server commit `386986a1853bda210ca7b2df870a3a9503b71662`）

**注意事项**

通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。 全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。

---

