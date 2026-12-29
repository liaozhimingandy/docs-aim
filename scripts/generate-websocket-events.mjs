#!/usr/bin/env node
/**
 * 从 aim-core-sdk bindings/unified/protocol.go 的 EventNames() 生成
 * docs/api/websocket/events.md（全部统一事件逐条说明）。
 * 用法：node scripts/generate-websocket-events.mjs [--sdk <aim-core-sdk path>] [--check]
 */
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const docsRoot = path.join(repoRoot, 'docs')
const args = process.argv.slice(2)
const argValue = (name, fallback) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] ? args[i + 1] : fallback }
const sdkRoot = path.resolve(argValue('--sdk', path.join(repoRoot, '..', 'workspace', 'aim-core-sdk')))
const checkOnly = args.includes('--check')
const read = (p) => fs.readFileSync(p, 'utf8')
const git = (cmd, dir) => { try { return execSync(cmd, { cwd: dir, encoding: 'utf8' }).trim() } catch { return 'UNKNOWN' } }
const sdkCommit = git('git rev-parse HEAD', sdkRoot)
const protoPath = path.join(sdkRoot, 'bindings', 'unified', 'protocol.go')
const protoText = read(protoPath)
const m = /func\s+EventNames\s*\(\)\s*\[\]string\s*\{([\s\S]*?)\n\}/.exec(protoText)
if (!m) { console.error('未在 protocol.go 解析到 EventNames()'); process.exit(1) }
const events = [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])

function categoryOf(ev) {
  if (ev.startsWith('sdk.')) return { id: 'sdk', title: 'SDK 生命周期事件' }
  if (ev.startsWith('im.conn.')) return { id: 'conn', title: '连接与认证事件' }
  if (ev.startsWith('im.message.') || ev.startsWith('im.message_received') || ev === 'im.offline_message' || ev === 'im.online_only_message' || ev === 'im.read_receipt' || ev === 'im.message_revoked' || ev === 'im.message_deleted' || ev === 'im.business.message_received') return { id: 'message', title: '消息事件' }
  if (ev.startsWith('im.conversation.')) return { id: 'conversation', title: '会话事件' }
  if (ev.startsWith('im.friend.')) return { id: 'friend', title: '好友与黑名单事件' }
  if (ev.startsWith('im.group.')) return { id: 'group', title: '群组事件' }
  if (ev.startsWith('im.user.')) return { id: 'user', title: '用户事件' }
  if (ev.startsWith('rtc.group.token.') || ev.startsWith('rtc.token.')) return { id: 'token', title: 'RTC Token 事件' }
  if (ev.startsWith('rtc.group.media.')) return { id: 'group-media', title: '群通话媒体事件' }
  if (ev.startsWith('rtc.group.call.')) return { id: 'group-call', title: '群通话业务事件' }
  if (ev.startsWith('rtc.media.')) return { id: 'media', title: '单聊媒体事件' }
  if (ev.startsWith('rtc.call.')) return { id: 'call', title: '单聊通话业务事件' }
  return { id: 'other', title: '其他事件' }
}
const categories = [
  ['sdk', 'SDK 生命周期事件'], ['conn', '连接与认证事件'], ['message', '消息事件'], ['conversation', '会话事件'],
  ['friend', '好友与黑名单事件'], ['group', '群组事件'], ['user', '用户事件'], ['call', '单聊通话业务事件'],
  ['media', '单聊媒体事件'], ['token', 'RTC Token 事件'], ['group-call', '群通话业务事件'], ['group-media', '群通话媒体事件'], ['other', '其他事件'],
]

