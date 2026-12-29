---
title: "OpenAPI 规范"
description: "AIM OpenAPI 3.0.3 现状、已覆盖路径、响应结构修正与未覆盖接口清单"
status: PARTIAL
source:
  repository: aim-server
  path: "docs/public/api/aim-openapi.yaml；internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# OpenAPI 规范

## 1. 现状（2026-12-29）

| 项 | 值 |
| --- | --- |
| 规范文件 | [aim-openapi.yaml](/api/aim-openapi.yaml)（可下载） |
| OpenAPI 版本 | 3.0.3 |
| 已声明 path 数 | **18**（原 14 + 本轮补充无请求体的 `POST /auth/logout`、`POST /auth/logout-all`、`GET /healthz`、`GET /readyz`） |
| 服务端实际路由数 | **257**（见 [路由全表](/api/rest/route-table)） |
| 覆盖率 | **7.0%（18/257）** |
| 响应结构 | 已修正为真实 `ApiResponse`：`errCode`、`errMsg`、`errDlt`、`data`；删除不存在的 `errDlgID`、`reqID` |
| 规范文件状态 | PARTIAL（非完整契约，不代表全部接口） |

已覆盖路径：`/auth/logto/exchange`、`/auth/token/refresh`、`/auth/logout`、`/auth/logout-all`、`/msg/send_msg`、`/msg/newest_seq`、`/msg/pull_msg_by_seq`、`/conversation/get_sorted_conversation_list`、`/friend/get_friend_list`、`/group/create_group`、`/object/avatar_upload`、`/official/accounts`、`/official/account/follow`、`/official/broadcast/preview`、`/rtc/start_call`、`/sticker/packs`、`/healthz`、`/readyz`。

## 2. 未覆盖接口清单与原因

| 模块 | 未覆盖路由数（约） | 原因 |
| --- | --- | --- |
| `/auth`（除 exchange/refresh/logout/logout-all） | 15 | 扫码/设备 DTO 需逐个对照 handler 与测试；不凭路径猜测 |
| `/user` | 25 | 资料/通知账号字段多且存在 `update_user_info_ex` 兼容结构 |
| `/friend` | 21 | 申请/黑名单响应结构需核对 |
| `/group` | 31 | 群信息/成员/申请结构嵌套多 |
| `/msg`（含子路由） | 24 | 消息 DTO 随 `contentType` 变化，需逐类型核对 |
| `/conversation` | 10 | 会话对象字段多，含增量同步结构 |
| `/official` | 40 | 平台 DTO 多（账号/内容/广播/审核/成员/菜单） |
| `/rtc` | 20 | 群聊与 Webhook 回调 schema 复杂 |
| `/sticker` | 14 | 市场/用户/收藏/素材接口字段未逐一核对 |
| `/object` | 9 | 分片上传/签名/form-data 协议需与实现逐项核对 |
| `/third`、`/privacy`、`/admin`、`/statistics`、`/jssdk`、`/qr` | 40 | 运维/管理/隐私/二维码 DTO 尚未逐一抽取 |

**原则**：不虚构请求参数、响应结构、鉴权方式或错误码；只对能从真实 router/handler/DTO/测试确认的接口生成完整 Schema，其余保留在上表并指向 [路由全表](/api/rest/route-table) 与 [REST 分组文档](/api/rest/)。

## 3. 使用方式

```powershell
npx @redocly/cli preview-docs docs/public/api/aim-openapi.yaml
```

也可导入 Postman / Apifox / Insomnia。

## 4. CI 约束

`node scripts/validate-consistency.mjs` 校验：
1. OpenAPI 中所有 path 必须存在于 `router.go` 路由集合（子集关系），防止规范声明不存在的接口；
2. 文档中路由数量与 `router.go` 一致；
3. OpenAPI 响应 schema 不得出现 `errDlgID` / `reqID`。

## 5. 相关文档

[REST 接口](/api/rest/) · [REST 路由全表](/api/rest/route-table) · [错误码](/api/errors)
