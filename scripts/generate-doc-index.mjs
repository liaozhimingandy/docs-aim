#!/usr/bin/env node
/**
 * generate-doc-index.mjs —— 生成文档清单与 reference 自动清单，可重复运行。
 * 用法：node scripts/generate-doc-index.mjs | --check
 * 分类：正式文档 / 入口文件 / 自动同步 reference / 历史审计归档。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const docsRoot = path.join(repoRoot, 'docs')
const CHECK = process.argv.includes('--check')

const STATUS_ORDER = ['IMPLEMENTED', 'PARTIAL', 'PLANNED', 'NOT_VERIFIED', 'BLOCKED', 'DEPRECATED', 'REMOVED', 'UNKNOWN']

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
  return { title: pick('title') || (h1 ? h1[1].trim() : path.basename(file, '.md')), status: (pick('status') || 'UNKNOWN').toUpperCase() }
}

function classify(rel) {
  if (rel.includes('/reference/') || rel.startsWith('reference/')) return 'reference'
  if (rel.startsWith('audit/')) return 'audit'
  if (rel === 'index.md' || rel.endsWith('/index.md') || path.basename(rel).toLowerCase() === 'readme.md') return 'entry'
  return 'formal'
}

const all = walk(docsRoot).sort()
const categories = { formal: [], entry: [], reference: [], audit: [] }
const groups = new Map()
const statusCount = new Map()
for (const file of all) {
  const rel = path.relative(docsRoot, file).replace(/\\/g, '/')
  const cat = classify(rel)
  const meta = readMeta(file)
  categories[cat].push({ rel, title: meta.title, status: meta.status })
  if (cat === 'formal') statusCount.set(meta.status, (statusCount.get(meta.status) || 0) + 1)
  if (cat === 'reference') {
    const dir = path.dirname(rel)
    if (!groups.has(dir)) groups.set(dir, [])
    groups.get(dir).push({ rel, title: meta.title })
  }
}

const SEC_LABEL = {
  introduction: '指南', architecture: '系统架构', server: '服务端', sdk: 'SDK Core', api: 'API 与协议',
  clients: '客户端', database: '数据库', integration: '第三方集成', deployment: '部署与运维',
  development: '开发与发布', release: '版本与发布', adr: '技术决策（ADR）', audit: '历史审计', faq: '常见问题',
}

const lines = []
lines.push('---')
lines.push('title: "全站文档清单"')
lines.push('description: "按正式文档、入口文件、自动同步 reference 与历史审计归档分类统计的文档索引，由 scripts/generate-doc-index.mjs 生成"')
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
lines.push('> 本页由 `node scripts/generate-doc-index.mjs` 生成，请勿手工编辑；文档增删后重新执行 `npm run index`。')
lines.push('')
lines.push('| 分类 | 数量 | 口径 |')
lines.push('| --- | --- | --- |')
lines.push(`| 正式文档 | ${categories.formal.length} | 非 reference、非 audit、非入口页的技术文档 |`)
lines.push(`| 入口文件 | ${categories.entry.length} | 首页、各章 \`index.md\` 与 \`README.md\` |`)
lines.push(`| 自动同步 reference | ${categories.reference.length} | \`docs/**/reference/**\` 源仓库原文与自动清单 |`)
lines.push(`| 历史审计归档 | ${categories.audit.length} | \`docs/audit/**\` 历史审计与治理记录（不代表当前实现） |`)
lines.push(`| 合计 | ${all.length} | 全部 Markdown 文件 |`)
lines.push('')
lines.push('## 正式文档状态分布')
lines.push('')
lines.push('| 状态 | 篇数 |')
lines.push('| --- | --- |')
for (const s of STATUS_ORDER) if (statusCount.has(s)) lines.push(`| ${s} | ${statusCount.get(s)} |`)
lines.push('')

const bySection = new Map()
for (const d of categories.formal) {
  const top = d.rel.split('/')[0]
  if (!bySection.has(top)) bySection.set(top, [])
  bySection.get(top).push(d)
}
for (const [top, list] of [...bySection.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  lines.push(`## ${SEC_LABEL[top] || top}`)
  lines.push('')
  lines.push('| 文档 | 状态 |')
  lines.push('| --- | --- |')
  for (const d of list.sort((a, b) => a.rel.localeCompare(b.rel))) {
    lines.push(`| [${d.title}](/${d.rel.replace(/\.md$/, '')}) | ${d.status} |`)
  }
  lines.push('')
}

lines.push('## 入口文件')
lines.push('')
lines.push('| 文件 | 路径 |')
lines.push('| --- | --- |')
for (const d of categories.entry.sort((a, b) => a.rel.localeCompare(b.rel))) lines.push(`| ${d.title} | \`${d.rel}\` |`)
lines.push('')
lines.push('## 自动同步 reference（不可手改）')
lines.push('')
lines.push('| 目录 | 文件数 |')
lines.push('| --- | --- |')
for (const [dir, files] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) lines.push(`| \`${dir}/\` | ${files.length} |`)
lines.push('')
lines.push('历史域名/术语可能保留在 reference 原文中；reference 是同步快照，不代表当前规范。')
lines.push('')
lines.push('## 历史审计归档')
lines.push('')
lines.push(`共 ${categories.audit.length} 篇，位于 \`docs/audit/**\`；仅作历史追溯，状态不代表当前代码。`)
lines.push('')
const auditDirs = new Map()
for (const d of categories.audit) {
  const dir = path.dirname(d.rel)
  auditDirs.set(dir, (auditDirs.get(dir) || 0) + 1)
}
lines.push('| 目录 | 文件数 |')
lines.push('| --- | --- |')
for (const [dir, n] of [...auditDirs.entries()].sort((a, b) => a[0].localeCompare(b[0]))) lines.push(`| \`${dir}/\` | ${n} |`)
lines.push('')

const invPath = path.join(docsRoot, 'introduction', 'doc-inventory.md')
const expected = lines.join('\n')
if (CHECK) {
  const actual = fs.existsSync(invPath) ? fs.readFileSync(invPath, 'utf8') : ''
  if (actual.trim() !== expected.trim()) {
    console.error('[index] docs/introduction/doc-inventory.md 已过期，请运行 npm run index')
    process.exit(1)
  }
  console.log('[index] doc-inventory 校验通过')
} else {
  fs.writeFileSync(invPath, expected, 'utf8')
  console.log(`[index] 正式 ${categories.formal.length} / 入口 ${categories.entry.length} / reference ${categories.reference.length} / 历史 ${categories.audit.length}`)
}

const START = '<!-- AUTO:LIST:START -->'
const END = '<!-- AUTO:LIST:END -->'
let touched = 0
for (const [dirRel, files] of groups.entries()) {
  const indexPath = path.join(docsRoot, dirRel, 'index.md')
  const list = files.filter((f) => path.basename(f.rel) !== 'index.md')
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
      .map((f) => path.basename(f.rel).toLowerCase() === 'readme.md'
        ? `| ${f.rel} | ${f.title.replace(/\|/g, '\\|')} |`
        : `| [${f.rel}](/${f.rel.replace(/\.md$/, '')}) | ${f.title.replace(/\|/g, '\\|')} |`),
    END,
  ].join('\n')
  let text = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : `# ${dirRel}\n`
  const BANNER = '> **历史同步快照**：本目录由 `scripts/sync-sources.mjs` 自动同步，可能滞后于源仓库当前代码；历史域名/术语仅作追溯，当前规范以同域人工文档为准。'
  if (!text.includes('历史同步快照')) {
    if (text.startsWith('---')) {
      const end = text.indexOf('\n---', 3)
      if (end !== -1) {
        const cut = text.indexOf('\n', end + 4)
        text = text.slice(0, cut + 1) + '\n' + BANNER + '\n' + text.slice(cut + 1)
      }
    } else {
      text = BANNER + '\n\n' + text
    }
  }
  if (text.includes(START) && text.includes(END)) {
    text = text.replace(new RegExp(`${START}[\\s\\S]*?${END}`), section)
  } else {
    text = text.trimEnd() + '\n\n' + section + '\n'
  }
  if (CHECK) {
    const current = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : ''
    if (current !== text) {
      console.error(`[index] ${dirRel}/index.md 同步清单已过期`)
      process.exit(1)
    }
  } else {
    fs.writeFileSync(indexPath, text, 'utf8')
    touched++
  }
}
if (!CHECK) console.log(`[index] 更新 ${touched} 个 reference/index.md 的同步清单`)