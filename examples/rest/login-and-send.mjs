#!/usr/bin/env node
// AIM REST 完整示例：Logto 换 AIM Token -> 发送单聊文本消息 -> 查询最新 Seq
// 完整度：CODE_REFERENCE（依据 aim-server internal/api/router.go 与生成字段编写，未独立运行）
// 适用：aim-server main @ 386986a1
const API = process.env.AIM_API_BASE || 'https://api.aim.alsoapp.com'

function requireEnv(name) {
  const v = process.env[name]
  if (!v) throw new Error(`缺少环境变量 ${name}`)
  return v
}

async function post(path, body, extraHeaders = {}) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
    body: JSON.stringify(body),
  })
  const json = await res.json() // 包装：{ errCode, errMsg, errDlt, data }
  if (json.errCode !== 0) throw new Error(`${path} errCode=${json.errCode} errMsg=${json.errMsg}`)
  return json.data
}

async function exchangeLogtoToken() {
  return post(
    '/auth/logto/exchange',
    {
      device_id: process.env.DEVICE_ID || 'node-demo-device',
      device_type: process.env.DEVICE_TYPE || 'web',
      device_name: process.env.DEVICE_NAME || 'Node Demo',
      platform: process.env.PLATFORM || 'web',
      os_version: process.env.OS_VERSION || 'demo',
      app_version: process.env.APP_VERSION || '27.1.0',
    },
    { Authorization: `Bearer ${requireEnv('LOGTO_ACCESS_TOKEN')}` },
  )
}

async function main() {
  let token = process.env.AIM_TOKEN
  let userID = process.env.AIM_USER_ID
  if (!token || !userID) {
    const auth = await exchangeLogtoToken()
    token = auth.access_token
    userID = auth.user_id
    console.log('exchange ok:', auth.user_id, 'expires_in=', auth.expires_in,
      'refresh_token?', Boolean(auth.refresh_token))
  }
  const peer = requireEnv('AIM_PEER_ID')
  const clientMsgID = `c_demo_${Date.now()}`
  const sent = await post(
    '/msg/send_msg',
    {
      recvID: peer,
      sendID: userID,
      groupID: '',
      content: { content: 'Hello from AIM REST demo' },
      contentType: 101,
      clientMsgID,
      sessionType: 1,
      isOnlineOnly: false,
    },
    { token },
  )
  console.log('send_msg ok:', JSON.stringify(sent))
  const newest = await post('/msg/newest_seq', { userID }, { token })
  console.log('newest_seq:', JSON.stringify(newest).slice(0, 500))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})