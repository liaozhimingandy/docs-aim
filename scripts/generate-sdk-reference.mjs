#!/usr/bin/env node
/**
 * 从 aim-core-sdk 源码生成 SDK API 参考：
 * - docs/sdk/api-reference.md（165 个 p7b golden 公开方法逐条说明）
 * - docs/sdk/platforms.md（Android/iOS/Web 平台公开能力与跨平台对照）
 * - docs/sdk/unified-api.md（跨平台统一方法目录）
 *
 * 用法：node scripts/generate-sdk-reference.mjs [--sdk <aim-core-sdk path>] [--check]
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
let sdkVersion = 'UNKNOWN'
try { sdkVersion = read(path.join(sdkRoot, 'version', 'version')).trim() } catch {}
const goldenPath = path.join(sdkRoot, 'aim_sdk', 'testdata', 'p7b_public_api.golden.txt')
if (!fs.existsSync(goldenPath)) { console.error(`未找到 SDK golden: ${goldenPath}`); process.exit(1) }
const golden = read(goldenPath).split(/\r?\n/).map((l) => l.trim()).filter(Boolean)

function walk(dir, pred, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(full, pred, out)
    else if (pred(full, ent.name)) out.push(full)
  }
  return out
}

// 解析方法签名
function parseSignature(line) {
  const m = /^(\w+)\s+func\((.*)\)\s*(.*)$/.exec(line)
  if (!m) return { name: line.split(' ')[0], raw: line, params: [], returns: '' }
  const [, name, rawParams, returns] = m
  const segments = []
  let depth = 0, cur = ''
  for (const ch of rawParams) {
    if (('{[(<'.includes(ch))) depth++
    else if (('}])>'.includes(ch))) depth--
    if (ch === ',' && depth === 0) { segments.push(cur.trim()); cur = '' } else cur += ch
  }
  if (cur.trim()) segments.push(cur.trim())
  const params = []
  let pending = []
  for (const seg of segments) {
    if (!seg) continue
    // 形如 text, messageEntityList string：前一个段没有类型，类型由后一个段给出
    const sp = seg.lastIndexOf(' ')
    if (sp < 0) {
      pending.push({ name: seg, type: '' })
      continue
    }
    const namePart = seg.slice(0, sp).trim()
    const typePart = seg.slice(sp + 1).trim()
    for (const p of pending) { params.push({ name: p.name, type: typePart }); pending = [] }
    params.push({ name: namePart, type: typePart })
  }
  for (const p of pending) params.push({ name: p.name, type: 'string' })
  return { name, raw: line, params, returns: returns.trim(), hasCallback: params.some((p) => p.type === 'aim_sdk_callback.Base' || p.type === 'aim_sdk_callback.SendMsgCallBack' || p.type === 'aim_sdk_callback.UploadFileCallback') }
}

// 解析源码中的方法位置
const sdkFiles = walk(path.join(sdkRoot, 'aim_sdk'), (f, n) => n.endsWith('.go') && !n.endsWith('_test.go'))
const sourceMap = new Map()
for (const full of sdkFiles) {
  const src = read(full)
  const lines = src.split(/\r?\n/)
  for (let i = 0; i < lines.length; i++) {
    const m = /^func\s+(\w+)\s*\(/.exec(lines[i])
    if (m && !sourceMap.has(m[1])) sourceMap.set(m[1], { file: path.relative(sdkRoot, full).replace(/\\/g, '/'), line: i + 1 })
  }
}
const testFiles = walk(sdkRoot, (f, n) => n.endsWith('_test.go')).map((f) => ({ rel: path.relative(sdkRoot, f).replace(/\\/g, '/'), text: read(f) }))
function testRefs(name) {
  const hits = []
  for (const tf of testFiles) {
    if (tf.text.includes(name)) hits.push(tf.rel)
    if (hits.length >= 2) break
  }
  return hits
}

// 统一协议方法/事件
const protoText = read(path.join(sdkRoot, 'bindings', 'unified', 'protocol.go'))
function extractStringList(fnName) {
  const re = new RegExp(`func\\s+${fnName}\\s*\\(\\)\\s*\\[\\]string\\s*\\{([\\s\\S]*?)\\n\\}`)
  const m = re.exec(protoText)
  if (!m) return []
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])
}
const unifiedMethods = extractStringList('MethodNames')
const unifiedEvents = extractStringList('EventNames')

// 平台公开方法源
const ktSrc = read(path.join(sdkRoot, 'platforms', 'android', 'aim-sdk', 'src', 'main', 'java', 'im', 'aim', 'sdk', 'AIMClient.kt'))
const swiftSrc = read(path.join(sdkRoot, 'platforms', 'ios', 'Sources', 'AIMSDK', 'AIMClient.swift'))
const webSrc = read(path.join(sdkRoot, 'packages', 'web', 'src', 'client.ts'))

function extractTsMethods(src) {
  const map = new Map()
  const starts = [...src.matchAll(/^(export (?:class|interface)) (\w+)/gm)].map((m) => ({ index: m.index, header: m[1], name: m[2] }))
  for (let i = 0; i < starts.length; i++) {
    const st = starts[i]
    if (st.header !== 'export class') continue
    const end = i + 1 < starts.length ? starts[i + 1].index : src.length
    const block = src.slice(st.index, end)
    const methods = []
    for (const mm of block.matchAll(/^\s*(?:async )?([a-zA-Z_]\w*)(?:<[^>]+>)?\([^)]*\)\s*[:{]/gm)) {
      if (mm[1] !== 'constructor' && !methods.includes(mm[1])) methods.push(mm[1])
    }
    map.set(st.name, methods)
  }
  return map
}
const webMethods = extractTsMethods(webSrc)
function extractKtMethods(src) {
  const map = new Map()
  const starts = [...src.matchAll(/^(?:class|object) (\w+)/gm)].map((m) => ({ index: m.index, name: m[1] }))
  for (let i = 0; i < starts.length; i++) {
    const st = starts[i]
    const end = i + 1 < starts.length ? starts[i + 1].index : src.length
    const block = src.slice(st.index, end)
    const methods = []
    for (const mm of block.matchAll(/^\s*(?:suspend )?fun ([a-zA-Z_]\w*)\(/gm)) {
      if (!methods.includes(mm[1])) methods.push(mm[1])
    }
    map.set(st.name, methods)
  }
  return map
}
const ktMethods = extractKtMethods(ktSrc)

// 平台支持（核心能力人工核对表；未核对的标 NOT_VERIFIED，不虚构）
const platformSupport = {
  InitSDK: { android: 'AIMClient.create(config)（伴生对象）', ios: 'AIMClient(config:) async throws', web: 'new AIMClient(options) + initialize()' },
  Login: { android: 'AIMClient.login(userID, token)', ios: 'AIMClient.login(userID:token:)', web: 'AIMClient.login(options: LoginOptions)' },
  Logout: { android: 'AIMClient.logout()', ios: 'AIMClient.logout()', web: 'AIMClient.logout()' },
  GetLoginStatus: { android: 'AIMClient.status()', ios: 'AIMClient.status()', web: 'AIMClient.status()' },
  GetSdkVersion: { android: 'AIMProtocol（协议版本常量）/ 未见同名方法', ios: 'AIMProtocol（协议版本常量）/ 未见同名方法', web: 'AIMProtocol（协议版本常量）/ 未见同名方法' },
  SendMessage: { android: 'ImApi.sendMessage(...)', ios: 'im.sendMessage(...)', web: 'IMAPI.sendMessage(...)' },
  SendMessageNotOss: { android: 'ImApi.sendMessage(...)（是否走 OSS 由平台封装决定）', ios: 'im.invoke("im.sendMessage", ...)', web: 'IMAPI.sendMessage(...)' },
  GetConversationListSplit: { android: 'ImApi.conversations()', ios: 'im.conversations()', web: 'IMAPI.conversations()' },
  GetAllConversationList: { android: 'ImApi.conversations()', ios: 'im.conversations()', web: 'IMAPI.conversations()' },
  GetFriendList: { android: 'ImApi.friends()', ios: 'im.friends()', web: 'IMAPI.friends()' },
  AddFriend: { android: 'ImApi.addFriend(toUserID, reqMsg)', ios: 'im.addFriend(toUserID:reqMsg:)', web: 'IMAPI.addFriend(toUserID, reqMsg)' },
  CreateGroup: { android: 'ImApi.createGroup(groupName, memberUserIDs)', ios: 'im.createGroup(groupName:memberUserIDs:)', web: 'IMAPI.createGroup(groupName, memberUserIDs)' },
  RevokeMessage: { android: 'ImApi.revokeMessage(conversationID, clientMsgID)', ios: 'im.revokeMessage(conversationID:clientMsgID:)', web: 'IMAPI.revokeMessage(conversationID, clientMsgID)' },
  MarkConversationMessageAsRead: { android: 'ImApi.markConversationRead(conversationID)', ios: 'im.markConversationRead(conversationID:)', web: 'IMAPI.markConversationRead(conversationID)' },
  UploadFile: { android: 'ImApi.uploadFile(...)', ios: 'NOT_VERIFIED（平台层未核对）', web: 'NOT_VERIFIED（平台层未核对）' },
  SetConversation: { android: 'ImApi.setConversation(...)', ios: 'im.setConversation(...)', web: 'IMAPI.setConversation(...)' },
  SetSelfInfo: { android: 'ImApi.updateSelfInfo(nickname, faceURL, ex)', ios: 'im.updateSelfInfo(nickname:faceURL:ex:)', web: 'IMAPI.updateSelfInfo(nickname, faceURL, ex)' },
  GetSelfUserInfo: { android: 'UserApi.self()', ios: 'user.self()', web: 'IMAPI.self() / UserAPI' },
}

// 分类
const CATEGORY_RULES = [
  { id: 'init', title: '初始化与生命周期', desc: 'SDK 初始化、反初始化、版本与通用调用入口。', test: (n) => /^(InitSDK|UnInitSDK|GetSdkVersion|CheckResourceLoad|NewLoginMgr|MethodKind|Invoke)$/.test(n) },
  { id: 'auth', title: '登录认证与连接管理', desc: '登录、登出、登录状态、网络与后台状态、推送 Token。', test: (n) => /^(Login|Logout|GetLoginStatus|GetLoginUserID|UpdateFcmToken|NetworkStatusChanged|SetAppBackgroundStatus|SetAppBadge)$/.test(n) },
  { id: 'user', title: '用户资料与在线状态', desc: '个人资料、用户查询、用户名、订阅在线状态、用户命令、输入状态。', test: (n) => /User|SelfInfo|Subscribe|UserStatus|UserCommand|InputStates|TypingStatus/.test(n) && !/Official/.test(n) && !/Group/.test(n) },
  { id: 'friend', title: '好友与黑名单', desc: '好友申请、好友列表与检索、备注更新、黑名单。', test: (n) => /Friend|Black/.test(n) && !/Group|Official/.test(n) },
  { id: 'group', title: '群组管理', desc: '群创建、群资料、成员管理、禁言、申请、转让群主。', test: (n) => /Group/.test(n) && !/Official/.test(n) },
  { id: 'conversation', title: '会话管理', desc: '会话查询、置顶/免打扰、草稿、清空、隐藏、已读。', test: (n) => /Conversation/.test(n) && !/Official|Ephemeral/.test(n) },
  { id: 'message-create', title: '消息构造（本地创建）', desc: '创建文本、图片、语音、视频、文件、位置、卡片、引用、转发、合并、@ 等消息体。', test: (n) => /^Create/.test(n) && !/Official/.test(n) },
  { id: 'message-send', title: '消息发送、撤回与删除', desc: '发送消息、本地插入消息、撤回、删除、会话已读。', test: (n) => /^(SendMessage|SendMessageNotOss|Insert.*Message|RevokeMessage|DeleteMessage|DeleteAllMsg|Mark.*Msg|MarkAllConversation)/.test(n) },
  { id: 'message-history', title: '消息历史与搜索', desc: '历史消息、消息检索、会话搜索、消息生命周期、消息本地扩展。', test: (n) => /History|FindMessageList|SearchLocalMessages|SearchConversation|MessageLifecycle|SetMessageLocalEx|SetMessageKvInfo|SearchLocal/.test(n) },
  { id: 'ephemeral', title: '阅后即焚', desc: '阅后即焚策略、发送、打开、已读上报、状态查询与对账。', test: (n) => /Ephemeral|ViewOnce/.test(n) },
  { id: 'file', title: '文件与日志上传', desc: '文件上传与调试日志上报。', test: (n) => /^(UploadFile|UploadLogs|Logs)$/.test(n) },
  { id: 'official', title: '官方账号', desc: '官方账号列表/详情、关注、消息、内容、广播与通知策略。', test: (n) => /Official/.test(n) },
  { id: 'privacy', title: '隐私与陌生人消息', desc: '陌生人消息策略、请求列表与处理。', test: (n) => /Stranger/.test(n) },
  { id: 'listener', title: '事件监听器注册', desc: '连接、好友、群组、会话、高级消息、批量消息、用户、业务消息、阅后即焚监听器。', test: (n) => /^Set.*Listener$/.test(n) },
  { id: 'other', title: '其他公开能力', desc: '未归入以上分类的公开方法。', test: () => true },
]

const categoryPriority = ['init', 'auth', 'listener', 'official', 'ephemeral', 'friend', 'group', 'conversation', 'user', 'message-create', 'message-send', 'message-history', 'file', 'privacy', 'other']
CATEGORY_RULES.sort((a, b) => categoryPriority.indexOf(a.id) - categoryPriority.indexOf(b.id))
const methods = golden.map((line, idx) => {
  const sig = parseSignature(line)
  const cat = CATEGORY_RULES.find((c) => c.test(sig.name))
  const loc = sourceMap.get(sig.name)
  const refs = testRefs(sig.name)
  const sup = platformSupport[sig.name]
  return { ...sig, index: idx + 1, category: cat, loc, refs, sup }
})
const byCategory = new Map(CATEGORY_RULES.map((c) => [c.id, []]))
for (const m of methods) byCategory.get(m.category.id).push(m)

function esc(s) { return String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ') }
function placeholderFor(p) {
  if (p.type.includes('callback')) return 'cb'
  if (/operationID/.test(p.name)) return '"op-1"'
  if (p.type === 'string') return '""'
  if (/^int|^uint/.test(p.type)) return '0'
  if (p.type === 'bool') return 'false'
  if (p.type.startsWith('*')) return 'nil'
  return '/* 按类型传入 */'
}
function exampleFor(m) {
  const args = m.params.map((p) => {
    if (p.name === 'operationID') return '"op-1"'
    if (p.type.includes('callback')) return p.type.includes('SendMsgCallBack') ? 'sendCb' : 'cb'
    if (p.type === 'aim_sdk_callback.OnConnListener') return 'connListener'
    if (p.type === 'string') return '""'
    if (p.type === 'bool') return 'false'
    if (/^int|^uint/.test(p.type)) return '0'
    if (p.type.startsWith('*')) return 'nil'
    return ''
  }).join(', ')
  if (m.returns && m.returns !== 'error') return `result := sdk.${m.name}(${args})`
  if (m.hasCallback) return `sdk.${m.name}(${args})`
  if (m.returns === 'error') return `if err := sdk.${m.name}(${args}); err != nil {\n\tlog.Printf("${m.name} failed: %v", err)\n}`
  return `sdk.${m.name}(${args})`
}
const eventImpact = {
  init: '初始化成功/失败通过 `OnConnListener` 回调与 SDK 生命周期状态体现；关闭前调用 `UnInitSDK`。',
  auth: '登录态变化影响连接；连接事件由 `OnConnListener`（连接/踢线/Token 过期/无效）通知。',
  user: '可能触发 `OnUserListener` 事件（在线状态、资料/命令变更）；以实际事件契约为准。',
  friend: '触发 `OnFriendshipListener` 对应回调（好友申请、好友增删改、黑名单）。',
  group: '触发 `OnGroupListener` 对应回调（入群、成员变更、群资料、群解散、申请）。',
  conversation: '触发 `OnConversationListener`（同步开始/完成/失败、会话新增/变化、未读变化）。',
  'message-create': '仅构造本地消息体，不发送、不触发网络或事件。',
  'message-send': '发送结果通过包裹的 `SendMsgCallBack` 的 OnSuccess/OnError/OnProgress 通知；接收方由事件监听器收到消息。',
  'message-history': '只读本地/服务端历史与搜索，不改变连接状态。',
  ephemeral: '阅后即焚生命周期由 `OnEphemeralListener` 通知；消息查看后需按服务端契约上报并清理本地缓存。',
  file: '上传进度通过 `UploadFileCallback` 回报；日志上传不改变 IM 状态。',
  official: '官方账号事件由 `OnUserListener` / 业务监听器或对应通知通道接收；按实际事件回调处理。',
  privacy: '陌生人消息策略/请求为请求-响应调用，不产生主动事件（以服务端推送为准）。',
  listener: '注册后替换对应事件回调；重复注册以最后一次生效（以 Core 实现为准）。',
  other: '按方法语义影响对应模块；事件监听器注册见 `Set*Listener` 方法。',
}

