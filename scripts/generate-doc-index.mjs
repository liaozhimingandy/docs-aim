#!/usr/bin/env node
/**
 * generate-doc-index.mjs —— 生成两类索引，全部可重复运行：
 *
 *   1. docs/introduction/doc-inventory.md
 *      全站文档清单：按一级目录分组，列标题 + 状态，统计各状态数量。
 *   2. docs/**\/reference/index.md 中的自动清单区
 *      在 `<!-- AUTO:LIST:START -->` 与 `<!-- AUTO:LIST:END -->` 之间写入同步文件清单，
 *      标记外的正文（人工写的说明）原样保留。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const docsRoot = path.join(repoRoot, 'docs')

const STATUS_ORDER = [
  'IMPLEMENTED',
  'PARTIAL',
  'PLANNED',
  'NOT_VERIFIED',
  'BLOCKED',
  'DEPRECATED',
  'REMOVED',
  'UNKNOWN',
]

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.vitepress' || e.name === 'node_modules' || e.name === 'public') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, acc)
    else if (e.name.endsWith('.md')) acc.push(p)
  }
  return acc
}

function readMeta(file) {
  const text = fs.readFileSync(file, 'utf8')
  const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
  const pick = (key) => {
    if (!fm) return ''
    const m = new RegExp(`^${key}\\s*:\\s*"?(.*?)"?\\s*$`, 'm').exec(fm[1])
    return m ? m[1] : ''
  }
  const h1 = /^#\s+(.+)$/m.exec(text.replace(/^---[\s\S]*?---/, ''))
  return {
    title: pick('title') || (h1 ? h1[1].trim() : path.basename(file, '.md')),
    status: (pick('status') || 'UNKNOWN').toUpperCase(),
    text,
  }
}

// ---------- 1. 全站清单 ----------
const all = walk(docsRoot).filter((f) => path.basename(f) !== 'README.md')
const groups = new Map()
const statusCount = new Map()

for (const file of all) {
  const rel = path.relative(docsRoot, file).replace(/\\/g, '/')
  if (rel === 'index.md') continue
  const isRef = rel.includes('/reference/')
  const top = rel.split('/')[0]
  const meta = readMeta(file)
  if (!isRef) {
    statusCount.set(meta.status, (statusCount.get(meta.status) || 0) + 1)
  }
  if (!groups.has(top)) groups.set(top, { manual: [], auto: new Map() })
  const g = groups.get(top)
  if (isRef) {
    const dir = path.dirname(rel)
    if (!g.auto.has(dir)) g.auto.set(dir, [])
    g.auto.get(dir).push({ rel: path.basename(file) === 'index.md' ? null : rel, title: meta.title })
  } else if (path.basename(file) !== 'index.md') {
    g.manual.push({ rel, title: meta.title, status: meta.status })
  }
}

const SEC_LABEL = {
  introduction: '指南',
  architecture: '系统架构',
  server: '服务端',
  sdk: 'SDK Core',
  api: 'API 与协议',
  clients: '客户端',
  database: '数据库',
  integration: '第三方集成',
  deployment: '部署与运维',
  development: '开发与发布',
  adr: '技术决策（ADR）',
  audit: '历史审计',
  faq: '常见问题',
}

const lines = []
lines.push('---')
lines.push('title: "全站文档清单"')
lines.push('description: "按一级目录汇总的文档索引，含状态统计与自动同步区文件数，由 scripts/generate-doc-index.mjs 生成"')
lines.push('status: IMPLEMENTED')
lines.push('source:')
lines.push('  repository: docs-aim')
lines.push('  path: "docs/**"')
lines.push('  commit: UNKNOWN')
lines.push(`lastVerified: ${new Date().toISOString().slice(0, 10)}`)
lines.push('---')
lines.push('')
lines.push('# 全站文档清单')
lines.push('')
lines.push('> 本页由 `node scripts/generate-doc-index.mjs` 生成，请勿手工编辑；文档增删后重新执行即可。')
lines.push('')

const totalManual = [...groups.values()].reduce((n, g) => n + g.manual.length, 0)
const totalAuto = [...groups.values()].reduce(
  (n, g) => n + [...g.auto.values()].reduce((m, arr) => m + arr.filter((x) => x.rel).length, 0),
  0,
)
lines.push(`人工维护文档 **${totalManual}** 篇，自动同步原文 **${totalAuto}** 篇。`)
lines.push('')
lines.push('## 状态分布（仅统计人工维护文档）')
lines.push('')
lines.push('| 状态 | 篇数 |')
lines.push('| --- | --- |')
for (const s of STATUS_ORDER) {
  if (statusCount.has(s)) lines.push(`| ${s} | ${statusCount.get(s)} |`)
}
lines.push('')

for (const [top, g] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const label = SEC_LABEL[top] || top
  const autoCount = [...g.auto.values()].reduce((m, arr) => m + arr.filter((x) => x.rel).length, 0)
  lines.push(`## ${label}`)
  lines.push('')
  if (g.manual.length) {
    lines.push('| 文档 | 状态 |')
    lines.push('| --- | --- |')
    for (const d of g.manual.sort((a, b) => a.rel.localeCompare(b.rel))) {
      const href = '/' + d.rel.replace(/\.md$/, '')
      lines.push(`| [${d.title}](${href}) | ${d.status} |`)
    }
    lines.push('')
  }
  if (autoCount) {
    lines.push(`自动同步原文 ${autoCount} 篇，见 ${[...g.auto.keys()].map((d) => '`' + d + '/`').join('、')}。`)
    lines.push('')
  }
}

fs.writeFileSync(path.join(docsRoot, 'introduction', 'doc-inventory.md'), lines.join('\n'), 'utf8')
console.log(`[index] 全站清单：人工 ${totalManual} 篇，自动同步 ${totalAuto} 篇`)

// ---------- 2. reference 目录的自动清单 ----------
const START = '<!-- AUTO:LIST:START -->'
const END = '<!-- AUTO:LIST:END -->'
let touched = 0

for (const [top, g] of groups.entries()) {
  void top
  for (const [dirRel, files] of g.auto.entries()) {
    const indexPath = path.join(docsRoot, dirRel, 'index.md')
    const list = files.filter((f) => f.rel)
    const section = [
      START,
      '## 同步文件清单（自动生成）',
      '',
      `共 ${list.length} 个文件，按路径排序。本区由 \`scripts/generate-doc-index.mjs\` 维护。`,
      '',
      '| 文件 | 标题 |',
      '| --- | --- |',
      ...list
        .sort((a, b) => a.rel.localeCompare(b.rel))
        .map((f) => {
          const link = f.rel.startsWith(dirRel) ? '/' + f.rel.replace(/\.md$/, '') : f.rel
          return `| [${f.rel}](${link}) | ${f.title.replace(/\|/g, '\\|')} |`
        }),
      END,
    ].join('\n')

    let text = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : `# ${dirRel}\n`
    if (text.includes(START) && text.includes(END)) {
      text = text.replace(new RegExp(`${START}[\\s\\S]*?${END}`), section)
    } else {
      text = text.trimEnd() + '\n\n' + section + '\n'
    }
    fs.writeFileSync(indexPath, text, 'utf8')
    touched++
  }
}
console.log(`[index] 更新 ${touched} 个 reference/index.md 的同步清单`)