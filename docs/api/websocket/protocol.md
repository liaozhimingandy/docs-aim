---
title: "WebSocket 协议详解"
description: "AIM 长连接握手、生命周期、多端踢线、消息帧语义、RTC Token 事件与排障清单"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/msggateway/；事件名对照 aim-core-sdk bindings/unified/protocol.go"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# WebSocket 协议详解

> 握手、端口、超时、踢线逻辑来自 `internal/msggateway/`；事件名来自 SDK Core 统一协议与 Server 常量。本页是协议主文档，速查见 [协议速查](./)。

## 1. 连接

| 项 | 值 |
| --- | --- |
| 地址 | `wss://ws.aim.alsoapp.com`（正式）；测试期域名解析到内网属预期 |
| 端口 | **10001（AIM 固定保留）**，HTTPS/WSS 统一经 Nginx 443 终止 |
| 鉴权 | `Sec-WebSocket-Protocol: aim.v1, aim.token.<JWT>`；token 子协议不回显 |
| 握手超时 | 10s |
| 最大连接 | 100000/实例 |
| 压缩 | 按协商启用 |
| 在线槽位 | `platformID` + `deviceID` 决定 |

握手失败返回 HTTP 错误，不建立连接。

## 2. 连接生命周期

```mermaid
stateDiagram-v2
  [*] --> Connecting: 建 TCP/TLS
  Connecting --> Handshaking: 发送 token 子协议
  Handshaking --> Online: 鉴权通过 + 写在线态
  Handshaking --> Closed: 鉴权失败/超时 10s
  Online --> Online: 心跳 / 事件下行
  Online --> Closed: 网络断/被踢/登出
  Closed --> Connecting: 指数退避重连
```

- 心跳：客户端周期发心跳，服务端回心跳；连续无响应视为断线。
- 重连：重连后必须调用 `/msg/pull_msg_by_seq` 补齐。
- Token 刷新：accessToken 120 分钟；刷新后需用新 token 重连，旧连接不自动续期。

## 3. 多端在线与踢线

- `share.multiLogin.policy = 1`：同类端仅 1 个实例在线。
- 同 `userID + platformID` 新连接 → 服务端踢旧连接（`KickTokens`）。
- 同 token 重连不踢，避免重连误杀。
- 被踢原因通过关闭事件传递；客户端停止重连并提示异地登录。

## 4. 消息帧语义

| 项 | 规则 |
| --- | --- |
| 编码 | JSON（压缩可选） |
| 消息定位 | `conversationID` + `seq`（字符串传输，底层 BIGINT） |
| 顺序 | 按 seq 升序；乱序需客户端缓存重排 |
| 重复 | 允许重复下发；客户端按 `clientMsgID`/`serverMsgID` 去重 |
| ACK | 上行消息以 REST `/msg/send_msg` 结果为准；下行不逐条 ACK，靠 seq 补拉兜底 |
| 会话变更 | 以 `conversationUpdate` 下发 |
| 事件顺序 | 同一会话内 seq 单调；跨会话无全局序 |

### 4.1 上行请求帧与下行响应帧

依据 `aim-server/internal/msggateway/message_handler.go`：

```json
// Req（客户端 → 服务端）
{
  "reqIdentifier": 1001,
  "token": "",
  "sendID": "u_xxx",
  "operationID": "op-1",
  "msgIncr": "1",
  "data": ""
}
```

```json
// Resp（服务端 → 客户端）
{
  "reqIdentifier": 1001,
  "msgIncr": "1",
  "operationID": "op-1",
  "errCode": 0,
  "errMsg": "",
  "data": ""
}
```

| reqIdentifier | 含义 | 方向 |
| --- | --- | --- |
| 1001 | 获取最新 Seq（WSGetNewestSeq） | C→S |
| 1002 | 按 Seq 列表拉消息（WSPullMsgBySeqList） | C→S |
| 1003 | WS 发送消息（WSSendMsg） | C→S |
| 1004 | 发送信令消息（WSSendSignalMsg） | C→S |
| 1005 | 拉取消息（WSPullMsg） | C→S |
| 1006 | 获取会话最大已读 Seq（WSGetConvMaxReadSeq） | C→S |
| 1007 | 拉取会话最后一条消息（WsPullConvLastMessage） | C→S |
| 2001 | 推送消息（WSPushMsg） | S→C |
| 2002 | 踢下线（WSKickOnlineMsg） | S→C |
| 2003 | 登出通知（WsLogoutMsg） | S→C |
| 2004 | 设置后台状态（WsSetBackgroundStatus） | C→S |
| 2005 | 订阅用户在线状态（WsSubUserOnlineStatus） | C→S |
| 3001 | 数据错误（WSDataError） | S→C |

- 服务端与 SDK 双方 `maxMessageSize` 均为 **1 MiB（1024×1024）**，超限会触发关闭（历史 50 KiB 不一致问题已修复）。
- 单条消息发送的最终结果以 REST `/msg/send_msg` 的响应（以及 SDK 发送回调/`im.message.send_success` 等状态事件）为准；WS 请求帧通过 `operationID`/`msgIncr` 与 `Resp` 关联，不能把业务响应和推送帧混为一谈。
- 下行业务消息不逐条要求客户端回 ACK；客户端按 `conversationID + seq` 落库并去重，断线/漏收通过 REST 补拉兜底。

### 4.2 心跳与保活

