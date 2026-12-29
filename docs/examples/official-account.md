---
title: "Demo：官方账号"
description: "AIM 官方账号列表、详情、关注/取消关注、打开会话与接收消息的真实流程；仅覆盖已实现接口，不虚构能力"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/aim_sdk/testdata/p7b_public_api.golden.txt"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：官方账号（CODE_REFERENCE）

官方账号是独立业务主体（关注关系与好友分离，广播只记投递台账）。用户端常用流程为：发现账号 → 查看详情 → 关注 → 打开会话 → 接收/阅读消息；运营端能力见 [官方账号 API](/api/rest/official-account)。

## 1. 获取官方账号列表与详情

```bash
curl -X POST 'https://api.aim.alsoapp.com/official/accounts' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"keyword":"AIM","category":"","verified_only":true,"recommended":false,"page":1,"page_size":20}'

curl -X POST 'https://api.aim.alsoapp.com/official/account/detail' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"official_account_id":"<账号ID>","username":"","im_user_id":""}'
```

- 响应 `accounts[]`（`AccountSummary`）用于列表展示；详情支持按 `official_account_id`、`username` 或 `im_user_id` 查询。
- SDK Go：`ListOfficialAccounts(callback Base, operationID, req *pbofficial.ListAccountsReq)`、`GetOfficialAccount(callback Base, operationID, req *pbofficial.GetAccountReq)`。

## 2. 关注与取消关注

```bash
curl -X POST 'https://api.aim.alsoapp.com/official/account/follow' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"official_account_id":"<账号ID>"}'

curl -X POST 'https://api.aim.alsoapp.com/official/account/unfollow' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"official_account_id":"<账号ID>"}'

curl -X POST 'https://api.aim.alsoapp.com/official/account/following' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"page":1,"page_size":20}'
```

- SDK Go：`FollowOfficialAccount(callback Base, operationID, accountID string)`、`UnfollowOfficialAccount(callback Base, operationID, accountID string)`。

## 3. 打开会话与接收消息

```bash
curl -X POST 'https://api.aim.alsoapp.com/official/account/open_chat' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"official_account_id":"<账号ID>"}'
```

返回/复用官方账号会话后，通过会话消息拉取或 WebSocket 事件接收账号推送；事件名称以 [事件大全](/api/websocket/events) 中官方账号类别为准（统一事件由 SDK 桥接输出）。客户端收到新消息后按普通会话未读/已读逻辑处理。

## 4. 管理端/运营端接口（不用于普通用户）

- 发消息：`POST /official/account/message/send`（Body：`official_account_id`、`to_user_id`、`text`），SDK `SendOfficialMessage(callback Base, operationID string, req *pbofficial.SendOfficialMessageReq)`。
- 内容运营：`/official/post/*`、`/official/feed`、`/official/broadcast/*`；认证与成员：`/official/account/verify/*`、`/official/account/member/*`；审核：`/official/admin/*`。这些接口需要官方账号成员角色/管理员权限，普通客户端不要调用。
- 广播/内容接口均为真实注册路由，字段与权限要求见 [官方账号 API](/api/rest/official-account) 对应小节；缺失的“点赞/评论”等能力当前未注册，本文档不虚构。

## 5. 注意事项

- `follow`/`unfollow` 需要用户 Token；运营端 `message/send` 需要官方账号成员身份，越权返回权限错误码。
- 官方账号会话不要与好友通讯录混用；关注列表通过 `following` 分页获取。