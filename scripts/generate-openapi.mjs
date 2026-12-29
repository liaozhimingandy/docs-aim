#!/usr/bin/env node
// 将 route-table.md 中全部真实路由同步到 docs/public/api/aim-openapi.yaml：
//  - 已人工维护的 path/operation 原样保留（不覆盖已有 schema/示例）
//  - 缺失的 path/operation 追加为“路径级生成操作”（x-aim-generated: true），字段细节指向 REST 手册与 Handler 源码
//  - OpenAPI 路径参数从 Express 风格 :param 转为标准 {param}，并记录 x-aim-route-path 以便对拍
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const tablePath = path.join(root, 'docs', 'api', 'rest', 'route-table.md')
const openapiPath = path.join(root, 'docs', 'public', 'api', 'aim-openapi.yaml')
const checkOnly = process.argv.includes('--check')

const rows = []
for (const line of fs.readFileSync(tablePath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\|\s*(GET|POST|PUT|DELETE|PATCH)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*\[详情\]\(\.\/([^)#]+)#([^)]+)\)/)
  if (m) rows.push({ method: m[1], path: m[2], title: m[3].trim(), module: m[4].trim(), auth: m[5].trim(), file: m[6], anchor: m[7] })
}
if (!rows.length) { console.error('route-table.md 未解析到路由'); process.exit(1) }

const oaPath = (p) => p.replace(/:([A-Za-z0-9_]+)/g, '{$1}')

let text = fs.readFileSync(openapiPath, 'utf8')
const lines = text.split(/\r?\n/)
const pathsIdx = lines.findIndex((l) => /^paths:\s*$/.test(l))
if (pathsIdx < 0) { console.error('OpenAPI 缺少 paths: 段'); process.exit(1) }
const header = lines.slice(0, pathsIdx + 1)
const body = lines.slice(pathsIdx + 1)

// 解析现有 path 块
const blocks = []
let cur = null
for (const line of body) {
  const pm = line.match(/^  (\/[^\s:]+):\s*$/)
  if (pm) {
    cur = { key: pm[1], lines: [line], methods: new Set() }
    blocks.push(cur)
    continue
  }
  if (cur) {
    cur.lines.push(line)
    const mm = line.match(/^    (get|post|put|delete|patch):\s*$/)
    if (mm) cur.methods.add(mm[1].toUpperCase())
  }
}
const byKey = new Map(blocks.map((b) => [b.key, b]))
const existingOps = new Set()
for (const b of blocks) for (const m of b.methods) existingOps.add(`${m} ${b.key}`)

function opLines(r) {
  const out = []
  const tags = r.module
  const summary = `${r.title}`
  const desc = `由 route-table.md 生成的路径级 OpenAPI 操作（x-aim-generated=true），请求/响应字段与业务语义见 REST 手册：/api/rest/${r.file.replace(/\.md$/, '')}#${r.anchor}；鉴权：${r.auth}；源码：internal/api/router.go → Handler。`
  out.push(`    ${r.method.toLowerCase()}:`)
  out.push(`      tags: [${tags}]`)
  out.push(`      summary: ${JSON.stringify(summary)}`)
  out.push(`      description: ${JSON.stringify(desc)}`)
  out.push(`      operationId: ${JSON.stringify(r.method.toLowerCase() + '_' + r.path.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, ''))}`)
  out.push(`      x-aim-generated: true`)
  out.push(`      x-aim-route-path: ${JSON.stringify(r.path)}`)
  out.push(`      x-aim-doc: ${JSON.stringify(`/api/rest/${r.file.replace(/\.md$/, '')}#${r.anchor}`)}`)
  // 鉴权：无需鉴权的探测/公开接口显式 security: []
  if (/无强制鉴权|无需|公开|探针/.test(r.auth) || r.path === '/healthz' || r.path === '/readyz') out.push(`      security: []`)
  const pathParams = [...r.path.matchAll(/:([A-Za-z0-9_]+)/g)].map((m) => m[1])
  if (pathParams.length) {
    out.push(`      parameters:`)
    for (const p of pathParams) {
      out.push(`        - name: ${p}`)
      out.push(`          in: path`)
      out.push(`          required: true`)
      out.push(`          schema:`)
      out.push(`            type: string`)
    }
  }
  if (r.method !== 'GET') {
    out.push(`      requestBody:`)
    out.push(`        required: false`)
    out.push(`        content:`)
    out.push(`          application/json:`)
    out.push(`            schema:`)
    out.push(`              type: object`)
    out.push(`              description: ${JSON.stringify('请求字段以 REST 手册该接口小节与 Handler/DTO 源码为准（未自动解析的自定义 Handler 不虚构字段）')}`)
  }
  out.push(`      responses:`)
  out.push(`        "200":`)
  out.push(`          description: ${JSON.stringify('业务响应包装 ApiResponse（errCode=0 成功；业务错误通常仍返回 HTTP 200）')}`)
  out.push(`          content:`)
  out.push(`            application/json:`)
  out.push(`              schema:`)
  out.push(`                $ref: "#/components/schemas/ApiResponse"`)
  return out
}

let added = 0
for (const r of rows) {
  const key = oaPath(r.path)
  const opKey = `${r.method} ${key}`
  if (existingOps.has(opKey)) continue
  let b = byKey.get(key)
  if (!b) {
    b = { key, lines: [`  ${key}:`], methods: new Set(), isNew: true }
    blocks.push(b)
    byKey.set(key, b)
  }
  // 若是已有 path 块，去掉末尾空行再加 operation，保持缩进正确
  while (b.lines.length && b.lines[b.lines.length - 1].trim() === '') b.lines.pop()
  b.lines.push(...opLines(r))
  b.methods.add(r.method)
  existingOps.add(opKey)
  added++
}

if (checkOnly) {
  const missing = rows.filter((r) => {
    const key = oaPath(r.path)
    const b = byKey.get(key)
    return !b || !b.methods.has(r.method)
  })
  if (missing.length) {
    console.error(`OpenAPI 缺少 ${missing.length} 条路由：${missing.slice(0, 10).map((r) => `${r.method} ${r.path}`).join(', ')}`)
    process.exit(1)
  }
  console.log(`[generate-openapi] --check OK（${rows.length} 条路由均已收录）`)
  process.exit(0)
}

// 更新顶层 info.description 覆盖声明（仅首次替换旧文案）
text = [...header, ...blocks.flatMap((b) => b.lines)].join('\n').replace(/\n*$/, '\n')
text = text.replace(/    \*\*覆盖声明（必读）\*\*\n(?:    .*\n)+?(?=  contact:)/, `    **覆盖声明（必读）**
    - 全量 257 条 REST 路由（与 \`docs/api/rest/route-table.md\` 一致）已收录；其中核心接口为人工维护的完整 schema 与示例，其余为 \`x-aim-generated: true\` 的路径级生成操作（字段细节见 \`docs/api/rest/<module>.md\` 对应锚点与 Handler 源码）。
    - OpenAPI 路径参数采用标准 \`{param}\` 写法；原始 Express 路径保存在 \`x-aim-route-path\`。
    - 字段以 \`third_party/aim-protocol\` DTO 与 Handler 源码为唯一权威，人工维护示例中的值为假数据。
`)
fs.writeFileSync(openapiPath, text)
console.log(`[generate-openapi] 新增 ${added} 条操作；共 ${rows.length} 条路由，${byKey.size} 个 path`)
