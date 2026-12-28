---
title: "WebSocket 协议"
description: "AIM 长连接的握手方式、端口、心跳重连、消息帧语义与事件族划分"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/msggateway/（constant.go、ws_server.go、message_handler.go）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# WebSocket 协议

完整字段与触发条件见 [协议详解](./protocol) 与 [事件目录](/api/events)。本页给结论。

## 1. 连接

| 项 | 值 |
| --- | --- |
| 地址 | `wss://ws.aim.alsoapp.com`（生产）／`ws://<内网IP>:10001`（测试期局域网） |
| 端口 | **10001，固定保留**，其他服务必须避让 |
| 鉴权 | 握手时通过子协议携带 AIM Token（`aim.v1, aim.token.<JWT>`），token 不回显 |
| 握手超时 | 10s |
| 单实例最大连接 | 100000 |
| 平台标识 | `platformID` + `deviceID` 决定在线槽位 |

握手失败直接返回 HTTP 错误，不建立连接。

## 2. 生命周期

```mermaid
stateDiagram-v2
  [*] --> Connecting: TCP / TLS
  Connecting --> Handshaking: 携带 token 子协议
  Handshaking --> Online: 鉴权通过 + 写在线态
  Handshaking --> Closed: 鉴权失败 / 超时 10s
  Online --> Online: 心跳 + 事件下行
  Online --> Closed: 断网 / 被踢 / 登出
  Closed --> Connecting: 指数退避重连
```

- 重连成功后**必须**用 seq 增量拉取补齐（`/msg/pull_msg_by_seq` 一类的增量接口），不能假设断线期间事件已缓存。
- Access Token 默认 120 分钟；刷新后要用新 Token 重连，旧连接不自动续期。
- 被踢时关闭原因可读，客户端应提示“账号在其他设备登录”，并触发 `account.new_device_login` 安全通知展示。

## 3. 上行 / 下行职责

| 方向 | 通道 | 说明 |
| --- | --- | --- |
| 发消息 | **REST `POST /msg/send_msg`** | SDK Core 的 `SendMsg` 走这里；WS 指令 `1003 (WSSendMsg)` 服务端也支持，但不是当前客户端主链路 |
| 收消息 / 事件 | WebSocket 下行 | 按下行指令号分发到事件回调 |
| 增量补齐 | REST | 按 `conversationID + seq` 拉取，不用时间戳翻页 |

## 4. 消息帧语义

| 项 | 规则 |
| --- | --- |
| 编码 | JSON（gzip 可选） |
| 定位 | `conversationID` + `seq`（字符串传输，底层 BIGINT） |
| 顺序 | 同会话按 seq 升序；乱序需客户端缓存重排 |
| 重复 | 允许重复下发，客户端按 `clientMsgID` / `serverMsgID` 去重 |
| ACK | 以上行接口返回为准；下行不逐条 ACK，靠 seq 补拉兜底 |
| 事件顺序 | 同会话 seq 单调；跨会话无全局序 |

## 5. 事件族

| 族 | 前缀 | 说明 |
| --- | --- | --- |
| 会话 | `conversationUpdate` | 会话属性、未读、最后消息 |
| 群通话信令 | `rtc.group.*` | incoming / invited / accepted / rejected / participant_* / full / ended / state_changed |
| 通话业务 | `group.call.*` | started / joined / left / ended / participant_* |
| 媒体连接 | `group.media.*` | connected / disconnected / reconnecting / reconnected / failed |
| RTC Token | `group.token.expiring` | 需要换新 LiveKit Token |
| 官方账号 | `official.follow`、`official.post.publish` | 关注变化、新内容发布 |
| 账户安全 | `account.*` | registered / first_login / new_device_login / device_revoked / disabled / restored / suspicious_login / password_* / mfa_* / status / security / devices |

## 6. 客户端实现注意

1. **不要在 WS 上做业务重试**：发送失败走 REST 重试，并把同一个 `client_msg_id` 传回去。
2. 断网期间已下载过的媒体应可离线查看（本地磁盘缓存），见 [媒体缓存](/clients/android/)。
3. 收到未知事件不要崩溃：按前缀忽略并记录，便于协议演进。