function renderMethod(m) {
  return `<a id="sdk-${m.name.toLowerCase()}"></a>\n\n### ${m.index}. \`${m.name}\`\n\n` +
    `| 字段 | 内容 |\n| --- | --- |\n` +
    `| 所属接口/类 | Go SDK Core 包级公开函数 \`aim_sdk.${m.name}\` |\n` +
    `| 签名 | \`${esc(m.raw)}\` |\n` +
    `| 返回类型 | \`${esc(m.returns || '无返回值')}\` |\n` +
    `| 异步形式 | ${m.hasCallback ? 'Callback：\`aim_sdk_callback.Base\`（\`OnError(errCode, errMsg)\` / \`OnSuccess(data string)\`）' : (m.returns === 'error' ? '同步返回 `error`' : '同步返回')} |\n` +
    `| 错误处理 | ${m.hasCallback ? '回调 `OnError(errCode int32, errMsg string)`；错误码见 [错误码文档](/api/errors) 与 `bindings/unified/protocol.go` 统一错误码' : (m.returns === 'error' ? '直接返回 Go error；由调用方检查并记录' : '无 callback/error（字符串消息体或同步查询）')} |\n` +
    `| 事件影响 | ${esc(eventImpact[m.category.id] || eventImpact.other)} |\n` +
    `| 平台支持 | Android: ${esc(m.sup?.android || 'NOT_VERIFIED（未在平台封装中核对）')}；iOS: ${esc(m.sup?.ios || 'NOT_VERIFIED（未在平台封装中核对）')}；Web: ${esc(m.sup?.web || 'NOT_VERIFIED（未在平台封装中核对）')} |\n` +
    `| 源码位置 | ${m.loc ? `\`${m.loc.file}:${m.loc.line}\`` : 'NOT_VERIFIED（未在 aim_sdk/*.go 中定位到同名顶层函数）'} |\n` +
    `| 测试位置 | ${m.refs.length ? m.refs.map((r) => `\`${r}\``).join('、') : `\`aim_sdk/testdata/p7b_public_api.golden.txt\`（签名快照）`} |\n\n` +
    `**参数**\n\n` +
    (m.params.length ? '| 参数 | 类型 | 说明 |\n| --- | --- | --- |\n' + m.params.map((p) => `| \`${esc(p.name)}\` | \`${esc(p.type || '未解析')}\` | ${p.name === 'operationID' ? '操作 ID，用于关联回调' : p.type.includes('callback') ? '回调接口实现' : '按 golden 签名传入'} |`).join('\n') : '无参数。') + '\n\n' +
    `**最小调用示例（ILLUSTRATIVE）**\n\n\`\`\`go\n// Demo 等级：ILLUSTRATIVE（按真实签名构造，未独立运行）\n${exampleFor(m)}\n\`\`\`\n\n` +
    `**使用条件与说明**：需在 \`InitSDK\` 成功后调用；异步方法必须提供实现 \`aim_sdk_callback.Base\` 的回调对象。未核实参数业务语义处不在此编造，请结合源码位置与 proto 定义核对。\n\n---\n\n`
}

