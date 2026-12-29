#!/usr/bin/env node
// AIM WebSocket 建连骨架：子协议携带 Token、文本心跳、推送接收、被踢停止重连、退避重连
// 完整度：CODE_REFERENCE（协议字段来自 aim-server/internal/msggateway/message_handler.go 与 SDK long_conn_mgr.go）
// 注意：下行业务推送不要求逐条回 ACK；消息落库去重后由 REST /msg/pull_msg_by_seq 兜底补拉。
const WS_URL = process.env.AIM_WS_URL || 'wss://ws.aim.alsoapp.com:10001'
const token = process.env.AIM_TOKEN
const userID = process.env.AIM_USER_ID
const platformID = process.env.PLATFORM_ID || '5'
if (!token || !userID) {
  console.error('请设置 AIM_TOKEN 与 AIM_USER_ID')
  process.exit(1)
}

let ws = null
let retry = 0
let kicked = false
let heartbeat = null

function connect() {
  const qs = new URLSearchParams({
    sendID: userID,
    token,
    platformID,
    operationID: `op-${Date.now()}`,
    isBackground: 'false',
    sdkType: 'web',
  })
  ws = new WebSocket(`${WS_URL}?${qs.toString()}`, ['aim.v1', `aim.token.${token}`])

  ws.onopen = () => {
    retry = 0
    console.log('ws open')
    clearInterval(heartbeat)
    heartbeat = setInterval(() => {
      if (ws?.readyState === WebSocket.OPEN) {
        // 可选文本心跳：服务端回 {"type":"pong"}；控制帧 Ping/Pong 由 WS 运行时自动处理
        ws.send(JSON.stringify({ type: 'ping' }))
      }
    }, 25000)
  }

  ws.onmessage = (e) => {
    let msg
    try { msg = JSON.parse(e.data) } catch { return }
    if (msg.type === 'pong') return
    if (msg.reqIdentifier === 2002) { // WSKickOnlineMsg：同类端新登录踢下线
      kicked = true
      ws.close()
      return
    }
    if (msg.reqIdentifier === 2001) { // WSPushMsg：业务推送，按 conversationID + seq 落库去重
      console.log('push msg:', msg.data?.slice?.(0, 200) ?? msg.data)
    }
  }

  ws.onclose = () => {
    clearInterval(heartbeat)
    if (kicked) {
      console.log('kicked offline, stop reconnect')
      return
    }
    const delay = Math.min(30000, 1000 * 2 ** retry++)
    console.log(`ws closed, reconnect in ${delay}ms`)
    setTimeout(connect, delay)
  }

  ws.onerror = (err) => console.error('ws error', err?.message || err)
}

connect()