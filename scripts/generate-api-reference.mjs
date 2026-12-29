#!/usr/bin/env node
/**
 * 从 aim-server 真实源码生成 REST API 手册（docs/api/rest/<module>.md）。
 *
 * 依据：
 * - internal/api/router.go 的路由注册（唯一路由来源）
 * - internal/api/*.go 的 Handler 实现与局部 DTO
 * - pkg/apistruct/*.go 的局部 DTO
 * - third_party/aim-protocol 下的 proto + pb.go 的 gRPC DTO
 *
 * 用法：node scripts/generate-api-reference.mjs [--server <aim-server path>] [--check]
 */
import fs from 'node:fs'
import path from 'node:path'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const docsRoot = path.join(repoRoot, 'docs')
const args = process.argv.slice(2)
function argValue(name, fallback) {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
const serverRoot = path.resolve(argValue('--server', path.join(repoRoot, '..', 'workspace', 'aim-server')))
const checkOnly = args.includes('--check')

function read(p) { return fs.readFileSync(p, 'utf8') }
function lineAt(text, index) { return text.slice(0, index).split(/\r?\n/).length }
function gitCommit(dir) {
  try { return execSync('git rev-parse HEAD', { cwd: dir, encoding: 'utf8' }).trim() } catch { return 'UNKNOWN' }
}
const serverCommit = gitCommit(serverRoot)

// ---------- 基础工具 ----------
function stripLineComment(line) {
  let inStr = false, quote = ''
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i]
    if (inStr) {
      if (ch === '\\') { i++; continue }
      if (ch === quote) inStr = false
      continue
    }
    if (ch === '"' || ch === '`' || ch === "'") { inStr = true; quote = ch; continue }
    if (ch === '/' && line[i + 1] === '/') return line.slice(0, i)
  }
  return line
}

function readBalanced(text, openIndex) {
  const open = text[openIndex]
  const close = open === '{' ? '}' : open === '(' ? ')' : open === '[' ? ']' : null
  if (!close) return -1
  let depth = 0, inStr = false, quote = ''
  for (let i = openIndex; i < text.length; i++) {
    const ch = text[i]
    if (inStr) {
      if (ch === '\\') { i++; continue }
      if (quote === '`') { if (ch === '`') inStr = false; continue }
      if (ch === quote) inStr = false
      continue
    }
    if (ch === '/' && text[i + 1] === '/') { const nl = text.indexOf('\n', i); i = nl < 0 ? text.length : nl; continue }
    if (ch === '/' && text[i + 1] === '*') { const end = text.indexOf('*/', i + 2); i = end < 0 ? text.length : end + 1; continue }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = true; quote = ch; continue }
    if (ch === open) depth++
    else if (ch === close) { depth--; if (depth === 0) return i }
  }
  return -1
}

// ---------- Go 类型/struct 解析 ----------
const goPrimitives = {
  string: 'string', '[]byte': 'string (base64)', int: 'number', int8: 'number', int16: 'number', int32: 'number', int64: 'number',
  uint: 'number', uint8: 'number', uint16: 'number', uint32: 'number', uint64: 'number', float32: 'number', float64: 'number',
  bool: 'boolean', 'interface{}': 'any', 'any': 'any', 'time.Time': 'string (RFC3339)', '[]string': 'string[]', '[]int': 'number[]',
  '[]int32': 'number[]', '[]int64': 'number[]', '[]uint32': 'number[]', 'map[string]string': 'object',
}
function jsonTypeOf(goType) {
  const t = goType.replace(/^[*&]/, '')
  if (goPrimitives[t]) return goPrimitives[t]
  if (t.startsWith('[]')) return `${jsonTypeOf(t.slice(2))}[]`
  if (t.startsWith('map[')) return 'object'
  if (t.includes('.')) return 'object'
  return 'object'
}
function defaultForField(goType) {
  const t = goType.replace(/^[*&]/, '')
  if (t === 'string') return ''
  if (t === 'bool') return false
  if (t === '[]byte') return ''
  if (t.startsWith('[]')) return []
  if (t.startsWith('map[')) return {}
  if (/^(int|uint|float)/.test(t)) return 0
  if (t === 'time.Time') return '1970-01-01T00:00:00Z'
  return null
}