function frontmatter(title, desc, extra = '') {
  return `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(desc)}\nstatus: IMPLEMENTED\nsource:\n  repository: aim-core-sdk\n  path: "aim_sdk/testdata/p7b_public_api.golden.txt, aim_sdk/*.go, bindings/unified/protocol.go, platforms/{android,ios}, packages/web"\n  commit: ${sdkCommit}\nlastVerified: 2026-12-29\ngenerated: true\ngenerator: scripts/generate-sdk-reference.mjs${extra}\n---\n\n`
}

function renderApiReference() {
  let out = frontmatter('SDK Core 公开 API 参考（165 方法逐条）', `AIM Core SDK 165 个公开方法逐条参考（依据 p7b golden 与源码）`)
  out += `# SDK Core 公开 API 参考\n\n`
  out += `> 本页由 \`scripts/generate-sdk-reference.mjs\` 从 \`aim_sdk/testdata/p7b_public_api.golden.txt\`（**${golden.length}** 个公开方法，**${golden.length}** 条已逐条生成）与 \`aim_sdk/*.go\` 源码生成，\`generated: true\`。\n`
  out += `> SDK 版本：\`${sdkVersion}\`；源码 Commit：\`${sdkCommit}\`；生成日期：2026-12-29。\n`
  out += `> 签名与源码位置为自动提取；参数业务语义与回调行为以源码和测试为准，示例统一标注 **ILLUSTRATIVE**。\n\n`
  out += `## 口径说明\n\n`
  out += `- 公开 API 口径：\`p7b_public_api.golden.txt\` **${golden.length}** 个；\`p7b_invoke_registry.golden.txt\` 对应统一协议调用面，见 [统一协议方法表](./unified-api.md)。\n`
  out += `- 异步形式：\`func(callback aim_sdk_callback.Base, operationID string, ...)\` 为回调式；其余为同步返回。\n`
  out += `- 错误处理：回调式调用失败走 \`Base.OnError(errCode, errMsg)\`；同步返回 \`error\` 的方法直接检查 error。\n`
  out += `- 跨平台真实方法名对照见 [平台 API 与跨平台对照](./platforms.md)；未核对的方法不得视为平台已实现。\n`
  out += `- SDK 测试证据与事件一致性：\`bindings/unified/protocol_test.go\`、\`bindings/unified/event_audit_test.go\`、\`aim_sdk/testdata/p7b_*\`。\n\n`
  out += `## 方法索引（按业务分组）\n\n`
  for (const c of CATEGORY_RULES) {
    const list = byCategory.get(c.id)
    if (!list.length) continue
    out += `### ${c.title}（${list.length}）\n\n`
    out += list.map((m) => `[\`${m.name}\`](#sdk-${m.name.toLowerCase()})`).join(' · ') + '\n\n'
  }
  out += `## 逐方法参考\n\n`
  for (const c of CATEGORY_RULES) {
    const list = byCategory.get(c.id)
    if (!list.length) continue
    out += `## ${c.title}\n\n${c.desc}\n\n`
    for (const m of list) out += renderMethod(m)
  }
  return out
}