| 机制 | 规则 |
| --- | --- |
| WebSocket 控制帧 | 服务端按 `pingPeriod = pongWait * 9 / 10`（约 27s）发送 Ping；`pongWait = 30s` 内未收到 Pong 视为断线 |
| SDK 客户端 | `internal/interaction/long_conn_mgr.go` 中 `pingPeriod = pongWait * 8 / 10`（约 24s）发送 Ping，并处理服务端 Ping→Pong |
| 文本 ping/pong（可选） | 服务端 `TextMessage{type:"ping"}` 自动回 `{"type":"pong"}`（`client_conn.go` / `message_handler.go`） |
| 超时/断线处理 | 客户端停止等待并进入重连状态机；不要只靠文本消息心跳判断存活 |

### 4.3 握手参数与 Token 承载

- Go/移动端 SDK 连接 URL 通过 query 携带（`long_conn_mgr.go`）：`?sendID=<userID>&token=<token>&platformID=<id>&operationID=<op>&isBackground=<bool>&sdkType=go`。
- 浏览器无法设置自定义请求头时，使用子协议承载 Token：`Sec-WebSocket-Protocol: aim.v1, aim.token.<JWT>`；服务端只回显 `aim.v1`，不回显 `aim.token.*`（`handshake_subprotocol_test.go` 覆盖）。其余握手参数仍通过 query 传递。
- 日志中 token 必须脱敏（SDK 对 query `token` 做 `***` 替换）。

### 4.4 重连、断线恢复与多端去重

1. 连接断开/网络切换：按指数退避重连；被服务端踢下线（`WSKickOnlineMsg` / `im.conn.kicked_offline` / `TokenKickedError`）时停止自动重连并提示异地登录。
2. Token 过期：先调用 `POST /auth/token/refresh` 刷新，再用新 Token 建连；旧连接不会自动续期。
3. 建连成功：先通过 `POST /msg/newest_seq` 获取各会话最新 Seq，再对本地 `maxSeq < 服务端 maxSeq` 的会话调用 `POST /msg/pull_msg_by_seq` 补拉。
4. 消息合并：按 `clientMsgID`/`serverMsgID` 去重、按会话内 `seq` 升序写入本地库，再通知 UI；重复事件必须幂等。
5. 多设备：同类端（`platformID` 类别）只允许一个在线实例，新连接会踢旧连接；同 token 重连不踢。

## 5. 事件族与 RTC Token 事件

| 族 | 前缀 | 说明 |
| --- | --- | --- |
| 会话 | `conversationUpdate` | 会话属性、未读、最后消息变化 |
| 群通话业务 | `rtc.group.call.*` | `started`/`incoming`/`invited`/`accepted`/`rejected`/`joined`/`left`/`ended`/`participant_joined`/`participant_left`/`participant_removed`/`full`/`state_changed`/`participant_track_subscribed`/`peer_joined`/`peer_left` |
| 群通话媒体 | `rtc.group.media.*` | `connected`/`disconnected`/`reconnecting`/`reconnected`/`failed` |
| 群通话 Token | `rtc.group.token.expiring` | 需调用 `/rtc/get_token` 换新 LiveKit Token 并重连媒体；SDK 本地常量为 `group.token.expiring`，桥接层输出统一协议名 |
| 单聊通话 | `rtc.call.*` / `rtc.media.*` / `rtc.token.expiring` | 单聊业务、媒体与 Token 事件 |
| 官方账号 | `official.follow`、`official.post.publish` | 关注变化、新内容发布 |
| 账户安全 | `account.*` | 16 类事件 |

`rtc.group.token.expiring` 的触发条件、载荷字段（`CallID`、`GroupID`、`UserID`、`DeviceID`、`TokenExpiresAt` 等）与验证程度见 [事件目录](../events) §2.1；本轮未做端到端抓包验证。

## 6. 错误处理

| 场景 | 表现 | 客户端处理 |
| --- | --- | --- |
| token 失效 | 握手失败/连接被关 | 刷新 token 后重连；失败则重新登录 |
| 握手超时 | 10s 内无完成 | 重试并检查网络/TLS |
| 被踢 | 连接关闭 + 原因 | 停止重连，提示异地登录 |
| 服务端重启 | 连接断开 | 退避重连 + 补拉 |
| 事件解析失败 | 单条丢弃 | 记录日志，不回滚状态；靠补拉恢复 |

## 7. 版本兼容

- 子协议 `aim.v1` 是版本锚点；不兼容变更升级为 `aim.v2` 并并行支持一个周期。
- 新增字段必须可选、向后兼容；客户端忽略未知字段。
- 事件名不得复用改义；废弃事件先标 `DEPRECATED`，至少一个大版本后移除。

## 8. 排障清单

| 现象 | 检查 |
| --- | --- |
| 401/握手失败 | token 是否过期；子协议格式是否为 `aim.v1, aim.token.<JWT>` |
| 连上就断 | 是否同端重复登录被踢；`platformID` 是否重复 |
| 收不到新消息 | 在线态是否写入 Redis；`/msg/newest_seq` 是否落后；补拉是否成功 |
| 消息乱序/重复 | 客户端是否按 seq 排序与去重 |
| 通话 Token 事件缺失 | 桥接是否把本地 `group.token.expiring` 映射为 `rtc.group.token.expiring` |

## 9. 相关文档

[事件目录](../events) · [协议速查](./) · [SDK API 参考](../../sdk/api-reference)
