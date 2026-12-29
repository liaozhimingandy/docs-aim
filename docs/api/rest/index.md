---
title: "REST API 总览"
description: "AIM Server 真实注册 REST 路由的模块化接口手册入口"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# REST API 总览

> 本页与各模块接口手册由 `scripts/generate-api-reference.mjs` 依据 aim-server 真实路由与 Handler/DTO 生成（`generated: true`）。当前共 **257** 条真实注册路由，无重复注册。
> 源码基线：`386986a1853bda210ca7b2df870a3a9503b71662`；生成日期：2026-12-29。

## 统一约定

- 正式入口：`https://api.aim.alsoapp.com`（文件访问 `file.aim.alsoapp.com`，WebSocket `ws.aim.alsoapp.com`，RTC `rtc.aim.alsoapp.com`）。
- 响应包装：`ApiResponse { errCode, errMsg, errDlt, data? }`；`errCode=0` 表示成功。
- 鉴权：多数 POST 使用旧 `token` 请求头（`GinParseToken`）；Logto 认证组（`/auth/devices*`、`/auth/logout`、`/auth/qr/scan|confirm` 等）使用 `Authorization: Bearer <AIM Access Token>`（`authn.requireAIM`）。以每条接口的“鉴权要求”为准。
- seq 字段：响应中 seq 类字段默认字符串化（`apiresp.StringifySeqs`），请求绑定侧会做 `NumericizeSeqs`；可用 `AIM_SEQ_JSON_STRING=0` 关闭。
- 机器可读 OpenAPI：'docs/public/api/aim-openapi.yaml'（当前覆盖见 [OpenAPI 章节](../openapi/index.md)）。

## 业务模块接口手册

| 模块 | 路由数 | 说明 |
| --- | --- | --- |
| [认证与登录](./auth.md) | 19 | Logto 登录换取 AIM Token、Token 刷新、旧 token 兼容接口、设备会话与退出登录。 |
| [邀请与二维码](./qr.md) | 8 | 扫码登录二维码、个人/群二维码、邀请码创建/撤销/解析与加入。 |
| [用户](./user.md) | 25 | 用户资料、用户名、在线状态、通知账号与用户命令。 |
| [好友与黑名单](./friend.md) | 22 | 好友搜索/申请/同意/拒绝/删除/备注/增量同步，以及黑名单管理。 |
| [群组](./group.md) | 32 | 群创建/解散/加入/退出、成员管理、禁言、转让群主与增量同步。 |
| [会话](./conversation.md) | 11 | 会话列表、置顶、免打扰、已读、离线推送与增量同步。 |
| [消息](./message.md) | 18 | 消息发送、撤回、已读、历史/补拉、seq 与批量发送。 |
| [消息 Reaction](./message-reaction.md) | 3 | 消息表情回应添加、删除与查询。 |
| [阅后即焚](./ephemeral-message.md) | 6 | 阅后即焚策略配置、发送/状态查询、一次性查看与生命周期事件。 |
| [文件与对象存储](./file.md) | 10 | 上传会话/授权、对象访问重定向、头像上传与文件下载。 |
| [RTC](./rtc.md) | 21 | 单聊/群聊通话信令、LiveKit Token、群通话状态与 Webhook。 |
| [官方账号](./official-account.md) | 43 | 官方账号资料、关注、消息、内容、审核与管理接口。 |
| [表情与贴纸](./sticker.md) | 15 | 贴纸包、贴纸、安装/收藏/管理、文件访问与搜索。 |
| [其他](./other.md) | 24 | 隐私设置、第三方/JSSDK、日志、管理后台、统计与健康检查。 |
| **合计** | **257** | 全量真实注册路由 |

## 阅读与使用

- 全局路由总表（可搜索）：[route-table.md](./route-table.md)
- 认证与错误码：[authentication.md](../authentication.md) · [errors.md](../errors.md)
- WebSocket 协议与事件：[WebSocket 协议](../websocket/index.md) · [事件大全](../websocket/events.md) · [事件目录](../events.md)
- SDK API 参考：[SDK API 参考](../../sdk/api-reference.md)
- 完整业务 Demo：[完整业务 Demo](../../examples/index.md)

## 生成与校验

```bash
node scripts/generate-api-reference.mjs   # 重新生成模块接口手册
node scripts/validate-api-coverage.mjs    # REST/SDK/WebSocket/Demo 覆盖率与一致性校验
```