function listenerFor(ev) {
  if (ev.startsWith('sdk.')) return '平台事件总线 / AIMEvent（SDK 生命周期，见 platforms/web/src/events.ts 与平台事件流）'
  if (ev.startsWith('im.conn.')) {
    const map = {
      'im.conn.connecting': 'OnConnListener.OnConnecting',
      'im.conn.connected': 'OnConnListener.OnConnectSuccess',
      'im.conn.failed': 'OnConnListener.OnConnectFailed',
      'im.conn.disconnected': 'OnConnExtendedListener.OnDisconnected',
      'im.conn.reconnecting': 'OnConnListener.OnConnecting（重连中）',
      'im.conn.reconnect_success': 'OnConnListener.OnConnectSuccess',
      'im.conn.reconnect_failed': 'OnConnListener.OnConnectFailed',
      'im.conn.kicked_offline': 'OnConnListener.OnKickedOffline',
      'im.conn.token_expired': 'OnConnListener.OnUserTokenExpired',
      'im.conn.token_invalid': 'OnConnListener.OnUserTokenInvalid',
    }
    return map[ev] || 'OnConnListener'
  }
  if (ev.includes('message') || ev === 'im.read_receipt' || ev === 'im.message_revoked' || ev === 'im.message_deleted' || ev === 'im.offline_message' || ev === 'im.online_only_message') {
    if (ev.includes('offline_message') || ev === 'im.offline_message') return 'OnAdvancedMsgListener.OnRecvOfflineNewMessage / OnBatchMsgListener.OnRecvOfflineNewMessages'
    if (ev === 'im.read_receipt') return 'OnAdvancedMsgListener.OnRecvC2CReadReceipt'
    if (ev === 'im.message_revoked') return 'OnAdvancedMsgListener.OnNewRecvMessageRevoked'
    if (ev === 'im.message_deleted') return 'OnAdvancedMsgListener.OnMsgDeleted'
    if (ev === 'im.online_only_message') return 'OnAdvancedMsgListener.OnRecvOnlineOnlyMessage'
    if (ev === 'im.business.message_received') return 'OnCustomBusinessListener.OnRecvCustomBusinessMessage'
    return 'OnAdvancedMsgListener.OnRecvNewMessage / OnBatchMsgListener.OnRecvNewMessages'
  }
  if (ev.startsWith('im.conversation.')) return 'OnConversationListener（同步/会话变化/未读/输入状态）'
  if (ev.startsWith('im.friend.')) return 'OnFriendshipListener（申请/好友/黑名单）'
  if (ev.startsWith('im.group.')) return 'OnGroupListener（入群/成员/群资料/申请）'
  if (ev.startsWith('im.user.')) return 'OnUserListener（资料/在线状态/用户命令）'
  if (ev.startsWith('rtc.')) return '平台事件总线/AIMEvent（RTC 信令与媒体事件；Core 通过统一 EventEnvelope 输出）'
  return '平台事件总线 / 对应监听器'
}
function payloadFor(ev) {
  if (ev.startsWith('sdk.')) return '生命周期状态（EventEnvelope.Payload 可选；无业务 DTO）'
  if (ev.startsWith('im.conn.')) return '无业务 Payload；连接错误事件携带 ErrorInfo（errCode/errMsg）'
  if (ev.startsWith('im.message.') || ev === 'im.message_received' || ev === 'im.business.message_received') {
    if (ev.startsWith('im.message.send_')) return '发送结果（clientMsgID、sendTime、seq 等；见 SDK 发送回调/事件适配）'
    return '`sdkws.MsgData`（消息体；`sendID`/`recvID`/`groupID`/`conversationID`/`seq`/`clientMsgID`/`contentType`/`content`）或批量数组'
  }
  if (ev === 'im.offline_message' || ev === 'im.online_only_message' || ev === 'im.read_receipt' || ev === 'im.message_revoked' || ev === 'im.message_deleted') return '对应消息/回执/撤回/删除数组 DTO（SDK 适配层 JSON）'
  if (ev.startsWith('im.conversation.')) return '会话同步状态或 `conversationUpdate`（conversationID、maxSeq、hasReadSeq、latestMsg 等）'
  if (ev.startsWith('im.friend.')) return 'FriendApplication / Friend / Black DTO（见 aim-core-sdk 回调接口签名）'
  if (ev.startsWith('im.group.')) return 'GroupInfo / GroupMember / GroupApplication DTO'
  if (ev.startsWith('im.user.')) return 'UserInfo / UserStatus / UserCommand DTO'
  if (ev === 'rtc.group.token.expiring') return '`rtc.GroupEvent`：Type、EventID、CallID、GroupID、UserID、DeviceID、BusinessState、SelfState、ParticipantState、MediaState、LocalAudio、LocalVideo、Participants、MaxParticipants、Reason=`token_expiring`、TokenExpiresAt（Unix 秒）、At'
  if (ev === 'rtc.token.expiring') return '单聊通话 Token 事件载荷（CallID/UserID/DeviceID/TokenExpiresAt 等，见 rtc 包事件结构）'
  if (ev.startsWith('rtc.call.') || ev.startsWith('rtc.group.call.')) return '通话业务事件 DTO（CallID/GroupID/参与者/状态/原因等；见 rtc 包）'
  if (ev.startsWith('rtc.media.') || ev.startsWith('rtc.group.media.')) return '媒体状态事件（连接/重连/失败状态；见 rtc 媒体状态机）'
  return 'EventEnvelope.Payload（JSON）'
}
function triggerFor(ev) {
  const map = {
    'rtc.group.token.expiring': '当前群通话 LiveKit 媒体 Token 接近过期时由 `rtc/group_manager.go` 的 `watchTokenExpiry` 触发',
    'rtc.token.expiring': '单聊通话 LiveKit 媒体 Token 接近过期时触发',
    'im.message.new': '在线收到新消息（单条或批量适配）', 'im.message.offline': '登录/重连后收到离线消息',
    'im.message.send_start': '发送消息流程开始', 'im.message.send_success': '发送消息成功', 'im.message.send_failed': '发送消息失败',
    'im.message_received': '兼容旧监听器的新消息通知', 'im.offline_message': '收到离线新消息',
  }
  if (map[ev]) return map[ev]
  const tail = ev.split('.').pop()
  return `对应模块状态变化/操作完成时由 Core 发出（\`${tail}\` 语义；具体触发点见 SDK 源码与测试）`
}
function handlingFor(ev) {
  if (ev.startsWith('im.conn.')) return '更新连接 UI；被踢/Token 失效停止自动重连并引导重新登录；重连成功后执行 seq 补拉与本地去重。'
  if (ev.startsWith('im.message.send_')) return '仅更新本地发送中/成功/失败状态；不要当作收到新消息。'
  if (ev.includes('message')) return '按 `clientMsgID`/`serverMsgID` 去重、按 `seq` 排序落库，刷新会话；内容异常记录日志并靠补拉恢复。'
  if (ev.startsWith('im.conversation.')) return '刷新会话列表/未读角标；同步事件驱动加载态；以服务端 `maxSeq/hasReadSeq` 为准。'
  if (ev.startsWith('im.friend.') || ev.startsWith('im.group.') || ev.startsWith('im.user.')) return '刷新本地资料/列表缓存与对应页面；事件幂等落库。'
  if (ev === 'rtc.group.token.expiring') return '立即调用 `/rtc/get_token` 获取新 LiveKit Token 并重连媒体；不要整通重呼，不要只本地延长时间。'
  if (ev === 'rtc.token.expiring') return '刷新单聊 LiveKit Token 并重连媒体，保持通话业务状态不变。'
  if (ev.startsWith('rtc.call.')) return '更新通话业务状态机（来电/已接听/已拒绝/已结束等）；与媒体轨道状态分开处理。'
  if (ev.startsWith('rtc.group.call.')) return '更新群通话业务状态（成员、邀请、加入/离开、结束/满员）；与媒体状态分开处理。'
  if (ev.startsWith('rtc.media.') || ev.startsWith('rtc.group.media.')) return '更新媒体连接/重连状态与本地音视频 UI；业务通话状态不因此自动结束。'
  return '按业务模块处理并保证幂等；必要时通过 REST 增量补拉校准状态。'
}
function testFor(ev) {
  if (ev === 'rtc.group.token.expiring') return '`rtc/phase5_events_test.go` 断言事件类型与 TokenExpiresAt；`bindings/unified/event_audit_test.go` 白名单覆盖；端到端 NOT_VERIFIED'
  if (ev.startsWith('rtc.')) return '`bindings/unified/event_audit_test.go`、`rtc/*_test.go`（静态/单元覆盖；端到端 NOT_VERIFIED）'
  return '`bindings/unified/event_audit_test.go`、`bindings/unified/protocol_test.go`（常量白名单）；端到端 NOT_VERIFIED'
}