function renderPlatforms() {
  const ktSummary = [...ktMethods.entries()].map(([c, ms]) => `- \`${c}\`: ${ms.map((x) => `\`${x}\``).join('、')}`).join('\n')
  const webSummary = [...webMethods.entries()].map(([c, ms]) => `- \`${c}\`: ${ms.map((x) => `\`${x}\``).join('、')}`).join('\n')
  const swiftSummary = [
    '- `AIMClient`: `init(config:)`, `login(userID:token:)`, `setToken(_:expiresAt:)`, `logout()`, `status()`, `close()`, `events()`, `on(_:_:)`, `self()` 等；',
    '- 命名空间：`auth`、`im`、`rtc`、`group`、`user`、`media`、`util`、`qr`、`device`；',
    '- `im`: `sendText`、`history(conversationID:startClientMsgID:count:)`、`addReaction`、`removeReaction`、`listReactions`、`conversations`、`friends`、`groups`、`searchMessages`、`searchConversations`、`unreadSummary`、`invoke(_:argsJSON:)` 等；',
    '- `rtc`: `startCall`、`acceptCall`、`rejectCall`、`cancelCall`、`endCall`、`state`、`activeCall`、`participants`、`incomingCalls`，媒体控制见 `media`；',
  ].join('\n')
  let out = frontmatter('SDK 平台 API 与跨平台对照', 'Android Kotlin / iOS Swift / Web TypeScript 实际公开 API 与跨平台能力映射')
  out += `# SDK 平台 API 与跨平台对照\n\n`
  out += `> 依据 \`platforms/android/aim-sdk/.../AIMClient.kt\`、\`platforms/ios/Sources/AIMSDK/AIMClient.swift\`、\`packages/web/src/client.ts\` 当前源码整理（Commit \`${sdkCommit}\`，SDK 版本 \`${sdkVersion}\`）。未在源码中确认的映射标 \`NOT_VERIFIED\`，不虚构平台方法。\n\n`
  out += `## 核心能力跨平台对照\n\n| 业务能力 | SDK Core（Go） | Android（Kotlin） | iOS（Swift） | Web（TypeScript） |\n| --- | --- | --- | --- | --- |\n`
  const rows = [
    ['初始化', '`InitSDK`', '`AIMClient.create(config)`', '`AIMClient(config:)`', '`new AIMClient(options)` + `initialize()`'],
    ['登录', '`Login`', '`AIMClient.login(userID, token)`', '`AIMClient.login(userID:token:)`', '`AIMClient.login(options)`'],
    ['登出', '`Logout`', '`AIMClient.logout()`', '`AIMClient.logout()`', '`AIMClient.logout()`'],
    ['发送消息', '`CreateTextMessage` + `SendMessage`', '`ImApi.sendText` / `ImApi.sendMessage`', '`im.sendText` / `im.sendMessage`', '`IMAPI.sendText` / `IMAPI.sendMessage`'],
    ['获取会话', '`GetAllConversationList` / `GetConversationListSplit`', '`ImApi.conversations()`', '`im.conversations()`', '`IMAPI.conversations()`'],
    ['历史消息', '`GetAdvancedHistoryMessageList`', '`ImApi.history(...)`', '`im.history(conversationID:startClientMsgID:count:)`', '`IMAPI.history(...)`'],
    ['添加好友', '`AddFriend`', '`ImApi.addFriend(toUserID, reqMsg)`', '`im.addFriend(toUserID:reqMsg:)`', '`IMAPI.addFriend(toUserID, reqMsg)`'],
    ['获取好友', '`GetFriendList`', '`ImApi.friends()`', '`im.friends()`', '`IMAPI.friends()`'],
    ['创建群组', '`CreateGroup`', '`ImApi.createGroup(...)`', '`im.createGroup(...)`', '`IMAPI.createGroup(...)`'],
    ['Reaction', '统一协议 `im.addReaction` / `im.removeReaction` / `im.reactionList`（Go golden 无同名导出）', '`ImApi.addReaction` / `ImApi.removeReaction` / `ImApi.listReactions`', '`im.addReaction` / `im.removeReaction` / `im.listReactions`', '统一协议 `invoke("im.addReaction", ...)`（Web 顶层未看到同名封装，NOT_VERIFIED）'],
    ['RTC 单聊呼叫', '统一协议 `rtc.startCall` 等（Go golden 未导出）', '`RtcApi.startCall` / `acceptCall` / `rejectCall` / `cancelCall` / `endCall`', '`rtc.startCall` / `acceptCall` / `rejectCall` / `cancelCall` / `endCall`', '`RTCAPI.startCall` / `acceptCall` / `rejectCall` / `cancelCall` / `endCall`'],
    ['RTC 群通话', '统一协议 `rtc.group.*`', '`GroupApi.start` / `join` / `leave` / `end` / `state` 等', '`group.start` / `join` / `leave` / `end` / `state` 等', '`GroupCallAPI.start` / `join` / `leave` / `end` / `state` 等'],
    ['音视频设备控制', '统一协议 `rtc.media.*`', '`MediaApi.microphone` / `camera` / `speaker` / `switchCamera` / `videoQuality` / `state`', '`media.microphone` / `camera` / `speaker` / `switchCamera` / `videoQuality` / `state`', '`MediaAPI.microphone` / `camera` / `speaker` / `switchCamera` / `videoQuality` / `state`'],
    ['官方账号', '`GetOfficialAccount`、`ListOfficialAccounts`、`FollowOfficialAccount`、`SendOfficialMessage` 等真实导出', '未在 Android 平台层看到对应公共封装（NOT_VERIFIED）', '未在 iOS 平台层看到对应公共封装（NOT_VERIFIED）', '未在 Web 平台层看到对应公共封装（NOT_VERIFIED）'],
    ['阅后即焚', '`SendEphemeralMessage`、`SetEphemeralPolicy`、`GetEphemeralPolicy`、`OpenViewOnce`、`ReportEphemeralRead` 等', '未在 Android 平台层看到对应公共封装（NOT_VERIFIED）', '未在 iOS 平台层看到对应公共封装（NOT_VERIFIED）', '未在 Web 平台层看到对应公共封装（NOT_VERIFIED）'],
    ['表情与贴纸', 'Go golden 无贴纸导出方法；贴纸走 REST/SDK 平台文件能力（见 [表情与贴纸](/api/rest/sticker)）', '未在 Android 平台层看到贴纸专用方法（NOT_VERIFIED）', '未在 iOS 平台层看到贴纸专用方法（NOT_VERIFIED）', '未在 Web 平台层看到贴纸专用方法（NOT_VERIFIED）'],
    ['事件监听', '`SetAdvancedMsgListener` / `SetFriendListener` / `SetGroupListener` / `SetConversationListener` / `SetUserListener` 等', '`AIMClient.events(): Flow<AIMEvent>` / `installLifecycle`', '`events() -> AsyncStream<AIMEvent>` / `on(_:_:)`', '`AIMClient.bindPageLifecycle()` / 事件总线（见 `packages/web/src/events.ts`）'],
  ]
  out += rows.map((r) => `| ${r.join(' | ')} |`).join('\n') + '\n\n'
  out += `> 命名不同但功能一致时按“核心能力”行对齐；表中没有出现的平台方法不表示已完成，统一标记 NOT_VERIFIED。\n\n`
  out += `## Android Kotlin 实际公开 API 摘要\n\n来源：\`platforms/android/aim-sdk/src/main/java/im/aim/sdk/AIMClient.kt\`。\n\n${ktSummary}\n\n`
  out += `## iOS Swift 实际公开 API 摘要\n\n来源：\`platforms/ios/Sources/AIMSDK/AIMClient.swift\`。\n\n${swiftSummary}\n\n`
  out += `## Web TypeScript 实际公开 API 摘要\n\n来源：\`packages/web/src/client.ts\`。\n\n${webSummary}\n\n`
  out += `## 平台示例位置\n\n- Android Kotlin 示例：[\`examples/android/LoginExample.kt\`](https://github.com/liaozhimingandy/docs-aim/blob/main/examples/android/LoginExample.kt)（以仓库实际路径为准）\n- iOS Swift 示例：\`examples/ios/LoginExample.swift\`\n- Web TypeScript 示例：\`examples/web/login-example.ts\`\n- 完整流程说明：[完整业务 Demo](/examples/)\n`
  return out
}

