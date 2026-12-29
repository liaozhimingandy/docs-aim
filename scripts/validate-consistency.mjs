#!/usr/bin/env node
/**
 * validate-consistency.mjs —— 文档与代码/仓库事实一致性校验（只读）
 *
 * 规则：
 *   - 源仓库存在时执行代码级一致性检查（REST 路由 / 错误码 / 迁移表 / SDK golden）；
 *   - 源仓库不可用时（如 CI 仅检出 docs-aim）将源码相关项标为 WARNING 并跳过，静态规则仍执行；
 *   - reference/ 与 audit/ 采用历史规则（只告警，不阻断）；正式文档严格检查；
 *   - 不连接生产数据库、不修改任何源仓库文件。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const docsRoot = path.join(repoRoot, 'docs')
const sourceRoot = process.env.AIM_SOURCE_ROOT || (process.platform === 'win32' ? 'D:/temp/im' : '/home/user')

const errors = []
const warnings = []
const info = []
const err = (m) => errors.push(m)
const warn = (m) => warnings.push(m)

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.vitepress' || e.name === 'node_modules' || e.name === 'public') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, acc)
    else if (e.name.endsWith('.md')) acc.push(p)
  }
  return acc
}
const allMd = walk(docsRoot).map((p) => ({ abs: p, rel: path.relative(docsRoot, p).replace(/\\/g, '/') }))
const formal = allMd.filter((f) => !f.rel.includes('/reference/') && !f.rel.startsWith('audit/') && !(f.rel === 'index.md' || f.rel.endsWith('/index.md') || path.basename(f.rel).toLowerCase() === 'readme.md'))
const reference = allMd.filter((f) => f.rel.includes('/reference/'))
const historical = allMd.filter((f) => f.rel.startsWith('audit/'))
const read = (rel) => fs.readFileSync(path.join(docsRoot, rel), 'utf8')

const serverRoot = path.join(sourceRoot, 'workspace', 'aim-server')
const sdkRoot = path.join(sourceRoot, 'workspace', 'aim-core-sdk')
const hasServer = fs.existsSync(path.join(serverRoot, 'internal', 'api', 'router.go'))
const hasSdk = fs.existsSync(path.join(sdkRoot, 'aim_sdk', 'testdata'))

// ---------- 1. REST 路由 ----------
let routeSet = new Set()
const tablePath = 'api/rest/route-table.md'
const tableText = fs.existsSync(path.join(docsRoot, tablePath)) ? read(tablePath) : ''
const tableRoutes = []
for (const m of tableText.matchAll(/^\|\s*(GET|POST|PUT|DELETE|PATCH)\s*\|\s*`([^`]+)`\s*\|/gm)) {
  tableRoutes.push(`${m[1]} ${m[2]}`)
}
if (!tableRoutes.length) err(`${tablePath}: 未解析到路由行`)
if (hasServer) {
  const routerText = fs.readFileSync(path.join(serverRoot, 'internal', 'api', 'router.go'), 'utf8')
  const routes = []
  const groupBase = new Map()
  for (const line of routerText.split(/\r?\n/)) {
    const gm = /(\w+)\s*:=\s*(\w+)\.Group\(\s*"([^"]*)"\s*\)/.exec(line)
    if (gm) {
      const [, v, parent, sub] = gm
      groupBase.set(v, (groupBase.get(parent) || '') + sub)
      continue
    }
    const rm = /(\w+)\.(GET|POST|PUT|DELETE|PATCH)\(\s*"([^"]*)"/.exec(line)
    if (rm) {
      const [, group, method, pth] = rm
      const base = groupBase.get(group) || ''
      routes.push(`${method} ${base}${pth}`)
    }
  }
  routeSet = new Set(routes)
  const tableSet = new Set(tableRoutes)
  info.push(`REST router.go=${routes.length}（唯一 ${routeSet.size}），route-table=${tableRoutes.length}（唯一 ${tableSet.size}）`)
  for (const r of routeSet) if (!tableSet.has(r)) err(`route-table 缺少路由: ${r}`)
  for (const r of tableSet) if (!routeSet.has(r)) err(`route-table 存在代码中不存在的路由: ${r}`)
  if (routes.length !== 257 && tableRoutes.length === 257) warn(`router.go 当前解析 ${routes.length} 条（文档按 257 口径），请复核解析正则或更新路由表`)
  if (tableRoutes.length !== routeSet.size) warn(`route-table 行数 ${tableRoutes.length} 与 router.go 唯一路由数 ${routeSet.size} 不一致（可能存在重复/重载）`)
  // overview / rest index counts
  const ov = read('api/overview.md')
  if (!ov.includes('**257**') && !ov.includes('257 条')) err('api/overview.md 未声明 257 条路由口径')
} else {
  warn('未找到 aim-server 源仓库（router.go），跳过路由对拍；静态检查文档自洽')
  const overview = read('api/overview.md')
  if (!overview.includes('257')) err('api/overview.md 缺少 257 路由声明')
}
if (tableRoutes.length !== new Set(tableRoutes).size) warn(`route-table.md 存在重复路由行（${tableRoutes.length} 行 / ${new Set(tableRoutes).size} 唯一）`)

// OpenAPI path subset & schema fields
const openapiPath = path.join(docsRoot, 'public', 'api', 'aim-openapi.yaml')
if (fs.existsSync(openapiPath)) {
  const y = fs.readFileSync(openapiPath, 'utf8')
  const norm = (p) => p.replace(/:([A-Za-z0-9_]+)/g, '{$1}')
  const paths = [...y.matchAll(/^  (\/[^\s:]+):/gm)].map((m) => m[1])
  // 统计 OpenAPI 的 method+path 操作覆盖数
  const oaOps = new Set()
  let curPath = null
  for (const line of y.split(/\r?\n/)) {
    const pm = line.match(/^  (\/[^\s:]+):\s*$/)
    if (pm) { curPath = norm(pm[1]); continue }
    const mm = line.match(/^    (get|post|put|delete|patch):\s*$/)
    if (pm || (mm && curPath)) { if (mm && curPath) oaOps.add(`${mm[1].toUpperCase()} ${curPath}`) }
    if (/^\S/.test(line) && line.trim() && !line.startsWith('paths:')) curPath = null
  }
  const normRouteSet = new Set([...routeSet].map((r) => { const [m, ...p] = r.split(' '); return `${m} ${norm(p.join(' '))}` }))
  const coveredOps = [...normRouteSet].filter((r) => oaOps.has(r)).length
  info.push(`OpenAPI paths=${paths.length}，operations=${oaOps.size}（覆盖 ${coveredOps}/${normRouteSet.size} = ${normRouteSet.size ? (coveredOps / normRouteSet.size * 100).toFixed(1) : '0.0'}%）`)
  if (routeSet.size) {
    for (const p of paths) {
      const found = [...routeSet].some((r) => norm(r.split(' ')[1]) === norm(p))
      if (!found) err(`OpenAPI 声明了 router.go 中不存在的 path: ${p}`)
    }
    for (const r of normRouteSet) if (!oaOps.has(r)) warn(`OpenAPI 未覆盖路由操作: ${r}`)
  } else warn('OpenAPI 与 router.go 子集关系检查已跳过（无源仓库）')
  if (/^\s+errDlgID:/m.test(y) || /^\s+reqID:/m.test(y)) err('OpenAPI 仍包含 errDlgID/reqID 字段')
  if (!/^\s+errDlt:/m.test(y)) err('OpenAPI 缺少 errDlt 字段')
}

// ---------- 2. 错误码 ----------
const codeFile = path.join(serverRoot, 'pkg', 'common', 'servererrs', 'code.go')
if (fs.existsSync(codeFile)) {
  const codeText = fs.readFileSync(codeFile, 'utf8')
  const codeNums = new Set()
  for (const m of codeText.matchAll(/^\s*[A-Za-z_][A-Za-z0-9_]*\s*=\s*(\d+)\s*(?:\/\/.*)?$/gm)) codeNums.add(Number(m[1]))
  const doc = read('api/errors.md')
  const docNums = new Set([...doc.matchAll(/^\|\s*(\d+)\s*\|/gm)].map((m) => Number(m[1])))
  info.push(`servererrs 数值错误码=${codeNums.size}，errors.md=${docNums.size}`)
  for (const n of codeNums) if (!docNums.has(n)) err(`api/errors.md 缺少错误码: ${n}`)
  for (const n of docNums) if (!codeNums.has(n)) err(`api/errors.md 存在代码未定义错误码: ${n}`)
  // aliases / unresolved definitions
  const dir = path.dirname(codeFile)
  const unresolved = new Set()
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.go'))) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8')
    for (const m of t.matchAll(/New(?:Code)?Error\(\s*[^,]+,\s*(?:"[^"]*"|[A-Za-z_][A-Za-z0-9_]*|\d+)/g)) {
      const raw = m[0]
      const numMatch = /,\s*(\d+)\s*$/.exec(raw)
      if (numMatch) {
        const n = Number(numMatch[1])
        if (!codeNums.has(n)) unresolved.add(`${f}: 数值 ${n} 未在 code.go 常量中出现`)
      }
    }
  }
  for (const u of unresolved) warn(`错误码定义无法完全解析/需复核: ${u}`)
  info.push('错误码别名文件 predefine.go/qr.go/relation.go 已扫描：别名不新增数值；无法自动解析项不静默忽略')
} else {
  warn('未找到 aim-server servererrs，跳过错误码差集检查')
  if (!fs.existsSync(path.join(docsRoot, 'api/errors.md'))) err('缺少 api/errors.md')
}

// ---------- 3. 数据库迁移 ----------
const migDir = path.join(serverRoot, 'pkg', 'common', 'storage', 'database', 'pg', 'migrations')
if (fs.existsSync(migDir)) {
  const files = fs.readdirSync(migDir).filter((x) => x.endsWith('.sql')).sort()
  const tables = new Set()
  let creates = 0
  const createdNames = new Set()
  for (const f of files) {
    const raw = fs.readFileSync(path.join(migDir, f), 'utf8').split(/\r?\n/).map((l) => l.split('--')[0]).join('\n')
    const ev = []
    for (const m of raw.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?([a-z_][a-z0-9_]*)/gi)) ev.push([m.index, 'c', m[1].toLowerCase()])
    for (const m of raw.matchAll(/alter\s+table\s+(?:if\s+exists\s+)?([a-z_][a-z0-9_]*)\s+rename\s+to\s+([a-z_][a-z0-9_]*)/gi)) ev.push([m.index, 'r', m[1].toLowerCase(), m[2].toLowerCase()])
    for (const m of raw.matchAll(/drop\s+table\s+(?:if\s+exists\s+)?([a-z_][a-z0-9_]*)/gi)) ev.push([m.index, 'd', m[1].toLowerCase()])
    ev.sort((a, b) => a[0] - b[0])
    for (const e of ev) {
      if (e[1] === 'c') { creates++; createdNames.add(e[2]); tables.add(e[2]) }
      else if (e[1] === 'r') { if (tables.has(e[2])) { tables.delete(e[2]); tables.add(e[3]) } }
      else tables.delete(e[2])
    }
  }
  const final = [...tables].sort()
  info.push(`migrations=${files.length}，CREATE=${creates}，唯一曾创建=${createdNames.size}，静态最终表=${final.length}`)
  const ov = read('database/overview.md')
  const schema = read('database/schema.md')
  const dd = read('database/data-dictionary.md')
  if (!ov.includes(`**${final.length} 张**`)) err(`database/overview.md 静态最终表数未写成 ${final.length}`)
  if (!ov.includes(`**${files.length} 个**`)) err(`database/overview.md 迁移文件数未写成 ${files.length}`)
  if (!ov.includes(`**${creates}**`)) err(`database/overview.md CREATE TABLE 语句数未写成 ${creates}`)
  for (const t of final) {
    if (!schema.includes('`' + t + '`')) err(`database/schema.md 缺少最终表: ${t}`)
    if (!dd.slice(0, dd.indexOf('## `')).includes('`' + t + '`')) err(`database/data-dictionary.md 顶部最终表清单缺少: ${t}`)
  }
  if (/生产库导出\s*74|74\s*KB/.test(ov)) err('database/overview.md 仍声称生产库导出')
  if (!ov.includes('NOT_VERIFIED')) err('database/overview.md 未标注空库/线上未验证')
} else {
  warn('未找到 aim-server migrations，跳过数据库静态解析')
  if (!fs.existsSync(path.join(docsRoot, 'database', 'overview.md'))) err('缺少 database/overview.md')
}

// ---------- 4. SDK golden ----------
const goldenPub = path.join(sdkRoot, 'aim_sdk', 'testdata', 'p7b_public_api.golden.txt')
const goldenInv = path.join(sdkRoot, 'aim_sdk', 'testdata', 'p7b_invoke_registry.golden.txt')
if (fs.existsSync(goldenPub) && fs.existsSync(goldenInv)) {
  const count = (p) => fs.readFileSync(p, 'utf8').split(/\r?\n/).filter((l) => l.trim().length > 0).length
  const pub = count(goldenPub)
  const inv = count(goldenInv)
  info.push(`SDK golden: public=${pub}，invoke=${inv}`)
  const sdkDocs = ['sdk/api-reference.md', 'sdk/architecture.md', 'release/compatibility.md', 'release/index.md'].map(read).join('\n')
  if (!sdkDocs.includes(String(pub))) err(`SDK 文档未包含 public API 实际数量 ${pub}`)
  if (!sdkDocs.includes(String(inv))) err(`SDK 文档未包含 invoke registry 实际数量 ${inv}`)
  const compat = path.join(sdkRoot, 'aim_sdk', 'p7b_compat_test.go')
  if (fs.existsSync(compat)) {
    const ct = fs.readFileSync(compat, 'utf8')
    const m = /wantAPICount\s*=\s*(\d+)/.exec(ct)
    if (m && Number(m[1]) !== pub) warn(`SDK p7b_compat_test.go wantAPICount=${m[1]} 与 golden=${pub} 不一致（已知冲突，未修改源码）`)
  }
} else {
  warn('未找到 aim-core-sdk golden，跳过 SDK API 数量检查')
}
for (const f of formal) {
  const t = fs.readFileSync(f.abs, 'utf8')
  t.split(/\r?\n/).forEach((line, i) => {
    if (/161\s*个导出|导出\s*API\s*161|golden[^\n]*161\s*行/.test(line) && !/(过期|旧文档|仍写|wantAPICount|历史|已撤销)/.test(line)) {
      err(`${f.rel}:${i + 1}: 仍把 161 写成当前 golden/导出数量（应写 165/152，并说明 161 是过期断言）`)
    }
  })
}

// ---------- 5. 域名 / 过时术语 / 响应字段 ----------
const banned = [
  [/api-im\.alsoapp\.com/, '历史废弃域名 api-im.alsoapp.com'],
  [/api-ws\.alsoapp\.com/, '历史废弃域名 api-ws.alsoapp.com'],
  [/Rust\s*SDK/i, '过时术语 Rust SDK（实际为 Go SDK Core）'],
  [/127\.0\.0\.1:10001/, '过时本地地址 127.0.0.1:10001'],
]
const termRules = [
  [/\bconsul\b/i, 'Consul'],
  [/\betcd\b/i, 'etcd'],
  [/\bnacos\b/i, 'Nacos'],
]
const checkText = (f, strict) => {
  const t = fs.readFileSync(f.abs, 'utf8')
  t.split(/\r?\n/).forEach((line, i) => {
    const loc = `${f.rel}:${i + 1}`
    for (const [re, msg] of banned) if (re.test(line)) (strict ? err : warn)(`${loc}: 出现 ${msg}`)
    for (const [re, msg] of termRules) {
      if (re.test(line) && !/(不|禁止|不得|未|非|历史|淘汰|移除|替代|而非|旧文档)/.test(line)) {
        (strict ? err : warn)(`${loc}: 出现当前架构不应依赖的术语 ${msg}（如确为历史说明请标注历史/禁止）`)
      }
    }
    if (strict && /(^|[\s"'])errDlgID\s*:/i.test(line)) err(`${loc}: 出现非真实响应字段 errDlgID`)
    if (strict && /(^|[\s"'])reqID\s*:/i.test(line)) err(`${loc}: 出现非真实响应字段 reqID`)
  })
}
formal.forEach((f) => checkText(f, true))
for (const f of [...reference, ...historical]) checkText(f, false)

const domainsDoc = read('deployment/domains.md')
for (const d of ['api.aim.alsoapp.com', 'ws.aim.alsoapp.com', 'file.aim.alsoapp.com', 'rtc.aim.alsoapp.com']) {
  if (!domainsDoc.includes(d)) err(`deployment/domains.md 缺少正式域名 ${d}`)
}
const rtcDocs = ['architecture/rtc-architecture.md', 'deployment/network.md', 'integration/livekit.md'].map(read).join('\n')
if (!rtcDocs.includes('rtc.group.token.expiring')) err('RTC/WebSocket 文档未包含 rtc.group.token.expiring')
if (!/TURN[^\n]*(未发现|未配置|未验证|NOT_VERIFIED)/.test(rtcDocs)) warn('RTC 文档需明确 TURN 未配置/未验证')

// ---------- 6. 重复标题 / 重复正文 ----------
const titles = new Map()
const bodies = new Map()
for (const f of formal) {
  const t = fs.readFileSync(f.abs, 'utf8')
  const tm = /^title:\s*"?([^"\n]+)"?/m.exec(t)
  if (tm) {
    const k = tm[1].trim()
    if (!titles.has(k)) titles.set(k, [])
    titles.get(k).push(f.rel)
  }
  const b = t.replace(/^---[\s\S]*?---/, '').replace(/\s+/g, ' ').trim()
  if (b.length > 80) {
    if (!bodies.has(b)) bodies.set(b, [])
    bodies.get(b).push(f.rel)
  }
}
for (const [k, v] of titles) if (v.length > 1) err(`重复标题「${k}」: ${v.join(', ')}`)
for (const [, v] of bodies) if (v.length > 1) err(`重复正文: ${v.join(', ')}`)

// ---------- 7. 元数据 & UNKNOWN commit ----------
const ALLOWED = new Set(['IMPLEMENTED', 'PARTIAL', 'PLANNED', 'NOT_VERIFIED', 'BLOCKED', 'DEPRECATED', 'REMOVED'])
const unknownCommit = []
for (const f of formal) {
  const t = fs.readFileSync(f.abs, 'utf8')
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(t)
  if (!fm) { err(`${f.rel}: 缺少 frontmatter`); continue }
  const b = fm[1]
  const get = (k) => { const m = new RegExp(`^${k}:\\s*(.+)$`, 'm').exec(b); return m ? m[1].trim().replace(/^"|"$/g, '') : '' }
  const srcGet = (k) => { const m = new RegExp(`^\\s+${k}:\\s*(.+)$`, 'm').exec(b); return m ? m[1].trim().replace(/^"|"$/g, '') : '' }
  for (const k of ['title', 'description', 'status', 'lastVerified']) if (!get(k)) err(`${f.rel}: 缺少 ${k}`)
  if (get('status') && !ALLOWED.has(get('status'))) err(`${f.rel}: 非法 status ${get('status')}`)
  for (const k of ['repository', 'path', 'commit']) if (!srcGet(k)) err(`${f.rel}: 缺少 source.${k}`)
  if (srcGet('commit') === 'UNKNOWN') unknownCommit.push(f.rel)
}
info.push(`UNKNOWN commit 正式文档 ${unknownCommit.length} 篇`)
if (unknownCommit.length) warn(`UNKNOWN commit（历史来源不可追溯，保留）共 ${unknownCommit.length} 篇: ${unknownCommit.slice(0, 12).join(', ')}${unknownCommit.length > 12 ? ' …' : ''}`)

// ---------- 8. 文档索引统计 & source-versions ----------
const invPath = path.join(docsRoot, 'introduction', 'doc-inventory.md')
if (!fs.existsSync(invPath)) err('缺少 docs/introduction/doc-inventory.md')
else {
  const inv = fs.readFileSync(invPath, 'utf8')
  const m = /^\| 正式文档 \| (\d+) \|/m.exec(inv)
  if (!m) err('doc-inventory.md 缺少正式文档统计行')
  else if (Number(m[1]) !== formal.length) err(`doc-inventory.md 正式文档数 ${m[1]} 与实际 ${formal.length} 不一致，请运行 npm run index`)
  const r = /^\| 自动同步 reference \| (\d+) \|/m.exec(inv)
  if (r && Number(r[1]) !== reference.length) err(`doc-inventory.md reference 数 ${r[1]} 与实际 ${reference.length} 不一致`)
  const a = /^\| 历史审计归档 \| (\d+) \|/m.exec(inv)
  if (a && Number(a[1]) !== historical.length) err(`doc-inventory.md 历史归档数 ${a[1]} 与实际 ${historical.length} 不一致`)
}
const svPath = path.join(repoRoot, 'sources', 'source-versions.json')
if (fs.existsSync(svPath)) {
  try {
    const sv = JSON.parse(fs.readFileSync(svPath, 'utf8'))
    const srcs = sv.sources || sv.repos || sv
    const keys = Array.isArray(srcs) ? srcs.map((x) => x.id || x.repo) : Object.keys(srcs)
    for (const need of ['aim-server', 'aim-core-sdk', 'chat', 'chat-ios', 'aim-web']) {
      if (!JSON.stringify(srcs).includes(need) && !keys.includes(need)) err(`source-versions.json 缺少来源 ${need}`)
    }
  } catch (e) { err(`source-versions.json 解析失败: ${e.message}`) }
} else warn('缺少 sources/source-versions.json')

// ---------- 输出 ----------
console.log(`[consistency] 正式文档 ${formal.length} / reference ${reference.length} / 历史归档 ${historical.length}`)
for (const i of info) console.log('  i ' + i)
if (warnings.length) {
  console.log(`[consistency] 警告 ${warnings.length} 条（不阻断）：`)
  for (const w of warnings) console.log('  ! ' + w)
}
if (errors.length) {
  console.error(`[consistency] 错误 ${errors.length} 条：`)
  for (const e of errors) console.error('  x ' + e)
  process.exit(1)
}
console.log('[consistency] 通过')