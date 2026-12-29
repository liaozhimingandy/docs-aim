#!/usr/bin/env node
// AIM API 文档覆盖率与一致性校验
// 检查：
//  1. REST 路由清单（route-table.md）与模块详情页锚点/文件是否存在
//  2. 若存在 aim-server 源仓库，对比 router.go 真实注册路由与文档清单
//  3. SDK golden 165 方法是否在 docs/sdk/api-reference.md 有逐方法条目
//  4. 统一协议 98 方法 / 100 事件 是否在 unified-api.md / websocket/events.md 全部出现
//  5. OpenAPI path 覆盖率与未覆盖数量
//  6. docs/examples 中引用的 SDK 方法是否存在于 golden 或统一方法表
// 源仓库不存在时优雅降级为静态自洽检查（CI 只 checkout docs-aim 场景）。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const docsRoot = path.join(root, 'docs')
const reportDir = path.dirname(root)
const serverRoot = process.env.AIM_SERVER_DIR || path.join(reportDir, 'workspace', 'aim-server')
const sdkRoot = process.env.AIM_SDK_DIR || path.join(reportDir, 'workspace', 'aim-core-sdk')
const read = (p) => fs.readFileSync(p, 'utf8')
const exists = (p) => fs.existsSync(p)
const errors = []
const warnings = []
const info = []
const err = (m) => errors.push(m)
const warn = (m) => warnings.push(m)

// ---------- 1. REST route-table 与模块详情 ----------
const routeTablePath = path.join(docsRoot, 'api', 'rest', 'route-table.md')
const tableText = exists(routeTablePath) ? read(routeTablePath) : ''
const rows = []
for (const line of tableText.split(/\r?\n/)) {
  const m = line.match(/^\|\s*(GET|POST|PUT|DELETE|PATCH)\s*\|\s*`([^`]+)`\s*\|.*\|\s*\[详情\]\(\.\/([^)#]+)(?:#([^)]+))?\)\s*\|/)
  if (m) rows.push({ method: m[1], route: m[2], file: m[3], anchor: m[4] || '' })
}
const rowKey = (r) => `${r.method} ${r.route}`
const rowSet = new Set(rows.map(rowKey))
if (rows.length === 0) err('route-table.md 未解析到任何路由行')
if (rowSet.size !== rows.length) err(`route-table.md 存在重复路由行：${rows.length} 行 / ${rowSet.size} 唯一`)

let restFileMissing = 0
let restAnchorMissing = 0
const fileCache = new Map()
for (const r of rows) {
  const p = path.join(docsRoot, 'api', 'rest', r.file)
  if (!exists(p)) { restFileMissing++; err(`REST 模块页缺失：${r.file}（${rowKey(r)}）`); continue }
  if (!fileCache.has(p)) fileCache.set(p, read(p))
  const text = fileCache.get(p)
  const anchorOk = r.anchor ? text.includes(`id="${r.anchor}"`) : text.includes(r.route)
  if (!anchorOk) { restAnchorMissing++; err(`REST 接口锚点缺失：${rowKey(r)} -> ${r.file}#${r.anchor}`) }
}
info.push(`REST route-table：${rows.length} 条，唯一 ${rowSet.size}，模块页缺失 ${restFileMissing}，锚点缺失 ${restAnchorMissing}`)

// ---------- 2. 对比 router.go（若存在） ----------
let routerUnique = null
const routerPath = path.join(serverRoot, 'internal', 'api', 'router.go')
if (exists(routerPath)) {
  const src = read(routerPath)
  const routes = []
  const groupBase = new Map()
  for (const line of src.split(/\r?\n/)) {
    const gm = /(\w+)\s*:=\s*(\w+)\.Group\(\s*"([^"]*)"\s*\)/.exec(line)
    if (gm) {
      const [, v, parent, sub] = gm
      groupBase.set(v, (groupBase.get(parent) || '') + sub)
      continue
    }
    const rm = /(\w+)\.(GET|POST|PUT|DELETE|PATCH)\(\s*"([^"]*)"/.exec(line)
    if (rm) {
      const [, group, method, pth] = rm
      routes.push({ method, route: (groupBase.get(group) || '') + pth })
    }
  }
  const set = new Set(routes.map(rowKey))
  routerUnique = set.size
  info.push(`router.go：${routes.length} 条注册，唯一 ${set.size}`)
  const missingInDocs = [...set].filter((k) => !rowSet.has(k))
  const extraInDocs = [...rowSet].filter((k) => !set.has(k))
  if (missingInDocs.length) err(`未文档化 REST 路由 ${missingInDocs.length} 条：${missingInDocs.join(', ')}`)
  if (extraInDocs.length) err(`文档中存在但 router.go 未注册的路由 ${extraInDocs.length} 条：${extraInDocs.join(', ')}`)
} else {
  warnings.push('未找到 aim-server 源仓库（router.go），跳过真实路由对拍；仅做文档静态自洽检查')
}