function renderUnified() {
  const groups = new Map()
  const groupOf = (name) => name.split('.')[0] + '.' + (name.split('.')[1] || '')
  for (const m of unifiedMethods) {
    const key = m.split('.')[0]
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(m)
  }
  let out = frontmatter('SDK 统一协议方法表', '跨平台统一协议 aim.v1 的 MethodNames 清单（用于 Android/iOS/Web 桥接 invoke）')
  out += `# SDK 统一协议方法表\n\n`
  out += `> 来源：\`aim-core-sdk/bindings/unified/protocol.go\` 的 \`MethodNames()\`，共 **${unifiedMethods.length}** 个统一方法（协议版本 \`aim.v1\`）；Commit \`${sdkCommit}\`。\n`
  out += `> 平台层通过统一方法名调用 Core；Go SDK Core 传统公开 API 见 [SDK Core 公开 API 参考](./api-reference.md)。两者不是同一套命名，不能把 REST 路径当作方法名。\n\n`
  for (const [prefix, list] of groups) {
    out += `## ${prefix}\n\n| 统一方法 | 说明 |\n| --- | --- |\n`
    for (const m of list) {
      const desc = {
        'client.status': '查询客户端/SDK 状态', 'client.close': '关闭客户端释放资源',
        'auth.login': '登录', 'auth.logout': '登出', 'auth.setToken': '设置 AIM Token',
        'im.sendMessage': '发送消息', 'im.history': '拉取历史消息', 'im.conversations': '获取会话列表',
        'im.friends': '获取好友列表', 'im.groups': '获取群组列表', 'im.addReaction': '添加消息 Reaction',
        'im.removeReaction': '删除消息 Reaction', 'im.reactionList': '查询消息 Reaction',
        'rtc.startCall': '发起单聊通话', 'rtc.acceptCall': '接听单聊通话', 'rtc.endCall': '结束通话',
        'rtc.group.start': '发起群通话', 'rtc.group.join': '加入群通话', 'rtc.group.end': '结束群通话',
      }[m] || '统一协议方法（详见 protocol.go 与平台实现）'
      out += `| \`${m}\` | ${esc(desc)} |\n`
    }
    out += '\n'
  }
  return out
}

