---
title: "Demo：RTC 通话"
description: "AIM 单聊与群组 RTC 通话：发起/接听/拒接/挂断、IM 信令、LiveKit Token 获取、媒体建连、Token 过期续期与群通话流程"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/bindings/unified/protocol.go"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：RTC 通话（CODE_REFERENCE）

**信令与媒体分离**：呼叫控制（发起/振铃/接听/拒绝/挂断/状态）通过 AIM REST + WebSocket 事件传递；音视频媒体流由 LiveKit 传输，客户端使用 `POST /rtc/get_token` 获取的 LiveKit Token 连接 `rtc.aim.alsoapp.com`。LiveKit 内部 7880/7881 等端口不向客户端暴露，统一经 `rtc.aim.alsoapp.com` 代理，媒体 IP:端口直连场景由服务端配置的 node_ip/TURN 决定。

## 1. 单聊通话

### 1.1 发起与接听

```bash
# 主叫发起（callType 枚举以 [RTC API](/api/rest/rtc) 与源码常量为准）
curl -X POST 'https://api.aim.alsoapp.com/rtc/start_call' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"calleeID":"u_b","callType":1,"deviceID":"android-device-1"}'

# 被叫接听
curl -X POST 'https://api.aim.alsoapp.com/rtc/accept_call' \
  -H "token: $AIM_TOKEN_B" -H 'Content-Type: application/json' \
  -d '{"callID":"<start_call 返回的 callID>","deviceID":"android-device-2","reason":""}'
```

- 被叫通过 WebSocket 事件 `rtc.call.incoming` 收到来电，主叫收到 `rtc.call.started`；接听后双方收到 `rtc.call.accepted`。
- 拒接/取消/挂断：被叫 `POST /rtc/reject_call`，主叫取消 `POST /rtc/cancel_call`，任一方结束 `POST /rtc/end_call`；事件 `rtc.call.ended` / `rtc.call.failed`。
- 查询状态/来电：`POST /rtc/get_call_state`、`POST /rtc/get_incoming_calls`。

### 1.2 获取 LiveKit Token 并建立媒体连接

```bash
curl -X POST 'https://api.aim.alsoapp.com/rtc/get_token' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"callID":"<callID>","deviceID":"android-device-1","reason":"join"}'
```

用响应中的 LiveKit `token` 与 `url` 创建原生/Web Room 并发布麦克风/摄像头轨道。事件：`rtc.media.connected`、`rtc.media.disconnected`、`rtc.media.failed`；参与者事件 `rtc.call.participant_joined` / `rtc.call.participant_left` / `rtc.call.track_subscribed`。

### 1.3 Token 即将过期

收到 `rtc.token.expiring` 后调用 `POST /rtc/get_token`（传原 `callID`、`deviceID`、`reason:"token_refresh"`），用新 Token 重连媒体，**不要重新 start_call**。

## 2. 群组通话

```bash
# 发起群通话
curl -X POST 'https://api.aim.alsoapp.com/rtc/group/start_call' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"groupID":"g_xxx","callType":2,"deviceID":"android-device-1"}'

# 邀请/加入/离开/移除/结束
POST /rtc/group/invite            {"callID":"...","userIDs":["u_c"],"deviceID":"..."}
POST /rtc/group/accept_call       {"callID":"...","deviceID":"..."}
POST /rtc/group/reject_call       {"callID":"...","deviceID":"..."}
POST /rtc/group/join_call         {"callID":"...","deviceID":"..."}
POST /rtc/group/leave_call        {"callID":"...","deviceID":"..."}
POST /rtc/group/remove_member     {"callID":"...","userID":"u_c","deviceID":"..."}
POST /rtc/group/end_call          {"callID":"...","deviceID":"..."}
POST /rtc/group/get_call_state    {"callID":"..."}
POST /rtc/group/get_participants  {"callID":"..."}
POST /rtc/group/get_incoming_calls {}
POST /rtc/group/report_connection {"callID":"...","deviceID":"...","state":"connected"}
```

> 上述群接口字段来自生成文档的请求 DTO；`invite`/`remove_member`/`report_connection` 的个别字段以 [RTC API](/api/rest/rtc) 对应小节和源码为准。

- 事件：`rtc.group.call.started`、`rtc.group.call.incoming`、`rtc.group.call.invited`、`rtc.group.call.accepted`、`rtc.group.call.rejected`、`rtc.group.call.joined`、`rtc.group.call.left`、`rtc.group.call.ended`、`rtc.group.call.full`、`rtc.group.call.state_changed`、`rtc.group.call.participant_joined/left/removed`、`rtc.group.media.connected/disconnected/reconnecting/reconnected/failed`。
- **`rtc.group.token.expiring`**：统一事件名固定为 `rtc.group.token.expiring`（SDK 本地常量 `group.token.expiring`，桥接层必须补 `rtc.` 前缀）；收到后调用 `POST /rtc/get_token` 换新 Token 重连媒体，不重呼。Payload 为群通话 RTC 事件结构，含 `CallID`、`GroupID`、`UserID`、`DeviceID`、`TokenExpiresAt`、`Reason=token_expiring` 等。
- 建议：客户端只根据服务端状态机推进 UI；媒体断开时先按 `rtc.media.*`/`rtc.group.media.*` 重连 LiveKit，多次失败再 `end_call`。
- `POST /rtc/webhook/livekit` 仅供 LiveKit 服务端回调，客户端不可调用。