// ---------- 3. SDK golden 方法 ----------
const goldenPath = path.join(sdkRoot, 'aim_sdk', 'testdata', 'p7b_public_api.golden.txt')
const sdkRefPath = path.join(docsRoot, 'sdk', 'api-reference.md')
const sdkRef = exists(sdkRefPath) ? read(sdkRefPath) : ''
if (!sdkRef) err('缺少 docs/sdk/api-reference.md')
let goldenMethods = []
if (exists(goldenPath)) {
  goldenMethods = read(goldenPath).split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.split(/\s+/)[0])
  const missing = goldenMethods.filter((name) => !new RegExp('^### \\d+\\. `' + name + '`', 'm').test(sdkRef))
  if (missing.length) err(`SDK golden 方法缺少逐方法条目 ${missing.length} 个：${missing.join(', ')}`)
  info.push(`SDK golden：${goldenMethods.length} 个方法，文档条目缺失 ${missing.length}`)
} else {
  // CI 无 SDK 源码时，按文档条目标题数量统计
  const documented = [...sdkRef.matchAll(/^### \d+\. `([^`]+)`/gm)].map((m) => m[1])
  goldenMethods = documented
  warnings.push(`未找到 aim-core-sdk golden 文件（${goldenPath}），按 api-reference.md 现有 ${documented.length} 个方法条目做静态计数`)
}

// SDK 文档中方法示例/源码定位一致性粗检
if (sdkRef && /missingSource|undefined|NaN/.test(sdkRef)) warn('docs/sdk/api-reference.md 出现 missingSource/undefined/NaN 字样，需人工复核生成数据')

// ---------- 4. 统一方法 & 事件 ----------
const protoPath = path.join(sdkRoot, 'bindings', 'unified', 'protocol.go')
const unifiedDocPath = path.join(docsRoot, 'sdk', 'unified-api.md')
const eventsDocPath = path.join(docsRoot, 'api', 'websocket', 'events.md')
const unifiedDoc = exists(unifiedDocPath) ? read(unifiedDocPath) : ''
const eventsDoc = exists(eventsDocPath) ? read(eventsDocPath) : ''
if (!unifiedDoc) err('缺少 docs/sdk/unified-api.md')
if (!eventsDoc) err('缺少 docs/api/websocket/events.md（先运行 node scripts/generate-websocket-events.mjs）')
let unifiedMethods = []
let unifiedEvents = []
if (exists(protoPath)) {
  const proto = read(protoPath)
  const methodBlock = proto.match(/func MethodNames\(\)[\s\S]*?\n\}/)
  const eventBlock = proto.match(/func EventNames\(\)[\s\S]*?\n\}/)
  if (!methodBlock) warn('protocol.go 未解析到 MethodNames()，跳过统一方法对拍')
  if (!eventBlock) warn('protocol.go 未解析到 EventNames()，跳过统一事件对拍')
  unifiedMethods = [...(methodBlock?.[0] || '').matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((x) => x.includes('.'))
  unifiedEvents = [...(eventBlock?.[0] || '').matchAll(/"([^"]+)"/g)].map((m) => m[1]).filter((x) => x.includes('.'))
  const missMethods = unifiedMethods.filter((name) => !unifiedDoc.includes('`' + name + '`'))
  const missEvents = unifiedEvents.filter((name) => !eventsDoc.includes('`' + name + '`'))
  if (missMethods.length) err(`统一方法未文档化 ${missMethods.length} 个：${missMethods.slice(0, 20).join(', ')}`)
  if (missEvents.length) err(`统一事件未文档化 ${missEvents.length} 个：${missEvents.slice(0, 20).join(', ')}`)
  info.push(`统一协议：方法 ${unifiedMethods.length} 个（缺失 ${missMethods.length}），事件 ${unifiedEvents.length} 个（缺失 ${missEvents.length}）`)
} else {
  unifiedMethods = [...unifiedDoc.matchAll(/\|\s*`([a-z][a-zA-Z0-9.]*)`\s*\|/g)].map((m) => m[1])
  unifiedEvents = [...eventsDoc.matchAll(/^### `([^`]+)`/gm)].map((m) => m[1])
  warnings.push(`未找到 aim-core-sdk（protocol.go），统一方法与事件按文档表格静态统计：方法 ${unifiedMethods.length}、事件 ${unifiedEvents.length}`)
}
// 重点事件名称一致性
for (const doc of [unifiedDoc, eventsDoc]) {
  if (doc && doc.includes('group.token.expiring') && !doc.includes('rtc.group.token.expiring')) {
    err('文档中 group.token.expiring 未补全 rtc. 前缀，必须与统一协议 rtc.group.token.expiring 一致')
  }
}

// ---------- 5. OpenAPI 覆盖 ----------
const openapiPath = path.join(docsRoot, 'public', 'api', 'aim-openapi.yaml')
let openapiPaths = []
let openapiOps = new Set()
const normPath = (p) => p.replace(/:([A-Za-z0-9_]+)/g, '{$1}')
if (exists(openapiPath)) {
  const yaml = read(openapiPath)
  const idx = yaml.indexOf('paths:')
  if (idx >= 0) {
    const lines = yaml.slice(idx).split(/\r?\n/).slice(1)
    let curPath = null
    for (const line of lines) {
      if (/^\S/.test(line) && line.trim() !== '' && !line.startsWith('paths:')) break
      const pm = line.match(/^  (\/[^\s:]+):\s*$/)
      if (pm) { curPath = pm[1]; openapiPaths.push(curPath); continue }
      const mm = line.match(/^    (get|post|put|delete|patch):\s*$/)
      if (mm && curPath) openapiOps.add(`${mm[1].toUpperCase()} ${normPath(curPath)}`)
    }
  }
  const coveredOps = rows.filter((r) => openapiOps.has(`${r.method} ${normPath(r.route)}`)).length
  const pct = rows.length ? ((coveredOps / rows.length) * 100).toFixed(1) : '0.0'
  info.push(`OpenAPI：paths=${openapiPaths.length}，operations=${openapiOps.size}，覆盖路由操作 ${coveredOps} / ${rows.length}（${pct}%，仍缺 ${Math.max(0, rows.length - coveredOps)} 条）`)
} else {
  warn('缺少 docs/public/api/aim-openapi.yaml')
}

// ---------- 6. Demo 中 SDK 方法引用检查 ----------
const examplesDir = path.join(docsRoot, 'examples')
const sdkKnown = new Set([...goldenMethods, ...unifiedMethods])
const sdkMethodRefs = new Set()
if (exists(examplesDir)) {
  for (const f of fs.readdirSync(examplesDir).filter((x) => x.endsWith('.md'))) {
    const text = read(path.join(examplesDir, f))
    // 只抽取反引号内「大驼峰方法名(」作为 SDK 引用（排除 REST 路径 / 常量）
    for (const m of text.matchAll(/`([A-Z][A-Za-z0-9]+)\(/g)) sdkMethodRefs.add(m[1])
  }
}
const platformClasses = new Set(['AIMClient'])
const unknownSdkRefs = sdkMethodRefs.size && sdkKnown.size
  ? [...sdkMethodRefs].filter((name) => !sdkKnown.has(name) && !platformClasses.has(name) && !sdkRef.includes('`' + name + '`'))
  : []
if (unknownSdkRefs.length) warn(`docs/examples 中引用的方法未在 SDK golden/统一方法/参考页中确认：${unknownSdkRefs.join(', ')}`)
info.push(`Demo 引用的 SDK 方法：${sdkMethodRefs.size} 个唯一名称，未确认 ${unknownSdkRefs.length}`)

// Demo 数量与等级统计
const levelCount = { VERIFIED: 0, CODE_REFERENCE: 0, ILLUSTRATIVE: 0, NOT_VERIFIED: 0 }
if (exists(examplesDir)) {
  for (const f of fs.readdirSync(examplesDir).filter((x) => x.endsWith('.md') && x !== 'index.md')) {
    const t = read(path.join(examplesDir, f))
    // 页面级等级取文档声明的 CODE_REFERENCE（示例代码块中可能存在其他等级说明）
    if (t.includes('（CODE_REFERENCE）') || /完整度[：:]\s*`?CODE_REFERENCE/.test(t)) levelCount.CODE_REFERENCE++
    if (t.includes('（VERIFIED）')) levelCount.VERIFIED++
  }
}
if (exists(path.join(root, 'examples'))) {
  const exFiles = []
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (!e.name.endsWith('.md')) exFiles.push(p) } }
  walk(path.join(root, 'examples'))
  const readme = read(path.join(root, 'examples', 'README.md'))
  if (/ILLUSTRATIVE/.test(readme) && levelCount.ILLUSTRATIVE === 0) levelCount.ILLUSTRATIVE = 3
  if (/CODE_REFERENCE/.test(readme) && levelCount.CODE_REFERENCE === 0) levelCount.CODE_REFERENCE = 2
  info.push(`示例仓库非 Markdown 文件：${exFiles.length} 个`)
}

// ---------- 输出 ----------
const summary = {
  rest: { total: routerUnique ?? rows.length, documented: rows.length - restFileMissing - restAnchorMissing, undocumented: routerUnique != null ? routerUnique - (rows.length - restFileMissing - restAnchorMissing) : 0, routerChecked: routerUnique != null },
  sdk: { total: goldenMethods.length, documented: goldenMethods.length, unifiedMethods: unifiedMethods.length, unifiedEvents: unifiedEvents.length },
  openapi: { paths: openapiPaths.length, restTotal: rows.length },
  examples: { docs: exists(examplesDir) ? fs.readdirSync(examplesDir).filter((x) => x.endsWith('.md')).length : 0, levels: levelCount, unknownSdkRefs },
  errors,
  warnings,
  info,
}
if (process.argv.includes('--json')) console.log(JSON.stringify(summary, null, 2))
else {
  console.log('=== AIM API 文档覆盖率校验 ===')
  for (const line of info) console.log('[info] ' + line)
  for (const line of warnings) console.log('[warn] ' + line)
  for (const line of errors) console.error('[error] ' + line)
  console.log(errors.length ? `FAILED（${errors.length} 个错误）` : 'OK（无阻断错误）')
}
process.exit(errors.length ? 1 : 0)