if (checkOnly) {
  for (const p of ['api-reference.md', 'platforms.md', 'unified-api.md']) {
    const full = path.join(docsRoot, 'sdk', p)
    if (!fs.existsSync(full)) { console.error(`缺少 SDK 文档: ${full}`); process.exit(1) }
  }
  const ref = read(path.join(docsRoot, 'sdk', 'api-reference.md'))
  const missing = methods.filter((m) => !ref.includes(`\\\`${m.name}\\\``) && !ref.includes('`' + m.name + '`'))
  if (missing.length) { console.error(`SDK 参考缺少方法: ${missing.map((m) => m.name).join(', ')}`); process.exit(1) }
  console.log(`[generate-sdk-reference] --check OK（${methods.length} 个方法，${unifiedMethods.length} 个统一方法）`)
  process.exit(0)
}
fs.mkdirSync(path.join(docsRoot, 'sdk'), { recursive: true })
fs.writeFileSync(path.join(docsRoot, 'sdk', 'api-reference.md'), renderApiReference())
fs.writeFileSync(path.join(docsRoot, 'sdk', 'platforms.md'), renderPlatforms())
fs.writeFileSync(path.join(docsRoot, 'sdk', 'unified-api.md'), renderUnified())
console.log(JSON.stringify({ sdkCommit, sdkVersion, goldenMethods: golden.length, unifiedMethods: unifiedMethods.length, unifiedEvents: unifiedEvents.length, missingSource: methods.filter((m) => !m.loc).map((m) => m.name), categories: Object.fromEntries([...byCategory.entries()].map(([k, v]) => [k, v.length])) }, null, 2))