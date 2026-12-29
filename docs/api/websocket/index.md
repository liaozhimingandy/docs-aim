---
title: "WebSocket 协议（速查）"
description: "AIM 长连接握手、端口、心跳重连与事件族速查；完整字段与生命周期见协议详解"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/msggateway/"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# WebSocket 协议（速查）

本页是接入速查；完整字段、错误处理与版本兼容规则见 **[WebSocket 协议详解](./protocol)**，事件清单见 [事件目录](/api/events)。

## 1. 连接速查

| 项 | 值 |
| --- | --- |
| 地址 | `wss://ws.aim.alsoapp.com`（正式域名）；测试期域名可能解析到内网地址 |
| 端口 | **10001，固定保留给 AIM**，其他服务必须避让 |
| 鉴权 | 子协议 `aim.v1, aim.token.<JWT>`，token 不回显 |
| 握手超时 | 10s |
| 单实例最大连接 | 100000 |
| 平台槽位 | `platformID` + `deviceID` |

握手失败直接返回 HTTP 错误。重连成功后必须按 `seq` 补拉，不能假设断线期间事件已缓存。

## 2. 消息帧速查

| 项 | 规则 |
| --- | --- |
| 编码 | JSON（压缩可选） |
| 定位 | `conversationID` + `seq`（字符串传输，底层 BIGINT） |
| 顺序 | 同会话按 seq 升序；乱序由客户端重排 |
| 去重 | 按 `clientMsgID` / `serverMsgID` |
| 上行发送 | 主链路为 REST `POST /msg/send_msg`，WS 仅心跳与部分兼容指令 |

## 3. 事件族速查

| 族 | 前缀 | 说明 |
| --- | --- | --- |
| 会话 | `conversationUpdate` | 会话属性、未读、最后消息 |
| 群通话业务 | `rtc.group.call.*` | started/incoming/invited/accepted/rejected/joined/left/ended/participant_*/full/state_changed/peer_*/participant_track_subscribed |
| 群通话媒体 | `rtc.group.media.*` | connected/disconnected/reconnecting/reconnected/failed |
| 群通话 Token | `rtc.group.token.expiring` | 需调用 `/rtc/get_token` 换新 Token 并重连媒体；SDK 本地常量为 `group.token.expiring` |
| 单聊通话 | `rtc.call.*` / `rtc.media.*` / `rtc.token.expiring` | 单聊业务与媒体事件 |
| 官方账号 | `official.follow`、`official.post.publish` | 关注变化、新内容发布 |
| 账户安全 | `account.*` | 16 类安全/账户事件 |

## 4. 相关文档

[WebSocket 协议详解](./protocol) · [事件目录](../events) · [认证与身份](/architecture/authentication)