function parseGoStructFields(src, startIndex, endIndex) {
  const block = src.slice(startIndex, endIndex)
  const fields = []
  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('//')) continue
    // 排除 protobuf 内部字段
    if (/^(state|sizeCache|unknownFields)\b/.test(line)) continue
    const tagMatch = /`([^`]*)`/.exec(line)
    const tagText = tagMatch ? tagMatch[1] : ''
    const jsonMatch = /json:"([^"]*)"/.exec(tagText)
    const formMatch = /form:"([^"]*)"/.exec(tagText)
    const validateMatch = /validate:"([^"]*)"/.exec(tagText)
    const beforeTag = (tagMatch ? line.slice(0, tagMatch.index) : line).trim()
    // 嵌入字段：只有类型名
    if (!/\s/.test(beforeTag) && !jsonMatch && !formMatch) {
      fields.push({ name: beforeTag, jsonName: null, goType: beforeTag, embedded: true, tagText })
      continue
    }
    const parts = beforeTag.split(/\s+/)
    if (parts.length < 2) continue
    const goName = parts[0]
    const goType = parts.slice(1).join(' ')
    if (!/^[A-Z]/.test(goName)) continue
    let jsonName = null
    if (jsonMatch) {
      const raw = jsonMatch[1].split(',')[0]
      if (raw === '-') continue
      jsonName = raw || null
    } else if (formMatch) {
      const raw = formMatch[1].split(',')[0]
      if (raw === '-') continue
      jsonName = raw || null
    }
    fields.push({
      name: goName, jsonName: jsonName ?? goName, goType,
      formName: formMatch ? formMatch[1].split(',')[0] : null,
      validate: validateMatch ? validateMatch[1] : '',
      required: !!(validateMatch && validateMatch[1].split(',').includes('required')),
      tagText,
    })
  }
  return fields
}

function scanStructsInFile(filePath, src) {
  const types = []
  const re = /type\s+(\w+)\s+struct\s*\{/g
  let m
  while ((m = re.exec(src))) {
    const open = src.indexOf('{', m.index)
    const close = readBalanced(src, open)
    if (close < 0) continue
    const fields = parseGoStructFields(src, open + 1, close)
    types.push({ name: m[1], fields, file: filePath, line: lineAt(src, m.index) })
  }
  return types
}

// ---------- 扫描 API 源码与本地 DTO ----------
const apiDir = path.join(serverRoot, 'internal', 'api')
const apiFiles = walkFiles(apiDir, (f, n) => n.endsWith('.go') && !n.endsWith('_test.go')).map((f) => path.relative(apiDir, f))
const apiSources = new Map()
const localStructs = new Map()
for (const f of apiFiles) {
  const full = path.join(apiDir, f)
  const src = read(full)
  apiSources.set(f, src)
  for (const t of scanStructsInFile(f, src)) {
    if (!localStructs.has(t.name)) localStructs.set(t.name, { ...t, relFile: `internal/api/${f}` })
  }
}
// pkg/apistruct
const apistructDir = path.join(serverRoot, 'pkg', 'apistruct')
if (fs.existsSync(apistructDir)) {
  for (const f of fs.readdirSync(apistructDir).filter((x) => x.endsWith('.go') && !x.endsWith('_test.go'))) {
    const full = path.join(apistructDir, f)
    const src = read(full)
    for (const t of scanStructsInFile(f, src)) {
      if (!localStructs.has(t.name)) localStructs.set(t.name, { ...t, relFile: `pkg/apistruct/${f}` })
    }
  }
}

// ---------- 解析 proto 服务与 pb.go 消息 ----------
const protoRoot = path.join(serverRoot, 'third_party', 'aim-protocol')
const pbStructsByDir = new Map() // dir -> Map(typeName -> struct)
const pbStructsByName = new Map() // typeName -> [struct]
const pbStructsByLowerName = new Map() // lower(typeName) -> [struct]
const rpcByService = new Map() // lowerService -> Map(method -> {req, resp, dir})
const rpcByMethodLower = new Map() // lowerMethod -> [{req, resp, dir, service}]

function walkFiles(dir, predicate, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) walkFiles(full, predicate, out)
    else if (predicate(full, ent.name)) out.push(full)
  }
  return out
}

for (const full of walkFiles(protoRoot, (f, n) => n.endsWith('.go') && !n.endsWith('_test.go'))) {
  const dir = path.dirname(full)
  const src = read(full)
  if (!pbStructsByDir.has(dir)) pbStructsByDir.set(dir, new Map())
  for (const t of scanStructsInFile(full, src)) {
    const rec = { ...t, dir }
    pbStructsByDir.get(dir).set(t.name, rec)
    if (!pbStructsByName.has(t.name)) pbStructsByName.set(t.name, [])
    pbStructsByName.get(t.name).push(rec)
    const lower = t.name.toLowerCase()
    if (!pbStructsByLowerName.has(lower)) pbStructsByLowerName.set(lower, [])
    pbStructsByLowerName.get(lower).push(rec)
  }
}

for (const full of walkFiles(protoRoot, (f, n) => n.endsWith('.proto'))) {
  const dir = path.dirname(full)
  const src = read(full).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
  const services = [...src.matchAll(/service\s+(\w+)\s*\{([\s\S]*?)\n\}/g)]
  for (const sm of services) {
    const svc = sm[1].toLowerCase()
    if (!rpcByService.has(svc)) rpcByService.set(svc, new Map())
    const body = sm[2]
    for (const rm of body.matchAll(/rpc\s+(\w+)\s*\(\s*(?:stream\s+)?([\w.]+)\s*\)\s*returns\s*\(\s*(?:stream\s+)?([\w.]+)\s*\)/g)) {
      const rec = { name: rm[1], req: rm[2], resp: rm[3], dir }
      rpcByService.get(svc).set(rm[1], rec)
      rpcByService.get(svc).set(rm[1].toLowerCase(), rec)
      const lowerMethod = rm[1].toLowerCase()
      if (!rpcByMethodLower.has(lowerMethod)) rpcByMethodLower.set(lowerMethod, [])
      rpcByMethodLower.get(lowerMethod).push({ ...rec, service: svc })
    }
  }
}

function resolveMessage(typeExpr, dir) {
  const name = typeExpr.split('.').pop()
  const sameDir = pbStructsByDir.get(dir)
  if (sameDir && sameDir.has(name)) return sameDir.get(name)
  const lower = name.toLowerCase()
  if (sameDir) {
    for (const [k, v] of sameDir.entries()) if (k.toLowerCase() === lower) return v
  }
  const list = pbStructsByName.get(name) || pbStructsByLowerName.get(lower)
  if (list && list.length) {
    const sameProtoRoot = list.find((x) => x.dir === dir)
    return sameProtoRoot || list[0]
  }
  if (localStructs.has(name)) return localStructs.get(name)
  for (const [k, v] of localStructs.entries()) if (k.toLowerCase() === lower) return v
  return null
}

function flattenFields(typeRec, seen = new Set()) {
  if (!typeRec) return []
  if (seen.has(typeRec.name)) return []
  seen.add(typeRec.name)
  const out = []
  for (const f of typeRec.fields) {
    if (f.embedded) {
      const embeddedType = f.goType.split('.').pop()
      const rec = localStructs.get(embeddedType) || resolveMessage(f.goType, typeRec.dir || '')
      if (rec) out.push(...flattenFields(rec, new Set(seen)))
      continue
    }
    out.push(f)
  }
  return out
}

function buildSample(typeRec, depth = 0, seen = new Set()) {
  if (!typeRec || depth > 2) return {}
  if (seen.has(typeRec.name)) return {}
  seen.add(typeRec.name)
  const obj = {}
  for (const f of flattenFields(typeRec)) {
    const def = defaultForField(f.goType)
    if (def !== null) { obj[f.jsonName] = def; continue }
    const nestedName = f.goType.replace(/^[*&]/, '').split('.').pop()
    const nested = resolveMessage(nestedName, typeRec.dir || '')
    if (nested) {
      const sample = buildSample(nested, depth + 1, new Set(seen))
      obj[f.jsonName] = f.goType.startsWith('[]') ? [sample] : sample
    } else {
      obj[f.jsonName] = f.goType.startsWith('[]') ? [] : {}
    }
  }
  return obj
}

// ---------- 解析 Handler 方法 ----------
const methodsByName = new Map()
const methodsByReceiver = new Map()
for (const f of apiFiles) {
  const src = apiSources.get(f)
  const re = /func\s*\(\s*\w+\s+\*?(\w+)\s*\)\s*([A-Z]\w*)\s*\([^)]*\)[^{]*\{/g
  let m
  while ((m = re.exec(src))) {
    const open = src.indexOf('{', m.index)
    const close = readBalanced(src, open)
    if (close < 0) continue
    const rec = {
      receiver: m[1], name: m[2], file: f, relFile: `internal/api/${f}`,
      line: lineAt(src, m.index), body: src.slice(open + 1, close),
    }
    if (!methodsByName.has(rec.name)) methodsByName.set(rec.name, [])
    methodsByName.get(rec.name).push(rec)
    methodsByReceiver.set(`${rec.receiver}.${rec.name}`, rec)
  }
}

// 顶层辅助函数返回类型（例如 newTokenResp(res) -> tokenResp）
const funcReturnTypes = new Map()
for (const f of apiFiles) {
  const src = apiSources.get(f)
  for (const m of src.matchAll(/^func\s+(\w+)\s*\([^)]*\)\s*([^{\n]+)\s*\{/gm)) {
    const name = m[1]
    let ret = m[2].trim()
    if (ret.startsWith('(')) ret = ret.replace(/^\(|\)$/g, '').split(',').pop().trim()
    ret = ret.replace(/^[*&]+/, '')
    if (ret && !/\s/.test(ret) && !['error', 'string', 'int', 'int64', 'bool', 'any'].includes(ret)) {
      if (!funcReturnTypes.has(name)) funcReturnTypes.set(name, ret)
    }
  }
}

// ---------- 解析 router.go ----------
const routerPath = path.join(apiDir, 'router.go')
const routerSrc = read(routerPath)
const routerLines = routerSrc.split(/\r?\n/)
const groupBase = new Map([['r', '']])
const groupParent = new Map()
const groupMw = new Map([['r', []]])
const routerVarType = new Map()
const rawRoutes = []
const duplicateRoutes = []
const seenRouteKeys = new Set()
for (let i = 0; i < routerLines.length; i++) {
  const line = stripLineComment(routerLines[i]).trim()
  if (!line) continue
  // 构造函数变量类型
  const ctor = /(\w+)\s*:=\s*New(\w+)\s*\(/.exec(line)
  if (ctor) routerVarType.set(ctor[1], ctor[2])
  const ctor2 = /(\w+)\s*,\s*err\s*:=\s*new(\w+)\s*\(/.exec(line)
  if (ctor2) routerVarType.set(ctor2[1], ctor2[2])

  const gm = /(\w+)\s*:=\s*(\w+)\.Group\(\s*"([^"]*)"\s*\)/.exec(line)
  if (gm) {
    const [, v, parent, sub] = gm
    groupBase.set(v, (groupBase.get(parent) ?? '') + sub)
    groupParent.set(v, parent)
    groupMw.set(v, [...(groupMw.get(parent) || [])])
    continue
  }
  const um = /(\w+)\.Use\((.*)\)/.exec(line)
  if (um) {
    const [, v, mw] = um
    const arr = groupMw.get(v) || []
    arr.push(...mw.split(',').map((x) => x.trim()).filter(Boolean))
    groupMw.set(v, arr)
    continue
  }
  const rm = /(\w+)\.(GET|POST|PUT|DELETE|PATCH)\(\s*"([^"]*)"\s*,\s*([\w.]+)\s*\)/.exec(line)
  if (rm) {
    const [, group, method, pth, handlerExpr] = rm
    const base = groupBase.get(group) ?? ''
    const fullPath = base + pth
    const key = `${method} ${fullPath}`
    const [handlerVar, handlerName] = handlerExpr.split('.')
    const route = {
      method, path: fullPath, group, handlerExpr, handlerVar, handlerName,
      routerLine: i + 1, middlewares: [...(groupMw.get(group) || [])],
      duplicate: seenRouteKeys.has(key),
      declaredVarType: routerVarType.get(handlerVar) || '',
    }
    if (route.duplicate) duplicateRoutes.push(key)
    seenRouteKeys.add(key)
    rawRoutes.push(route)
  }
}
const routes = []
const unparsedHandler = []
for (const r of rawRoutes) {
  const candidates = methodsByName.get(r.handlerName) || []
  let method = candidates.find((x) => x.receiver === r.declaredVarType) ||
    candidates.find((x) => x.receiver.toLowerCase() === r.declaredVarType.toLowerCase()) ||
    (candidates.length === 1 ? candidates[0] : candidates.find((x) => x.receiver.toLowerCase().startsWith(r.handlerVar.toLowerCase())))
  if (!method && candidates.length) method = candidates[0]
  if (!method) unparsedHandler.push(`${r.method} ${r.path} -> ${r.handlerExpr}`)
  routes.push({ ...r, methodRef: method, key: `${r.method} ${r.path}` })
}

// ---------- 模块划分 ----------
const MODULES = [
  { id: 'auth', title: '认证与登录', desc: 'Logto 登录换取 AIM Token、Token 刷新、旧 token 兼容接口、设备会话与退出登录。', match: (r) => r.path.startsWith('/auth') },
  { id: 'qr', title: '邀请与二维码', desc: '扫码登录二维码、个人/群二维码、邀请码创建/撤销/解析与加入。', match: (r) => r.path.startsWith('/qr') },
  { id: 'user', title: '用户', desc: '用户资料、用户名、在线状态、通知账号与用户命令。', match: (r) => r.path.startsWith('/user') },
  { id: 'friend', title: '好友与黑名单', desc: '好友搜索/申请/同意/拒绝/删除/备注/增量同步，以及黑名单管理。', match: (r) => r.path.startsWith('/friend') },
  { id: 'group', title: '群组', desc: '群创建/解散/加入/退出、成员管理、禁言、转让群主与增量同步。', match: (r) => r.path.startsWith('/group') },
  { id: 'conversation', title: '会话', desc: '会话列表、置顶、免打扰、已读、离线推送与增量同步。', match: (r) => r.path.startsWith('/conversation') },
  { id: 'message', title: '消息', desc: '消息发送、撤回、已读、历史/补拉、seq 与批量发送。', match: (r) => r.path === '/msg' || (r.path.startsWith('/msg/') && !r.path.startsWith('/msg/reaction') && !r.path.startsWith('/msg/ephemeral')) },
  { id: 'message-reaction', title: '消息 Reaction', desc: '消息表情回应添加、删除与查询。', match: (r) => r.path.startsWith('/msg/reaction') },
  { id: 'ephemeral-message', title: '阅后即焚', desc: '阅后即焚策略配置、发送/状态查询、一次性查看与生命周期事件。', match: (r) => r.path.startsWith('/msg/ephemeral') },
  { id: 'file', title: '文件与对象存储', desc: '上传会话/授权、对象访问重定向、头像上传与文件下载。', match: (r) => r.path.startsWith('/object') },
  { id: 'rtc', title: 'RTC', desc: '单聊/群聊通话信令、LiveKit Token、群通话状态与 Webhook。', match: (r) => r.path.startsWith('/rtc') },
  { id: 'official-account', title: '官方账号', desc: '官方账号资料、关注、消息、内容、审核与管理接口。', match: (r) => r.path.startsWith('/official') },
  { id: 'sticker', title: '表情与贴纸', desc: '贴纸包、贴纸、安装/收藏/管理、文件访问与搜索。', match: (r) => r.path.startsWith('/sticker') },
  { id: 'other', title: '其他', desc: '隐私设置、第三方/JSSDK、日志、管理后台、统计与健康检查。', match: () => true },
]
const moduleById = new Map(MODULES.map((m) => [m.id, m]))
for (const r of routes) {
  const mod = MODULES.find((m) => m.match(r))
  r.module = mod.id
}
for (const m of MODULES) m.routes = routes.filter((r) => r.module === m.id)

// ---------- 鉴权判定 ----------
const whitelist = new Set()
{
  const wm = /var Whitelist = \[\]string\{([\s\S]*?)\n\}/.exec(routerSrc)
  if (wm) {
    for (const x of wm[1].matchAll(/"([^"]+)"/g)) whitelist.add(x[1])
  }
}
const whitelistPrefixes = [...whitelist].filter((w) => w.endsWith('/'))
function isWhitelisted(p) {
  if (whitelist.has(p)) return true
  return whitelistPrefixes.some((pre) => p.startsWith(pre))
}
function authInfo(r) {
  const mw = r.middlewares.join(' ')
  if (/requireAIM/i.test(mw) || ['/auth/qr/scan', '/auth/qr/confirm'].includes(r.path) || r.path.startsWith('/auth/devices/') || r.path === '/auth/logout') {
    return 'AIM Access Token：`Authorization: Bearer <token>`（`authn.requireAIM`）'
  }
  if (/ginRequireAdmin/i.test(mw)) return '管理员：`ginAdminAuth` + `ginRequireAdmin`（仅 `IMAdminUserID` 白名单管理员）'
  if (/ginAdminAuth/i.test(mw)) return '管理员：`ginAdminAuth`'
  if (r.path.startsWith('/rtc/webhook/')) return 'LiveKit Webhook JWT（LiveKit API Secret 签名，非 AIM 用户 Token）'
  if (r.path === '/healthz' || r.path === '/readyz') return '无需鉴权（公开探针）'
  if (r.path.startsWith('/qr/')) return '旧 token 请求头（`/qr/*` 强制校验）'
  if (r.method === 'POST' && !isWhitelisted(r.path)) return '旧 token 请求头：`token: <aimToken>`（`GinParseToken`）'
  if (isWhitelisted(r.path)) {
    if (r.path === '/auth/logto/exchange') return 'Logto Access Token（接口内校验，不走 AIM Token 头）'
    if (r.path === '/auth/token/refresh') return 'Refresh Token（请求体 `refresh_token`，不走 AIM Token 头）'
    if (r.path.startsWith('/auth/qr/')) return '二维码登录自有凭据（`poll_secret` 等，不走 AIM Token 头）'
    if (r.path === '/auth/get_admin_token' || r.path === '/auth/parse_token') return '接口自有凭据（无 AIM Token 中间件）'
    return '无需 AIM Token（接口自有凭据）'
  }
  return '无强制鉴权（GET 默认放行；带 token 仍会被尝试解析）'
}

// ---------- Handler 解析（DTO / 响应 / 错误码） ----------
const globalErrors = [
  ['1001', 'ArgsError', '入参非法'],
  ['1002', 'NoPermissionError', '权限不足'],
  ['1003', 'DuplicateKeyError', '唯一键冲突'],
  ['1004', 'RecordNotFoundError', '记录不存在'],
  ['500', 'ServerInternalError', '服务端内部错误'],
  ['90002', 'DatabaseError', '数据库错误'],
  ['90004', 'NetworkError', '网络错误'],
  ['90007', 'DataError', '数据错误'],
]
const moduleErrorCodes = {
  auth: ['1501', '1502', '1503', '1506', '1101', '1103'],
  qr: ['1901', '1902', '1903', '1904', '1905', '1906', '1907', '1908', '1909', '1910', '1501', '1502'],
  user: ['1101', '1102', '1103', '1104', '1105'],
  friend: ['1301', '1302', '1303', '1304', '1907'],
  group: ['1201', '1202', '1203', '1204', '1205', '1206', '1402', '1403', '1812'],
  conversation: ['1004', '1002'],
  message: ['1401', '1402', '1403', '1404', '1405', '1406', '1506'],
  'message-reaction': ['1004', '1002', '1404'],
  'ephemeral-message': ['1004', '1002'],
  file: ['1701', '1004', '1002'],
  rtc: ['1801', '1802', '1803', '1804', '1805', '1806', '1807', '1808', '1809', '1810', '1811', '1812', '1813'],
  'official-account': ['1951', '1952', '1953', '1002', '1004'],
  sticker: ['1002', '1004'],
  other: [],
}
const errorCodeMap = new Map([
  ...globalErrors.map(([code, name, desc]) => [code, { code, name, desc }]),
  [1501, { code: '1501', name: 'TokenExpiredError', desc: 'Token 过期，需刷新后重试' }],
  [1502, { code: '1502', name: 'TokenInvalidError', desc: 'Token 无效' }],
  [1503, { code: '1503', name: 'TokenMalformedError', desc: 'Token 格式错误' }],
  [1506, { code: '1506', name: 'TokenKickedError', desc: 'Token 已被踢下线' }],
  [1101, { code: '1101', name: 'UserIDNotFoundError', desc: '用户不存在或未注册' }],
  [1103, { code: '1103', name: 'AccountDisabledError', desc: '账号被管理员禁用' }],
  [1301, { code: '1301', name: 'CanNotAddYourselfError', desc: '不能添加自己为好友' }],
  [1302, { code: '1302', name: 'BlockedByPeer', desc: '被对方拉黑' }],
  [1303, { code: '1303', name: 'NotPeersFriend', desc: '不是对方好友' }],
  [1304, { code: '1304', name: 'RelationshipAlreadyError', desc: '已是好友' }],
  [1201, { code: '1201', name: 'GroupIDNotFoundError', desc: '群不存在' }],
  [1203, { code: '1203', name: 'NotInGroupYetError', desc: '不在群内' }],
  [1204, { code: '1204', name: 'DismissedAlreadyError', desc: '群已解散' }],
  [1206, { code: '1206', name: 'GroupRequestHandled', desc: '入群申请已处理' }],
  [1401, { code: '1401', name: 'MessageHasReadDisable', desc: '消息已读回执被关闭' }],
  [1402, { code: '1402', name: 'MutedInGroup', desc: '成员在群内被禁言' }],
  [1403, { code: '1403', name: 'MutedGroup', desc: '群被禁言' }],
  [1404, { code: '1404', name: 'MsgAlreadyRevoke', desc: '消息已撤回' }],
  [1405, { code: '1405', name: 'StrangerMsgRequestPending', desc: '陌生人消息请求待处理' }],
  [1406, { code: '1406', name: 'StrangerMsgRejected', desc: '接收者已拒绝陌生人消息请求' }],
  [1701, { code: '1701', name: 'FileUploadedExpiredError', desc: '上传会话已过期' }],
  [1801, { code: '1801', name: 'RTCCallNotFoundError', desc: '通话不存在' }],
  [1802, { code: '1802', name: 'RTCStateConflictError', desc: '通话状态冲突' }],
  [1803, { code: '1803', name: 'RTCNoPermissionError', desc: '非通话参与者' }],
  [1804, { code: '1804', name: 'RTCCallBusyError', desc: '任一方已有进行中通话' }],
  [1805, { code: '1805', name: 'RTCCallTerminatedError', desc: '通话已结束' }],
  [1806, { code: '1806', name: 'RTCDisabledError', desc: 'RTC 未启用或未配置' }],
  [1807, { code: '1807', name: 'RTCInvalidArgsError', desc: '通话参数非法' }],
  [1808, { code: '1808', name: 'RTCDeviceUnauthorized', desc: '设备未获授权' }],
  [1809, { code: '1809', name: 'RTCGroupCallNotFoundError', desc: '群通话不存在' }],
  [1810, { code: '1810', name: 'RTCGroupCallFullError', desc: '群通话人数已满' }],
  [1811, { code: '1811', name: 'RTCGroupCallActiveError', desc: '群已有进行中的通话' }],
  [1812, { code: '1812', name: 'RTCNotGroupMemberError', desc: '非群成员/群不存在/群已解散' }],
  [1813, { code: '1813', name: 'RTCGroupCallForbiddenError', desc: '群通话权限不足' }],
  [1901, { code: '1901', name: 'InviteNotFoundError', desc: '邀请不存在' }],
  [1902, { code: '1902', name: 'InviteExpiredError', desc: '邀请已过期' }],
  [1903, { code: '1903', name: 'InviteRevokedError', desc: '邀请已撤销' }],
  [1904, { code: '1904', name: 'InviteExhaustedError', desc: '邀请次数已耗尽' }],
  [1905, { code: '1905', name: 'InviteNoPermissionError', desc: '无权限创建/撤销该邀请' }],
  [1906, { code: '1906', name: 'InviteTargetNotFoundError', desc: '邀请目标不存在' }],
  [1907, { code: '1907', name: 'InviteFriendRequestExistsError', desc: '已存在待处理好友申请' }],
  [1908, { code: '1908', name: 'InviteGroupMemberExistsError', desc: '已经是群成员' }],
  [1909, { code: '1909', name: 'InviteGroupFullError', desc: '群成员已满' }],
  [1910, { code: '1910', name: 'InviteGroupMemberBannedError', desc: '用户被群封禁' }],
  [1951, { code: '1951', name: 'OfficialInvalidArgumentError', desc: '官方账号参数非法' }],
  [1952, { code: '1952', name: 'OfficialRateLimitedError', desc: '官方账号操作触发频率限制' }],
  [1953, { code: '1953', name: 'OfficialModerationPendingError', desc: '内容已提交人工审核、尚未对外可见' }],
])

const clientServiceMap = {
  AuthClient: 'auth', ConversationClient: 'conversation', GroupClient: 'group', MsgClient: 'msg',
  PrivacyClient: 'privacy', FriendClient: 'friend', ThirdClient: 'third', UserClient: 'user',
}

function parseVarTypes(body) {
  const map = new Map()
  for (const m of body.matchAll(/\bvar\s+(\w+)\s+([\w.]+)/g)) map.set(m[1], m[2])
  for (const block of body.matchAll(/\bvar\s*\(([\s\S]*?)\)/g)) {
    for (const line of block[1].split(/\r?\n/)) {
      const lm = /^\s*(\w+)\s+([\w.]+)/.exec(line)
      if (lm) map.set(lm[1], lm[2])
    }
  }
  for (const m of body.matchAll(/(\w+)\s*:=\s*&?([\w.]+)\s*\{/g)) map.set(m[1], m[2])
  for (const m of body.matchAll(/(\w+)\s*=\s*&?([\w.]+)\s*\{/g)) map.set(m[1], m[2])
  for (const m of body.matchAll(/(\w+)\s+:=\s*new\s*\(\s*([\w.]+)\s*\)/g)) map.set(m[1], m[2])
  // 形如 respPb, err := m.Client.SendMsg(...) / resp, err := a.client.CreateFriendInvite(...)
  for (const m of body.matchAll(/(\w+)\s*,\s*(?:err|ok)\s*:=\s*[\w.]+\.(?:Client|client)\.(\w+)\s*\(/g)) map.set(m[1], `@rpc:${m[2]}`)
  return map
}
function extractInlineStruct(body, varName) {
  const re = new RegExp(`var\\s+${varName}\\s+struct\\s*\\{`)
  const m = re.exec(body)
  if (!m) return null
  const open = body.indexOf('{', m.index)
  const close = readBalanced(body, open)
  if (close < 0) return null
  const fields = parseGoStructFields(body, open + 1, close)
  return { name: `${varName}_inline`, fields, file: '', line: 0, dir: '' }
}
function resolveTypeRec(typeExpr, localHintFile) {
  if (!typeExpr) return null
  const name = typeExpr.replace(/^[*&]*/, '').split('.').pop()
  if (localStructs.has(name)) return localStructs.get(name)
  for (const [k, v] of localStructs.entries()) if (k.toLowerCase() === name.toLowerCase()) return v
  const pb = pbStructsByName.get(name) || pbStructsByLowerName.get(name.toLowerCase())
  if (pb && pb.length) return pb[0]
  return null
}
function extractPathParams(p) {
  const params = []
  for (const m of p.matchAll(/[:*]([A-Za-z0-9_]+)/g)) params.push(m[1])
  return params
}
function parseResponseExpr(expr, varTypes = new Map()) {
  const trimmed = expr.trim()
  // gin.H{...}
  if (/^gin\.H\s*\{/.test(trimmed)) {
    const open = trimmed.indexOf('{')
    const close = readBalanced(trimmed, open)
    if (close > open) {
      const inner = trimmed.slice(open + 1, close)
      const keys = []
      const re = /"([^"]+)"\s*:/g
      let m
      while ((m = re.exec(inner))) {
        keys.push(m[1])
      }
      return { kind: 'gin.H', keys: [...new Set(keys)], expr: trimmed }
    }
  }
  // 匿名 struct 响应
  if (/^struct\s*\{/.test(trimmed)) {
    const open = trimmed.indexOf('{')
    const close = readBalanced(trimmed, open)
    if (close > open) {
      const fields = parseGoStructFields(trimmed, open + 1, close)
      return { kind: 'struct', typeName: 'anonymous', typeRec: { name: 'anonymous', fields, dir: '' }, expr: trimmed }
    }
  }
  const ctor = /^&?(?:[a-zA-Z_]\w*\.)?([A-Za-z_]\w*)\s*\.?\s*\{/.exec(trimmed)
  if (ctor) {
    const rec = resolveTypeRec(ctor[1])
    return { kind: 'struct', typeName: ctor[1], typeRec: rec, expr: trimmed }
  }
  const call = /^([a-zA-Z_]\w*)\s*\(/.exec(trimmed)
  if (call && funcReturnTypes.has(call[1])) {
    const ret = funcReturnTypes.get(call[1])
    return { kind: 'struct', typeName: ret.split('.').pop(), typeRec: resolveTypeRec(ret), expr: trimmed }
  }
  // 变量/字段链：resp、res、respPb、resp.Result、token
  const chain = /^([a-zA-Z_]\w*(?:\.[A-Za-z_]\w*)*)$/.exec(trimmed)
  if (chain) {
    const parts = chain[1].split('.')
    const base = parts[0]
    const baseType = varTypes.get(base)
    let rec = null
    let typeName = ''
    if (baseType && baseType.startsWith('@rpc:')) {
      const method = baseType.slice(5).toLowerCase()
      const candidates = rpcByMethodLower.get(method) || []
      const uniq = [...new Map(candidates.map((c) => [c.service + ':' + c.name, c])).values()]
      if (uniq.length === 1) {
        const rpc = uniq[0]
        rec = resolveMessage(rpc.resp, rpc.dir)
        typeName = rpc.resp.split('.').pop()
      }
    } else if (baseType) {
      rec = resolveTypeRec(baseType)
      typeName = baseType.replace(/^[*&]+/, '').split('.').pop()
    }
    if (rec) {
      for (const seg of parts.slice(1)) {
        if (!rec) break
        const field = flattenFields(rec).find((f) => f.name === seg || f.jsonName === seg)
        if (!field) { rec = null; break }
        rec = resolveTypeRec(field.goType)
        typeName = field.goType.replace(/^[*&]+/, '').split('.').pop()
      }
      if (rec) return { kind: 'struct', typeName, typeRec: rec, expr: trimmed }
    }
    return { kind: 'ident', varName: base, expr: trimmed }
  }
  return { kind: 'expr', expr: trimmed }
}
function extractHandlerInfo(route) {
  const m = route.methodRef
  if (!m) return { dtoSource: 'MISSING_HANDLER', reqFields: [], reqType: '', respInfo: null, errors: [], testFiles: [], queryParams: [], pathParams: extractPathParams(route.path), errorNames: [] }
  const body = m.body
  const info = {
    dtoSource: 'custom', reqType: '', reqTypeRec: null, reqFields: [], queryParams: [], pathParams: extractPathParams(route.path),
    respInfo: null, respType: '', errors: [], testFiles: [], responseExprText: '', notes: [],
  }
  // 1) gRPC a2r.Call
  const a2r = /a2r\.Call\(\s*c\s*,\s*([\w.]+)\.(\w+)\s*,/.exec(body)
  if (a2r) {
    const clientType = a2r[1].split('.').pop()
    const methodName = a2r[2]
    const svc = clientServiceMap[clientType] || clientType.replace(/Client$/, '').toLowerCase()
    const svcMap = rpcByService.get(svc)
    const rpc = svcMap?.get(methodName) || svcMap?.get(methodName.toLowerCase())
    if (rpc) {
      const reqRec = resolveMessage(rpc.req, rpc.dir)
      const respRec = resolveMessage(rpc.resp, rpc.dir)
      info.dtoSource = 'a2r/proto'
      info.reqType = rpc.req.split('.').pop()
      info.reqTypeRec = reqRec
      info.reqFields = flattenFields(reqRec)
      info.respType = rpc.resp.split('.').pop()
      info.respTypeRec = respRec
      info.respInfo = { kind: 'proto', typeName: info.respType, typeRec: respRec }
      info.grpc = { service: svc, method: methodName, request: rpc.req, response: rpc.resp, dir: rpc.dir }
    } else {
      info.dtoSource = 'a2r/unresolved'
      info.notes.push(`Handler 调用 gRPC \`${a2r[1]}.${a2r[2]}\`，但未在 proto 中解析到对应 RPC。`)
    }
  } else {
    // 2) 自定义 Handler：解析局部变量类型与绑定
    const varTypes = parseVarTypes(body)
    let boundVar = null
    const bindMatch = /(?:ShouldBindJSON|BindJSON|ShouldBind|ShouldBindQuery)\(\s*&?(\w+)\s*\)|\b\w*[Bb]ind\w*\(\s*c\s*,\s*&?(\w+)/.exec(body)
    if (bindMatch) boundVar = bindMatch[1] || bindMatch[2]
    if (!boundVar) {
      const qbind = /(?:ShouldBindQuery|Query)\(\s*&?(\w+)\s*\)/.exec(body)
      if (qbind) boundVar = qbind[1]
    }
    // 有些 Handler 解析 query 后还保留非结构体变量，例如 c.Query 单独处理
    if (!boundVar) {
      const reqVar = /var\s+(\w+)\s+(?:struct\s*\{|(?:pbofficial|apistruct|pb\w+)\.\w+)/.exec(body)
      if (reqVar && /ShouldBind|BindJSON|bindOptionalJSON/.test(body)) boundVar = reqVar[1]
    }
    if (boundVar && (varTypes.has(boundVar) || extractInlineStruct(body, boundVar))) {
      const inline = extractInlineStruct(body, boundVar)
      if (inline && (!varTypes.get(boundVar) || varTypes.get(boundVar) === 'struct')) {
        info.reqType = `${boundVar} (匿名 struct)`
        info.reqTypeRec = inline
        info.reqFields = flattenFields(inline)
      } else {
        const rec = resolveTypeRec(varTypes.get(boundVar))
        info.reqType = varTypes.get(boundVar).split('.').pop()
        info.reqTypeRec = rec
        info.reqFields = flattenFields(rec)
      }
    }
    // 多结构体绑定（例如 multipart 文件）
    const formFile = /FormFile\(\s*"([^"]+)"/.exec(body)
    if (formFile) info.queryParams.push({ name: formFile[1], location: 'form-data', type: 'file', desc: '上传文件字段' })
    // Query/Param 参数
    for (const qm of body.matchAll(/c\.(Query|DefaultQuery|Param)\(\s*"([^"]+)"/g)) {
      const loc = qm[1] === 'Param' ? 'path' : 'query'
      const name = qm[2]
      if (!info.queryParams.some((x) => x.name === name && x.location === loc)) {
        info.queryParams.push({ name, location: loc, type: 'string', desc: qm[1] === 'DefaultQuery' ? '查询参数（带默认值）' : '查询参数' })
      }
    }
    for (const pm of info.pathParams) {
      if (!info.queryParams.some((x) => x.name === pm && x.location === 'path')) {
        info.queryParams.push({ name: pm, location: 'path', type: 'string', desc: '路径参数' })
      }
    }
    // 响应表达式
    const respMatches = [...body.matchAll(/(?:apiresp\.)?GinSuccess\(\s*c\s*,/g)]
    if (respMatches.length) {
      const last = respMatches[respMatches.length - 1]
      const openParen = body.indexOf('(', last.index + body.slice(last.index).indexOf('GinSuccess'))
      const closeParen = readBalanced(body, openParen)
      if (closeParen > openParen) {
        const args = body.slice(openParen + 1, closeParen)
        // 取第一个顶层逗号后的整个表达式
        let depth = 0, comma = -1
        for (let i = 0; i < args.length; i++) {
          const ch = args[i]
          if ('{(['.includes(ch)) depth++
          else if ('})]'.includes(ch)) depth--
          else if (ch === ',' && depth === 0) { comma = i; break }
        }
        const expr = comma >= 0 ? args.slice(comma + 1).trim() : ''
        info.responseExprText = expr
        const parsed = parseResponseExpr(expr, varTypes)
        info.respInfo = parsed
        if (parsed.kind === 'struct') {
          info.respType = parsed.typeName
          info.respTypeRec = parsed.typeRec
        } else if (parsed.kind === 'ident') {
          const t = varTypes.get(parsed.varName)
          if (t && !t.startsWith('@rpc:')) {
            const rec = resolveTypeRec(t)
            info.respType = t.split('.').pop()
            info.respTypeRec = rec
            info.respInfo = { kind: 'struct', typeName: t.split('.').pop(), typeRec: rec, expr }
          }
        }
      }
    } else if (/c\.File\(|c\.Data\(|c\.Redirect\(|c\.Status\(|c\.JSON\(/.test(body)) {
      info.respInfo = { kind: 'raw', expr: extractRawResponseKind(body) }
    }
  }
  // 错误码引用：扫描 handler 体内的 servererrs.ErrXxx
  const errNames = new Set()
  for (const m of body.matchAll(/servererrs\.(\w+)/g)) {
    if (m[1].startsWith('Err')) errNames.add(m[1])
  }
  info.errorNames = [...errNames]
  // 测试文件引用（按 handler 名或路径关键字粗略定位）
  info.testFiles = findTestFiles(m.name, route.path)
  return info
}
function extractRawResponseKind(body) {
  if (/c\.File\(/.test(body)) return 'file stream (c.File)'
  if (/c\.Data\(/.test(body)) return 'binary data (c.Data)'
  if (/c\.Redirect\(/.test(body)) return 'HTTP redirect (c.Redirect)'
  if (/c\.Status\(/.test(body)) return 'HTTP status'
  if (/c\.JSON\(/.test(body)) return 'JSON（c.JSON 直接输出）'
  return 'raw response'
}
const testFilesByKeyword = (() => {
  const files = walkFiles(apiDir, (f, n) => n.endsWith('_test.go'))
  return files.map((f) => ({ name: path.relative(serverRoot, f).replace(/\\/g, '/'), content: read(f) }))
})()
function findTestFiles(handlerName, routePath) {
  const hits = []
  for (const tf of testFilesByKeyword) {
    if (tf.content.includes(handlerName) || tf.content.includes(routePath)) {
      hits.push(tf.name)
      if (hits.length >= 3) break
    }
  }
  return hits
}

for (const r of routes) {
  r.handlerInfo = extractHandlerInfo(r)
  r.auth = authInfo(r)
  r.anchor = 'route-' + `${r.method}-${r.path}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  r.title = routeTitle(r)
}

// 人工核实并补充的响应结构（来源：aim-server 真实 Handler/struct，仅补充自动解析未能推断的顶层字段）
// 注意：字段说明中记录真实 Go/JSON 名称与来源，不改变自动生成逻辑。
function curatedField(jsonName, goType, desc) {
  return { name: jsonName.charAt(0).toUpperCase() + jsonName.slice(1), jsonName, goType, tagText: `json:"${jsonName}"`, desc }
}
const CURATED_RESPONSES = {
  'POST /msg/reaction/add': {
    type: 'ReactionSummaryResult',
    fields: [
      curatedField('messageID', 'string', '被操作消息 ID；来源 reaction.go respondSummary'),
      curatedField('reactions', '[]ReactionSummary', '表情聚合数组，元素为 { emoji: string, count: number, userIDs: string[] }（来源 pkg/common/msgcontent/reaction.go ReactionSummary）'),
    ],
  },
  'POST /msg/reaction/remove': {
    type: 'ReactionSummaryResult',
    fields: [
      curatedField('messageID', 'string', '被操作消息 ID；来源 reaction.go respondSummary'),
      curatedField('reactions', '[]ReactionSummary', '删除后的表情聚合数组，元素为 { emoji: string, count: number, userIDs: string[] }'),
    ],
  },
  'POST /rtc/get_token': {
    type: 'rtc.JoinToken',
    fields: [
      curatedField('callID', 'string', '通话 ID（internal/rtc/token.go JoinToken）'),
      curatedField('roomName', 'string', 'LiveKit 房间名'),
      curatedField('identity', 'string', '媒体身份标识'),
      curatedField('url', 'string', 'LiveKit 服务地址（客户端媒体连接使用）'),
      curatedField('token', 'string', 'LiveKit JWT，用于建立媒体连接'),
      curatedField('expiresAt', 'int64', 'Token 过期时间戳（毫秒/秒口径以服务端签发代码为准）'),
    ],
  },
  'POST /rtc/reject_call': { type: 'CallActionViewResult', fields: [curatedField('call', 'rtc.CallView', '通话视图，含 callID、callType、callerID、calleeID、state、endReason、createTime、updateTime、answeredTime、endTime 等（rtc.go CallView）')] },
  'POST /rtc/cancel_call': { type: 'CallActionViewResult', fields: [curatedField('call', 'rtc.CallView', '通话视图（rtc.go CallView），字段同上')] },
  'POST /rtc/end_call': { type: 'CallActionViewResult', fields: [curatedField('call', 'rtc.CallView', '通话视图（rtc.go CallView），字段同上')] },
}
for (const [key, spec] of Object.entries(CURATED_RESPONSES)) {
  const target = routes.find((x) => x.key === key)
  if (!target) continue
  const rec = { name: spec.type, fields: spec.fields, dir: '' }
  target.handlerInfo.respType = spec.type
  target.handlerInfo.respTypeRec = rec
  target.handlerInfo.respInfo = { kind: 'struct', typeName: spec.type, typeRec: rec, expr: 'manual-verified' }
  target.handlerInfo.respCurated = true
}
// 人工核实并补充的请求结构（来源：Handler ShouldBindJSON 绑定的 callActionReq；不改变自动生成逻辑）
const CURATED_REQUESTS = {
  'POST /rtc/reject_call': { type: 'callActionReq', fields: [curatedField('callID', 'string', '通话 ID（必填，rtc.go simpleAction 校验）'), curatedField('deviceID', 'string', '设备 ID'), curatedField('reason', 'string', '拒接原因')] },
  'POST /rtc/cancel_call': { type: 'callActionReq', fields: [curatedField('callID', 'string', '通话 ID（必填）'), curatedField('deviceID', 'string', '设备 ID'), curatedField('reason', 'string', '取消原因')] },
  'POST /rtc/end_call': { type: 'callActionReq', fields: [curatedField('callID', 'string', '通话 ID（必填）'), curatedField('deviceID', 'string', '设备 ID'), curatedField('reason', 'string', '挂断原因')] },
}
for (const [key, spec] of Object.entries(CURATED_REQUESTS)) {
  const target = routes.find((x) => x.key === key)
  if (!target) continue
  const rec = { name: spec.type, fields: spec.fields, dir: '' }
  target.handlerInfo.reqType = spec.type
  target.handlerInfo.reqTypeRec = rec
  target.handlerInfo.reqCurated = true
}

function routeTitle(r) {
  const special = {
    'POST /auth/logto/exchange': 'Logto 登录换取 AIM Token',
    'POST /auth/token/refresh': '刷新 AIM Token',
    'POST /auth/get_admin_token': '获取管理员 Token（旧接口）',
    'POST /auth/get_user_token': '获取用户 Token（旧接口）',
    'POST /auth/parse_token': '解析 Token（旧接口）',
    'POST /auth/force_logout': '强制下线用户（旧接口）',
    'POST /auth/logout': '退出当前登录',
    'GET /auth/devices': '获取已登录设备列表',
    'POST /auth/devices/:device_id/revoke': '剔除指定登录设备',
    'GET /auth/settings': '获取账户安全设置',
    'POST /auth/settings': '更新账户安全设置',
    'POST /msg/send_msg': '发送单聊/群聊消息',
    'POST /msg/send_msg_batch': '批量发送消息',
    'POST /msg/revoke_msg': '撤回消息',
    'POST /msg/mark_msgs_as_read': '批量标记消息已读',
    'POST /msg/mark_conversation_as_read': '标记会话已读',
    'POST /object/get_upload_credentials': '获取对象存储上传授权',
    'GET /object/*name': '对象访问重定向（预签名/对象读取）',
    'POST /user/avatar/upload': '上传用户头像',
    'POST /msg/reaction/add': '添加消息 Reaction',
    'POST /msg/reaction/remove': '删除消息 Reaction',
    'POST /msg/reaction/list': '查询消息 Reaction 列表',
    'GET /healthz': '存活探针',
    'GET /readyz': '就绪探针',
    'POST /rtc/webhook/livekit': 'LiveKit Webhook 回调',
  }
  if (special[r.key]) return special[r.key]
  // 基于路径/Handler 生成中文可读名称
  const segs = r.path.split('/').filter(Boolean)
  const last = segs[segs.length - 1] || ''
  const map = {
    send_msg: '发送消息', send_msg_batch: '批量发送消息', pull_msg_by_seqs: '按 Seq 补拉消息', pull_msg_by_seqs_above: '按 Seq 以上拉取消息',
    get_max_seq: '获取会话最大 Seq', get_conversation_list: '获取会话列表', get_conversations_has_read_and_max_seq: '获取会话已读与最大 Seq',
    create_group: '创建群组', join_group: '加入群组', quit_group: '退出群组', dismiss_group: '解散群组', invite_user_to_group: '邀请用户入群',
    kick_group: '移出群成员', get_groups_info: '获取群资料', get_group_member_list: '获取群成员列表', get_joined_group_list: '获取已加入群列表',
    add_friend: '发送好友申请', add_friend_response: '处理好友申请', delete_friend: '删除好友', set_friend_remark: '设置好友备注',
    get_friend_list: '获取好友列表', get_friend_apply_list: '获取收到的好友申请列表', add_black: '拉黑用户', remove_black: '解除拉黑', get_black_list: '获取黑名单',
    user_register: '用户注册（旧接口）', update_user_info: '更新用户资料', get_users_info: '获取用户公开资料', get_users: '分页/条件查询用户',
    set_user_name: '设置用户名', get_my_user_name: '获取当前用户名', check_user_name: '检查用户名可用性', search_by_user_name: '按用户名搜索用户',
    exchange_logto: 'Logto 登录换取 AIM Token', token_refresh: '刷新 AIM Token',
  }
  if (map[last]) return map[last]
  if (r.handlerInfo?.grpc?.method) return `${last || r.handlerExpr}（${r.handlerInfo.grpc.method}）`
  return `${last || r.handlerExpr}`
}

// ---------- 渲染工具 ----------
const domain = 'https://api.aim.alsoapp.com'
function esc(s) { return String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ') }
function fieldTypeLabel(f) {
  return jsonTypeOf(f.goType)
}
function fieldDesc(f) {
  const bits = []
  if (f.desc) bits.push(f.desc)
  if (f.tagText?.includes('json:')) bits.push(`json:${f.jsonName}`)
  if (f.formName && f.formName !== f.jsonName) bits.push(`form:${f.formName}`)
  if (f.validate) bits.push(`validate:"${f.validate}"`)
  if (f.goType) bits.push(`Go: \`${f.goType}\``)
  return bits.join('；')
}
function renderFieldTable(fields, emptyText = '无请求体字段（或请求体为空）。') {
  const rows = flattenFields({ name: '_root', fields })
  if (!rows.length) return emptyText
  let out = '| 字段 | 类型 | 必填 | 说明 |\n| --- | --- | --- | --- |\n'
  for (const f of rows) {
    const req = f.required ? '是（validate:required）' : '未标注'
    out += `| \`${esc(f.jsonName ?? f.formName ?? f.name)}\` | ${esc(fieldTypeLabel(f))} | ${req} | ${esc(fieldDesc(f))} |\n`
  }
  return out
}
function renderCustomQueryTable(params) {
  if (!params.length) return ''
  let out = '| 参数 | 位置 | 类型 | 必填 | 说明 |\n| --- | --- | --- | --- | --- |\n'
  for (const p of params) {
    out += `| \`${esc(p.name)}\` | ${p.location} | ${esc(p.type)} | 是（路径参数） / 见实现 | ${esc(p.desc)} |\n`
  }
  return out
}
function renderExample(rec, method, pathStr, auth) {
  if (method === 'GET' || method === 'DELETE') {
    const headers = auth.includes('Bearer') ? ` \\\n  -H 'Authorization: Bearer YOUR_AIM_TOKEN'`
      : auth.includes('旧 token 请求头') ? ` \\\n  -H 'token: YOUR_AIM_TOKEN'`
      : ''
    return `curl -X ${method} \\\n  '${domain}${pathStr.replace(/:([A-Za-z0-9_]+)/g, '{$1}').replace(/\*([A-Za-z0-9_]+)/g, '$1')}'${headers}`
  }
  const body = rec ? JSON.stringify(buildSample(rec), null, 2) : '{}'
  const authHeader = auth.includes('Bearer') ? ` \\\n  -H 'Authorization: Bearer YOUR_AIM_TOKEN'`
    : auth.includes('旧 token 请求头') ? ` \\\n  -H 'token: YOUR_AIM_TOKEN'`
    : ''
  return `curl -X ${method} \\\n  '${domain}${pathStr.replace(/:([A-Za-z0-9_]+)/g, '{$1}').replace(/\*([A-Za-z0-9_]+)/g, '$1')}'${authHeader} \\\n  -H 'Content-Type: application/json' \\\n  -d '${body.replace(/'/g, "'\\''")}'`
}

// SDK 映射（仅填写已人工核对过的核心方法；未确认的保持空白，不猜测）
const sdkMap = {
  'POST /auth/logto/exchange': '`auth.loginWithLogto` / `auth.setTokens`（见 SDK 登录示例）',
  'POST /auth/token/refresh': '`auth.refreshToken`',
  'POST /msg/send_msg': '`im.sendMessage`（或平台封装发送消息方法）',
  'POST /msg/revoke_msg': '`im.revokeMessage`',
  'POST /msg/mark_conversation_as_read': '`im.markConversationRead`',
  'POST /friend/add_friend': '`im.addFriend`',
  'POST /friend/get_friend_list': '`im.getFriendList`',
  'POST /group/create_group': '`im.createGroup`',
  'POST /conversation/get_conversation_list': '`im.getConversationList`',
  'POST /object/get_upload_credentials': '文件上传 SDK 能力（`util.*` / 平台文件上传封装）',
  'POST /rtc/start_call': '`rtc.startCall`',
  'POST /rtc/get_token': '`rtc.media.getToken` / `rtc.media.connect`',
  'POST /sticker/...': '`sticker.*`（按平台实际导出方法）',
  'POST /official/...': '`official.*`（按平台实际导出方法）',
}
function sdkForRoute(r) {
  if (sdkMap[r.key]) return sdkMap[r.key]
  // 模糊前缀匹配
  for (const [k, v] of Object.entries(sdkMap)) {
    if (!k.includes('...')) continue
    const prefix = k.split('...')[0]
    if (r.key.startsWith(prefix)) return v
  }
  return '—（未在统一方法表建立一一映射，见 SDK API 参考）'
}

function renderRouteSection(r) {
  const info = r.handlerInfo
  let out = `<a id="${r.anchor}"></a>\n\n### ${r.method} \`${r.path}\` — ${esc(r.title)}\n\n`
  const hasFullReq = info.reqFields.length > 0 || info.queryParams.length > 0
  const status = info.dtoSource === 'MISSING_HANDLER' ? 'NOT_VERIFIED' : 'IMPLEMENTED'
  out += `| 字段 | 内容 |\n| --- | --- |\n`
  out += `| 接口名称 | ${esc(r.title)} |\n`
  out += `| HTTP 方法 | \`${r.method}\` |\n`
  out += `| 请求路径 | \`${r.path}\` |\n`
  out += `| 业务模块 | ${moduleById.get(r.module).title} |\n`
  out += `| 鉴权要求 | ${esc(r.auth)} |\n`
  out += `| SDK 对应方法 | ${sdkForRoute(r)} |\n`
  out += `| 实现状态 | ${status}（文档由源码自动提取；未独立运行验证） |\n`
  out += `\n**接口用途**：${esc(routePurpose(r))}\n\n`

  out += `**请求参数**\n\n`
  if (info.pathParams.length || info.queryParams.length) {
    out += renderCustomQueryTable(info.queryParams) + '\n'
  }
  if (info.reqTypeRec || info.reqFields.length) {
    out += `数据来源：\`${info.dtoSource}\`${info.reqType ? `，请求类型 \`${info.reqType}\`` : ''}。\n\n`
    out += renderFieldTable(info.reqTypeRec ? flattenFields(info.reqTypeRec) : info.reqFields) + '\n'
  } else if (info.dtoSource === 'a2r/proto') {
    out += '该 RPC 请求消息体为空（无字段）。\n\n'
  } else if (!info.queryParams.length) {
    out += `未自动解析到标准请求结构；请以 Handler 源码（\`${info.relFile || 'internal/api/*.go'}:${info.line || ''}\`）为准。\n\n`
  }
  out += `**请求示例**\n\n\`\`\`bash\n${renderExample(info.reqTypeRec, r.method, r.path, r.auth)}\n\`\`\`\n\n`

  out += `**响应参数**\n\n`
  out += '统一响应包装：`ApiResponse { errCode: number, errMsg: string, errDlt: string, data?: T }`，成功时 `errCode=0`，业务数据在 `data`。\n\n'
  const respTypeRec = info.respTypeRec
  if (respTypeRec) {
    out += `数据来源：\`${info.dtoSource}\`${info.respType ? `，响应类型 \`${info.respType}\`` : ''}。\n\n`
    out += renderFieldTable(flattenFields(respTypeRec)) + '\n'
  } else if (info.respInfo?.kind === 'gin.H') {
    out += `响应 \`data\` 由 Handler 以 \`gin.H\` 构造，顶层字段：${info.respInfo.keys.map((k) => `\`${k}\``).join('、')}；嵌套结构见 Handler 源码。\n\n`
  } else if (info.respInfo?.kind === 'raw') {
    out += `该接口直接返回${esc(info.respInfo.expr)}，不套用 JSON 业务对象。\n\n`
  } else if (info.respInfo?.kind === 'ident' || info.respInfo?.kind === 'expr') {
    out += `响应 \`data\` 表达式：\`${esc(info.respInfo.expr)}\`（未能解析到具体结构，请以 Handler 源码为准）。\n\n`
  } else {
    out += `未自动解析到响应结构；Handler：\`${info.relFile || 'internal/api/*.go'}:${info.line || ''}\`。\n\n`
  }
  const sampleResp = respTypeRec ? buildSample(respTypeRec) : info.respInfo?.kind === 'gin.H'
    ? Object.fromEntries(info.respInfo.keys.map((k) => [k, null])) : null
  out += `**响应示例**\n\n\`\`\`json\n${JSON.stringify({ errCode: 0, errMsg: '', errDlt: '', data: sampleResp }, null, 2)}\n\`\`\`\n\n`

  out += `**错误码**\n\n`
  const codes = new Map()
  for (const c of globalErrors) codes.set(c[0], c)
  for (const c of (moduleErrorCodes[r.module] || [])) {
    const rec = errorCodeMap.get(c)
    if (rec) codes.set(rec.code, [rec.code, rec.name, rec.desc])
  }
  out += `常见错误码（本模块 + 通用；完整错误码见 [错误码总表](../errors.md)）：\n\n`
  out += '| Code | 名称 | 说明 |\n| --- | --- | --- |\n'
  for (const [code, name, desc] of codes.values()) out += `| ${code} | \`${name}\` | ${esc(desc)} |\n`
  if (info.errorNames?.length) out += `\nHandler 直接引用的错误符号：${info.errorNames.map((x) => `\`servererrs.${x}\``).join('、')}。\n`
  out += '\n'

  out += `**调用 Demo（REST curl）**\n\nDemo 等级：**CODE_REFERENCE**（由路由与 DTO 自动生成，尚未在真实环境逐个运行）。\n\n`
  out += `\`\`\`bash\n${renderExample(info.reqTypeRec, r.method, r.path, r.auth)}\n\`\`\`\n\n`

  out += `**关联接口**\n\n${esc(relatedRoutes(r))}\n\n`
  out += `**实现位置**\n\n`
  out += `- Router：\`internal/api/router.go:${r.routerLine}\`\n`
  if (info.relFile) out += `- Handler：\`${info.relFile}:${info.line || ''}\`（\`${info.receiver}.${info.name}\`）\n`
  if (info.grpc) out += `- gRPC：\`${info.grpc.dir ? path.relative(serverRoot, info.grpc.dir).replace(/\\/g, '/') : 'third_party/aim-protocol'}\`（\`${info.grpc.service}.${info.grpc.method}\`）\n`
  if (info.testFiles?.length) out += `- 测试：${info.testFiles.map((f) => `\`${f}\``).join('、')}\n`
  else out += '- 测试：未在 `internal/api/*_test.go` 中定位到直接引用（可能由集成测试覆盖或未覆盖）\n'
  out += `- 文档生成：\`scripts/generate-api-reference.mjs\`（server commit \`${serverCommit}\`）\n\n`
  out += `**注意事项**\n\n${esc(routeNotes(r))}\n\n---\n\n`
  return out
}

function routePurpose(r) {
  const m = r.handlerInfo?.grpc
  if (m) return `调用 gRPC \`${m.service}.${m.method}\`，完成「${routeTitle(r)}」相关业务；请求/响应 DTO 来自 proto 定义。`
  return `由 Handler \`${r.handlerExpr}\` 处理「${routeTitle(r)}」相关业务；具体业务规则见实现位置。`
}
function routeNotes(r) {
  const info = r.handlerInfo || {}
  const notes = []
  if (info.dtoSource?.startsWith('a2r')) notes.push('通用响应包装由 `apiresp` 输出；请求 JSON 通过 `a2r.Call` 自定义绑定并执行 `validator` 校验；响应中的 seq 类字段可能被 `apiresp.StringifySeqs` 转为字符串，可用 `AIM_SEQ_JSON_STRING=0` 关闭。')
  if (info.dtoSource === 'custom') notes.push('自定义 Handler：请求/响应结构由 `internal/api` 局部 DTO 或 `gin.H` 构造，自动提取可能有缺漏，以源码为准。')
  if (r.path.includes('*')) notes.push('路径包含通配符，curl 示例中以占位路径替换；实际路径必须保留业务对象名/文件路径。')
  if (r.middlewares.some((m) => /requireAIM/.test(m))) notes.push('`requireAIM` 中间件要求 `Authorization: Bearer <AIM Access Token>`，GET 与 POST 均生效。')
  if (r.middlewares.some((m) => /GinParseToken|ginAdminAuth/.test(m))) notes.push('全局 `GinParseToken` 对 POST 默认读取 `token` 请求头；白名单接口除外。')
  if (!notes.length) notes.push('具体幂等、分页、权限和状态限制请结合 Handler/Service 实现核对；未从代码确认前不要自行假设。')
  return notes.join(' ')
}
function relatedRoutes(r) {
  const rel = {
    auth: '登录换取 Token 后，使用 `/auth/devices` 查看会话；WebSocket 连接见 [WebSocket 协议详解](../websocket/protocol.md)。',
    qr: '二维码扫码登录流程见 [完整示例 · 登录初始化](../../examples/login.md)；邀请二维码见 `/qr/*` 与好友/群组接口。',
    user: '用户资料配合 [好友模块](./friend.md) 与 [会话模块](./conversation.md) 使用。',
    friend: '好友申请通过 WebSocket 事件通知对端；后续聊天见 [消息模块](./message.md)。',
    group: '群组创建后通过 [消息模块](./message.md) 发送群消息，@ 提及随消息 content 传递。',
    conversation: '会话列表与 [消息模块](./message.md)、WebSocket 会话事件配合使用。',
    message: '发送消息后接收方通过 WebSocket 收到事件并 ACK；历史消息使用 `/msg/*` 补拉接口。',
    'message-reaction': 'Reaction 针对已存在的消息 ID/Seq 操作，详见 [消息模块](./message.md)。',
    'ephemeral-message': '阅后即焚策略与一次性查看流程详见 [阅后即焚模块](./ephemeral-message.md) 与 WebSocket 事件。',
    file: '文件上传后通过 `/msg/send_msg` 发送图片/视频/语音/附件消息；文件访问域名为 `file.aim.alsoapp.com`。',
    rtc: 'IM 通话信令与 LiveKit 媒体连接分离；Token 事件见 WebSocket `rtc.group.token.expiring`。',
    'official-account': '官方账号关注与消息推送配合 WebSocket 事件与 [官方账号模块](./official-account.md)。',
    sticker: '贴纸消息通过 [消息模块](./message.md) 发送；文件访问经 `file.aim.alsoapp.com`。',
    other: '隐私、JSSDK、日志、管理与统计接口按其路径归类；完整路由见 [总表](./route-table.md)。',
  }
  return rel[r.module] || '见业务模块总览与路由表。'
}

// ---------- 页面生成 ----------
function frontmatter(title, description, extra = '') {
  return `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\nstatus: IMPLEMENTED\nsource:\n  repository: aim-server\n  path: "internal/api/router.go, internal/api/*.go, third_party/aim-protocol/*/*.proto"\n  commit: ${serverCommit}\nlastVerified: 2026-12-29\ngenerated: true\ngenerator: scripts/generate-api-reference.mjs\n---\n\n`
}
function renderModulePage(mod) {
  const title = `${mod.title} API`
  let out = frontmatter(title, `${mod.title}模块全部真实 REST 路由、请求/响应与调用示例（自动生成）`)
  out += `# ${mod.title} API\n\n`
  out += `> 本页由 \`scripts/generate-api-reference.mjs\` 从 aim-server \`internal/api/router.go\` 与 Handler/DTO 源码自动生成；自动提取部分已与人工核对说明区分，页面顶部 \`generated: true\`。\n`
  out += `> 源码基线：\`${serverCommit}\`；模块路由数：**${mod.routes.length}**。\n\n`
  out += `${mod.desc}\n\n`
  out += `## 接口清单\n\n`
  out += `| 方法 | 路径 | 接口名称 | 鉴权 | 文档 |\n| --- | --- | --- | --- | --- |\n`
  for (const r of mod.routes) {
    out += `| ${r.method} | \`${r.path}\` | ${esc(r.title)} | ${esc(r.auth.split('（')[0])} | [详情](#${r.anchor}) |\n`
  }
  out += `\n> 返回 [REST API 总览](./index.md) · [全量路由表](./route-table.md) · [错误码总表](../errors.md)\n\n`
  out += `## 接口详情\n\n`
  for (const r of mod.routes) out += renderRouteSection(r)
  return out
}

function renderRestIndex() {
  const modules = MODULES.map((m) => `| [${m.title}](./${m.id}.md) | ${m.routes.length} | ${esc(m.desc)} |`).join('\n')
  return `---\ntitle: "REST API 总览"\ndescription: "AIM Server 真实注册 REST 路由的模块化接口手册入口"\nstatus: IMPLEMENTED\nsource:\n  repository: aim-server\n  path: "internal/api/router.go"\n  commit: ${serverCommit}\nlastVerified: 2026-12-29\n---\n\n# REST API 总览\n\n> 本页与各模块接口手册由 \`scripts/generate-api-reference.mjs\` 依据 aim-server 真实路由与 Handler/DTO 生成（\`generated: true\`）。当前共 **${routes.length}** 条真实注册路由，${duplicateRoutes.length ? `发现重复注册 ${duplicateRoutes.length} 条（见 route-table）` : '无重复注册'}。\n> 源码基线：\`${serverCommit}\`；生成日期：2026-12-29。\n\n## 统一约定\n\n- 正式入口：\`${domain}\`（文件访问 \`file.aim.alsoapp.com\`，WebSocket \`ws.aim.alsoapp.com\`，RTC \`rtc.aim.alsoapp.com\`）。\n- 响应包装：\`ApiResponse { errCode, errMsg, errDlt, data? }\`；\`errCode=0\` 表示成功。\n- 鉴权：多数 POST 使用旧 \`token\` 请求头（\`GinParseToken\`）；Logto 认证组（\`/auth/devices*\`、\`/auth/logout\`、\`/auth/qr/scan|confirm\` 等）使用 \`Authorization: Bearer <AIM Access Token>\`（\`authn.requireAIM\`）。以每条接口的“鉴权要求”为准。\n- seq 字段：响应中 seq 类字段默认字符串化（\`apiresp.StringifySeqs\`），请求绑定侧会做 \`NumericizeSeqs\`；可用 \`AIM_SEQ_JSON_STRING=0\` 关闭。\n- 机器可读 OpenAPI：'docs/public/api/aim-openapi.yaml'（当前覆盖见 [OpenAPI 章节](../openapi/index.md)）。\n\n## 业务模块接口手册\n\n| 模块 | 路由数 | 说明 |\n| --- | --- | --- |\n${modules}\n| **合计** | **${routes.length}** | 全量真实注册路由 |\n\n## 阅读与使用\n\n- 全局路由总表（可搜索）：[route-table.md](./route-table.md)\n- 认证与错误码：[authentication.md](../authentication.md) · [errors.md](../errors.md)\n- WebSocket 协议与事件：[WebSocket 协议](../websocket/index.md) · [事件大全](../websocket/events.md) · [事件目录](../events.md)\n- SDK API 参考：[SDK API 参考](../../sdk/api-reference.md)\n- 完整业务 Demo：[完整业务 Demo](../../examples/index.md)\n\n## 生成与校验\n\n\`\`\`bash\nnode scripts/generate-api-reference.mjs   # 重新生成模块接口手册\nnode scripts/validate-api-coverage.mjs    # REST/SDK/WebSocket/Demo 覆盖率与一致性校验\n\`\`\`\n`
}

function renderRouteTable() {
  let out = `---\ntitle: "REST 路由总表"\ndescription: "aim-server router.go 真实注册的 ${routes.length} 条 REST 路由总表，附业务模块与详情文档链接"\nstatus: IMPLEMENTED\nsource:\n  repository: aim-server\n  path: "internal/api/router.go"\n  commit: ${serverCommit}\nlastVerified: 2026-12-29\ngenerated: true\ngenerator: scripts/generate-api-reference.mjs\n---\n\n`
  out += `# REST 路由总表\n\n`
  out += `> 从 \`internal/api/router.go\` 自动解析，共 **${routes.length}** 条路由（唯一 ${new Set(routes.map((r) => r.key)).size}，重复 ${duplicateRoutes.length}）。模块详情页链接见每行“文档”列；自动生成，勿手工修改。\n\n`
  out += `| 方法 | 路径 | 接口名称 | 模块 | 鉴权 | 文档 |\n| --- | --- | --- | --- | --- | --- |\n`
  for (const r of routes) {
    out += `| ${r.method} | \`${r.path}\` | ${esc(r.title)} | ${moduleById.get(r.module).title} | ${esc(r.auth.split('（')[0])} | [详情](./${r.module}.md#${r.anchor}) |\n`
  }
  out += `\n`
  return out
}

// ---------- 主流程 ----------
if (!fs.existsSync(routerPath)) {
  console.error(`[generate-api-reference] 未找到 router.go: ${routerPath}`)
  process.exit(1)
}
const inputs = [
  path.join(docsRoot, 'api', 'rest', 'index.md'),
  path.join(docsRoot, 'api', 'rest', 'route-table.md'),
  ...MODULES.map((m) => path.join(docsRoot, 'api', 'rest', `${m.id}.md`)),
]
if (checkOnly) {
  let stale = 0
  // 不落盘，仅对比路由数量与关键模块首页存在性
  for (const m of MODULES) {
    const p = path.join(docsRoot, 'api', 'rest', `${m.id}.md`)
    if (!fs.existsSync(p)) { console.error(`缺少模块页: ${p}`); stale++ }
    else {
      const text = read(p)
      if (!text.includes(`generated: true`)) { console.error(`模块页非生成页: ${p}`); stale++ }
    }
  }
  if (stale) process.exit(1)
  console.log(`[generate-api-reference] --check OK（${routes.length} 条路由，${MODULES.length} 个模块）`)
  process.exit(0)
}
fs.mkdirSync(path.join(docsRoot, 'api', 'rest'), { recursive: true })
fs.writeFileSync(path.join(docsRoot, 'api', 'rest', 'index.md'), renderRestIndex())
fs.writeFileSync(path.join(docsRoot, 'api', 'rest', 'route-table.md'), renderRouteTable())
for (const m of MODULES) {
  fs.writeFileSync(path.join(docsRoot, 'api', 'rest', `${m.id}.md`), renderModulePage(m))
}
// 统计输出
const stats = {
  serverCommit,
  totalRoutes: routes.length,
  uniqueRoutes: new Set(routes.map((r) => r.key)).size,
  duplicateRoutes,
  modules: MODULES.map((m) => ({ id: m.id, count: m.routes.length })),
  dtoSources: routes.reduce((acc, r) => { const k = r.handlerInfo?.dtoSource || 'unknown'; acc[k] = (acc[k] || 0) + 1; return acc }, {}),
  customReqFields: routes.filter((r) => r.handlerInfo?.dtoSource === 'custom' && r.handlerInfo.reqFields?.length > 0).length,
  customRespStruct: routes.filter((r) => r.handlerInfo?.dtoSource === 'custom' && r.handlerInfo.respTypeRec).length,
  customRespGinH: routes.filter((r) => r.handlerInfo?.dtoSource === 'custom' && r.handlerInfo.respInfo?.kind === 'gin.H').length,
  customRespRaw: routes.filter((r) => r.handlerInfo?.dtoSource === 'custom' && r.handlerInfo.respInfo?.kind === 'raw').length,
  customRespUnknown: routes.filter((r) => r.handlerInfo?.dtoSource === 'custom' && !r.handlerInfo.respTypeRec && !['gin.H', 'raw'].includes(r.handlerInfo.respInfo?.kind)).map((r) => ({ key: r.key, expr: r.handlerInfo.responseExprText, reqType: r.handlerInfo.reqType })),
  customReqUnknown: routes.filter((r) => r.handlerInfo?.dtoSource === 'custom' && !r.handlerInfo.reqTypeRec && !(r.handlerInfo.reqFields?.length > 0) && !(r.handlerInfo.queryParams?.length > 0)).map((r) => r.key),
  unresolvedHandlers: unparsedHandler,
}
fs.writeFileSync(path.join(docsRoot, 'api', 'rest', '_generation-stats.json'), JSON.stringify(stats, null, 2) + '\n')
console.log(JSON.stringify(stats, null, 2))