function render() {
  const byCat = new Map(categories.map(([id]) => [id, []]))
  for (const ev of events) byCat.get(categoryOf(ev).id).push(ev)
  let out = `---\ntitle: "WebSocket 与 SDK 事件大全"\ndescription: "AIM 统一协议 EventNames 全部 ${events.length} 个事件：触发条件、Payload、监听器、处理建议与测试证据"\nstatus: IMPLEMENTED\nsource:\n  repository: aim-core-sdk\n  path: "bindings/unified/protocol.go, aim_sdk_callback/*.go, rtc/group_manager.go, bindings/unified/event_audit_test.go"\n  commit: ${sdkCommit}\nlastVerified: 2026-12-29\ngenerated: true\ngenerator: scripts/generate-websocket-events.mjs\n---\n\n`
  out += `# WebSocket 与 SDK 事件大全\n\n`
  out += `> 本页由 \`scripts/generate-websocket-events.mjs\` 从 \`aim-core-sdk/bindings/unified/protocol.go\` 的 \`EventNames()\` 生成，共 **${events.length}** 个统一事件（\`aim.v1\` 稳定子集），\`generated: true\`。\n`
  out += `> 源码 Commit：\`${sdkCommit}\`。方向：除客户端 OpenIM 心跳/请求帧外，下列统一事件均为 **Server → Client** 经 SDK 适配层输出（\`EventEnvelope.Type\`）；触发条件/Payload 未能从源码逐字段证实的，按真实 DTO 名称描述，不虚构 JSON 示例。\n`
  out += `> 协议连接、握手、心跳、ACK、重连细节见 [WebSocket 协议详解](./protocol.md)；业务事件族摘要见 [事件目录](../events.md)。\n\n`
  out += `## 1. 统一事件信封 \`EventEnvelope\`\n\n`
  out += `| 字段 | 类型 | 说明 |\n| --- | --- | --- |\n`
  out += `| \`protocol\` | string | 协议版本，固定 \`aim.v1\` |\n| \`handle\` | string | 平台/连接句柄 |\n| \`seq\` | number | 事件序号 |\n| \`eventId\` | string | 事件唯一 ID（可选） |\n| \`category\` | string | \`im\` / \`rtc\` / \`system\` |\n| \`type\` | string | 事件名（本页清单） |\n| \`key\` | string | 关联键；有通话时为 CallID |\n| \`at\` | number | 事件时间戳 |\n| \`accountId\` | string | 账号 ID（可选） |\n| \`conversationId\` | string | 会话 ID（可选） |\n| \`clientMsgID\` | string | 客户端消息 ID（可选） |\n| \`serverMsgID\` | string | 服务端消息 ID（可选） |\n| \`correlationId\` | string | 关联 ID（可选） |\n| \`error\` | object | ErrorInfo（可选） |\n| \`payload\` | any | 业务载荷（可选，JSON） |\n\n`
  out += `## 2. 事件总览（按类别）\n\n`
  for (const [id, title] of categories) {
    const list = byCat.get(id)
    if (!list.length) continue
    out += `### ${title}（${list.length}）\n\n`
    out += list.map((ev) => `[\`${ev}\`](#${ev.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()})`).join(' · ') + '\n\n'
  }
  out += `## 3. 逐事件说明\n\n`
  for (const [id, title] of categories) {
    const list = byCat.get(id)
    if (!list.length) continue
    out += `## ${title}\n\n`
    for (const ev of list) {
      const anchor = ev.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()
      out += `<a id="${anchor}"></a>\n\n### \`${ev}\`\n\n`
      out += `| 字段 | 说明 |\n| --- | --- |\n`
      out += `| 事件名称 | \`${ev}\` |\n`
      out += `| 方向 | Server → Client（SDK 统一事件；客户端上行见 WS 请求帧） |\n`
      out += `| 触发条件 | ${triggerFor(ev).replace(/\|/g, '\\|')} |\n`
      out += `| Payload | ${payloadFor(ev).replace(/\|/g, '\\|')} |\n`
      out += `| SDK 事件监听器 | ${listenerFor(ev).replace(/\|/g, '\\|')} |\n`
      out += `| 处理建议 | ${handlingFor(ev).replace(/\|/g, '\\|')} |\n`
      out += `| 测试证据 | ${testFor(ev).replace(/\|/g, '\\|')} |\n\n`
    }
  }
  out += `## 4. 重点事件：\`rtc.group.token.expiring\`\n\n`
  out += `- 名称一致性：统一协议事件名 \`rtc.group.token.expiring\`；SDK 本地常量 \`rtc/group.go\` 为 \`group.token.expiring\`，桥接层必须补齐 \`rtc.\` 前缀；服务端事件族按 \`rtc.group.*\` 对齐。\n`
  out += `- Payload 为 \`rtc.GroupEvent\`，关键字段含 \`CallID\`、\`GroupID\`、\`UserID\`、\`DeviceID\`、\`TokenExpiresAt\`、\`Reason=token_expiring\` 等（详见 [事件目录 §2.1](../events.md)）。\n`
  out += `- 处理：收到后调用 \`POST /rtc/get_token\`（见 [RTC API](../rest/rtc.md)）换取新 LiveKit Token，再用新 Token 重连媒体，不重呼。\n`
  out += `- 验证：单元测试 \`rtc/phase5_events_test.go\` 与统一事件审计 \`bindings/unified/event_audit_test.go\`；端到端抓包 **NOT_VERIFIED**。\n\n`
  out += `## 5. 相关文档\n\n[WebSocket 协议详解](./protocol.md) · [事件目录](../events.md) · [SDK 事件监听](/sdk/event-listeners) · [WebSocket Demo](/examples/)\n`
  return out
}

const target = path.join(docsRoot, 'api', 'websocket', 'events.md')
if (checkOnly) {
  if (!fs.existsSync(target)) { console.error('缺少 events.md'); process.exit(1) }
  const text = read(target)
  const missing = events.filter((ev) => !text.includes('`' + ev + '`'))
  if (missing.length) { console.error('事件页面缺少事件: ' + missing.join(', ')); process.exit(1) }
  console.log(`[generate-websocket-events] --check OK（${events.length} 个事件）`)
  process.exit(0)
}
fs.mkdirSync(path.dirname(target), { recursive: true })
fs.writeFileSync(target, render())
console.log(JSON.stringify({ sdkCommit, totalEvents: events.length, categories: Object.fromEntries(categories.map(([id]) => [id, byCatCount(id)])) }, null, 2))
function byCatCount(id) { return events.filter((ev) => categoryOf(ev).id === id).length }