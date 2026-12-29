---
title: "Demo：多端同步与重连"
description: "AIM 双设备消息同步、ACK/去重、断网重连、离线补拉、Token 续期与本地状态一致性的完整流程"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; internal/msggateway/message_handler.go; aim-core-sdk/bindings/unified/protocol.go"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：多端同步与重连（CODE_REFERENCE）

## 1. 双端登录与消息同步

1. 设备 A、B 各自完成 [登录与初始化](./login.md)，保持 WebSocket 连接；同类端（移动/桌面/Web）各自同时只允许一个在线实例，跨端可同时在线。
2. 设备 A 调用 `POST /msg/send_msg`（或 SDK `SendMessage`）发送消息，携带唯一 `clientMsgID`。
3. 服务端持久化后返回 `seq`/`serverMsgID`；设备 A 收到 `im.message.send_success`，设备 B 收到 `im.message.new`（Payload 含 `conversationID`、`seq`、`clientMsgID`、`serverMsgID`）。
4. 设备 B 落本地 SQLite、更新会话 `maxSeq` 与未读，再调用 `POST /msg/mark_conversation_as_read`（Body `conversationID`、`userID`、`hasReadSeq`）同步已读；不要逐条回包 ACK，WS 推送不要求逐条确认。
5. 发送方状态事件 `im.message.send_success` / `im.message.send_failed` 驱动气泡左侧状态（发送中/失败可重发/成功无指示）。

## 2. 断网与重连状态机

1. 网络断开：SDK 产生 `im.conn.disconnected`；界面显示离线但保留本地缓存可读。
2. 网络恢复：SDK 按退避重连（`im.conn.reconnecting` → `im.conn.reconnect_success`）；连接参数与心跳见 [WebSocket 协议](/api/websocket/protocol)。
3. Token 过期：收到 `OnUserTokenExpired` / `im.conn.token_expired` 时先 `POST /auth/token/refresh` 换新 `access_token`，再重连；被踢 `im.conn.kicked_offline` 时停止自动重连并提示。
4. 重连成功后补拉：

```bash
# 1) 获取各会话最新 Seq
curl -X POST 'https://api.aim.alsoapp.com/msg/newest_seq' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"userID":"u_b"}'

# 2) 按 Seq 区间补拉缺失消息
curl -X POST 'https://api.aim.alsoapp.com/msg/pull_msg_by_seq' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "userID": "u_b",
    "seqRanges": [{"conversationID":"si_<a>$<b>","begin":1,"end":50}],
    "order": {}
  }'
```

> `seqRanges` 与 `order` 的嵌套字段以 [消息 API](/api/rest/message) 的 `pull_msg_by_seq` 详情和 proto 为准；`seq` 请求数值、响应字符串。

5. 合并规则：
   - 以 `clientMsgID` 去重发送侧重复，以 `serverMsgID`/`(conversationID, seq)` 去重接收侧；
   - 按会话内 `seq` 升序写入本地库，补齐空洞后再更新 UI；
   - 已读/撤回/Reaction 等状态以服务端最新结果覆盖本地；
   - 补拉完成后清除离线横幅并恢复会话未读聚合。

## 3. WebSocket 客户端骨架（ILLUSTRATIVE，协议字段真实）

```js
// 浏览器：token 用子协议承载，其余握手参数走 query
const proto = ['aim.v1', `aim.token.${token}`];
const url = `wss://ws.aim.alsoapp.com:10001?sendID=${userID}&platformID=5&operationID=op-${Date.now()}&isBackground=false&sdkType=web`;
let ws, retry = 0, closedByKick = false;

function connect() {
  ws = new WebSocket(url, proto);
  ws.onopen = () => { retry = 0; };
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.type === 'pong') return;              // 文本心跳响应
    if (msg.reqIdentifier === 2002) { closedByKick = true; ws.close(); return; } // 被踢
    if (msg.reqIdentifier === 2001) {             // 推送消息
      // 按 msg.data 中的 conversationID/seq/serverMsgID 落库去重
    }
  };
  ws.onclose = () => {
    if (closedByKick) return;
    setTimeout(connect, Math.min(30000, 1000 * 2 ** retry++));
  };
}
connect();
```

真实请求帧示例：`{"reqIdentifier":1001,"token":"","sendID":"u_b","operationID":"op-1","msgIncr":"1","data":""}`；响应帧带 `reqIdentifier`、`msgIncr`、`operationID`、`errCode`、`errMsg`、`data`。SDK 封装已处理握手/子协议/心跳/重连，业务端优先使用统一事件。

## 4. RTC 来电事件与 ACK 边界

- RTC 来电由 IM WebSocket 下发统一事件 `rtc.call.incoming`（群通话为 `rtc.group.call.incoming` / `rtc.group.call.invited`），Payload 为通话业务事件 DTO（`CallID`、呼叫方/被叫方、`CallType` 等，见 [事件大全](/api/websocket/events)）。收到后由平台 RTC 回调/统一事件总线驱动来电 UI；接听动作调用 `POST /rtc/accept_call`（或群通话 `/rtc/group/accept_call`），媒体连接另走 LiveKit Token（见 [RTC 通话 Demo](./rtc-call.md)）。
- **ACK 语义**：服务端推送帧（`reqIdentifier: 2001`）不要求客户端逐条回 ACK；客户端把消息按 `conversationID + seq` 落本地库并去重即视为处理完成，离线/漏收用 `newest_seq` + `pull_msg_by_seq` 补齐。WS 请求帧（1001–1007）的“ACK”是带同一 `operationID`/`msgIncr` 的 `Resp` 响应帧：`errCode=0` 表示服务端处理成功；发送消息最终结果以 `1003` 响应或 REST `/msg/send_msg` 响应/发送状态事件为准。
- WS 的 `Req.data` 在 Go 服务端为 `[]byte`（JSON 中传输为 base64 字符串或由 SDK 以二进制协议帧封装）；业务层不要手拼裸 JSON 直接发 `1003`，应使用 SDK `SendMessage` 或 REST `/msg/send_msg`。

## 5. 验证清单

- 设备 A 发消息后设备 B 实时收到；B 断网期间 A 继续发，B 恢复后通过 `newest_seq` + `pull_msg_by_seq` 完整补齐且无重复。
- 设备 B 被同类端新登录踢下线后停止重连；重新登录后状态正常。
- Token 过期刷新后旧连接重建成功。
- 本地 SQLite 与界面未读/已读一致。

各步骤在本轮均标记 `CODE_REFERENCE`；端到端运行验证需在测试环境执行后升级为 `VERIFIED`。