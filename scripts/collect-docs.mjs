#!/usr/bin/env node
/**
 * collect-docs.mjs —— 一次性文档归集器
 *
 * 作用：把散落在各仓库里、已经核对过的 Markdown 重新归集到 docs-aim 的统一信息架构下。
 * 规则（与 migration/DOCUMENT_COLLECTION_MANIFEST.md 一一对应）：
 *   1. 只处理 collect-plan.json 里显式声明的文件/目录，不做无白名单递归复制；
 *   2. 复制时统一补 frontmatter（title / description / status / source），来源 Commit 取自源仓库真实 HEAD；
 *   3. 相对链接按 collect-plan.json 的映射表重写，映射不到的原样保留，交给 validate-links.mjs 兜；
 *   4. 绝不覆盖 docs-aim 里手工维护的正式文档（dest 已存在且非本脚本生成则跳过并记录）。
 *
 * 用法：
 *   node scripts/collect-docs.mjs            # 执行归集
 *   node scripts/collect-docs.mjs --dry-run  # 只打印计划
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const planPath = path.join(repoRoot, 'migration', 'collect-plan.json')
const docsRoot = path.join(repoRoot, 'docs')

const dryRun = process.argv.includes('--dry-run')

const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'))
const roots = plan.roots

function gitHead(dir) {
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
  } catch {
    return 'UNKNOWN'
  }
}

const commitCache = new Map()
function commitOf(repoKey) {
  if (!commitCache.has(repoKey)) {
    const root = roots[repoKey]
    commitCache.set(repoKey, root && fs.existsSync(root) ? gitHead(root) : 'UNKNOWN')
  }
  return commitCache.get(repoKey)
}

function firstHeading(md) {
  const m = md.match(/^#{1,2}\s+(.+)$/m)
  return m ? m[1].trim() : ''
}

function firstParagraph(md) {
  const body = md.replace(/^---[\s\S]*?---\s*/, '')
  for (const block of body.split(/\n{2,}/)) {
    let t = block.trim()
    if (!t) continue
    if (t.startsWith('#') || t.startsWith('|') || t.startsWith('```') || t.startsWith('>')) continue
    // 去掉列表符号与 Markdown 链接语法，避免 description 里出现失效的相对链接
    t = t
      .replace(/^\s*[-*+]\s+/, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/`/g, '')
    return t.replace(/\s+/g, ' ').trim().slice(0, 140)
  }
  return ''
}

/**
 * VitePress 用 Vue 编译器处理 Markdown 产物，正文里裸写的 <userID>、<a$b> 会被当成 HTML 标签导致构建失败。
 * 这里把代码块之外的、行内代码之外的 '<' 转义成 &lt;，保留可读性且不破坏代码示例。
 */
function escapeAngleBrackets(md) {
  const lines = md.split(/\r?\n/)
  let inFence = false
  return lines
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence
        return line
      }
      if (inFence) return line
      // mustache 必须整行处理：Vue 对 <code> 内的 {{ }} 也会做插值
      const safe = line.replace(/\{\{/g, '&#123;&#123;')
      return safe
        .split(/(`[^`]*`)/)
        .map((seg, i) =>
          i % 2 === 1 ? seg : seg.replace(/<(?=[A-Za-z0-9_/$:./!])/g, '&lt;'),
        )
        .join('')
    })
    .join('\n')
}

/** 在归集后按 collect-plan.linkAliases 改写已知失效的相对链接（目标是站点路径）。 */
function applyLinkAliases(md) {
  const aliases = plan.linkAliases || {}
  let out = md
  for (const [from, to] of Object.entries(aliases)) {
    out = out.split(`](${from})`).join(`](${to})`)
  }
  return out
}

function yamlEscape(value) {
  return String(value)
    .replace(/\r?\n/g, ' ')
    .replace(/\\/g, '\\\\')   // 反斜杠必须先转义，否则 Windows 路径会被 YAML 当成非法转义
    .replace(/"/g, '\\"')
}

function buildFrontmatter({ title, description, status, repoKey, srcRel }) {
  const lines = ['---']
  lines.push(`title: "${yamlEscape(title)}"`)
  if (description) lines.push(`description: "${yamlEscape(description)}"`)
  lines.push(`status: ${status}`)
  lines.push('source:')
  lines.push(`  repository: ${plan.repoNames[repoKey] || repoKey}`)
  lines.push(`  path: "${srcRel.replace(/\\/g, '/')}"`)
  lines.push(`  commit: ${commitOf(repoKey)}`)
  lines.push(`lastVerified: ${plan.lastVerified}`)
  lines.push('---')
  return lines.join('\n') + '\n\n'
}

/** 把源文档里的相对链接按 dest 映射重写；映射不到的原样保留。 */
function rewriteLinks(md, fromAbs, toAbs, linkMap) {
  const fromDir = path.dirname(fromAbs)
  return md.replace(/\]\(([^)\s]+?)(#[^)]*)?\)/g, (all, target, hash = '') => {
    if (/^(https?:|mailto:|#|\/)/.test(target)) return all
    const resolved = path.resolve(fromDir, decodeURI(target))
    const mapped = linkMap.get(path.normalize(resolved))
    if (!mapped) return all
    let rel = path.relative(path.dirname(toAbs), mapped).replace(/\\/g, '/')
    rel = rel.replace(/\.md$/, '')
    if (!rel.startsWith('.')) rel = './' + rel
    return `](${rel}${hash})`
  })
}

function expandEntries() {
  const out = []
  for (const item of plan.items) {
    const root = roots[item.repo]
    if (!root) throw new Error(`collect-plan 里没有声明仓库根目录：${item.repo}`)
    const fromAbs = path.join(root, item.from)
    if (/[*?]/.test(item.from)) {
      const dir = path.dirname(fromAbs)
      if (!fs.existsSync(dir)) {
        out.push({ repo: item.repo, fromAbs, toAbs: null, missing: true })
        continue
      }
      const names = fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isFile() && d.name.toLowerCase().endsWith('.md'))
        .map((d) => d.name)
        .sort()
      if (names.length === 0) {
        out.push({ repo: item.repo, fromAbs, toAbs: null, missing: true, note: '目录存在但没有 .md 文件' })
        continue
      }
      for (const name of names) {
        const base = name.replace(/\.md$/i, '')
        out.push({
          repo: item.repo,
          fromAbs: path.join(dir, name),
          toAbs: path.join(docsRoot, item.to, `${item.slugPrefix || ''}${slugify(base)}.md`),
          status: item.status || 'NOT_VERIFIED',
        })
      }
      continue
    }
    if (!fs.existsSync(fromAbs)) {
      out.push({ repo: item.repo, fromAbs, toAbs: null, missing: true })
      continue
    }
    out.push({ repo: item.repo, fromAbs, toAbs: path.join(docsRoot, item.to), status: item.status || 'NOT_VERIFIED' })
  }
  return out
}

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-z0-9\u4e00-\u9fa5-]/g, '')
}

const entries = expandEntries()
const linkMap = new Map()
for (const e of entries) {
  if (e.toAbs) linkMap.set(path.normalize(e.fromAbs), e.toAbs)
}

const rows = []
let copied = 0
let skipped = 0

for (const e of entries) {
  if (!e.toAbs) {
    rows.push({ repo: e.repo, from: path.relative(roots[e.repo] || '', e.fromAbs), to: '-', status: 'MISSING', note: '源文件不存在' })
    continue
  }
  if (!dryRun && fs.existsSync(e.toAbs)) {
    const existing = fs.readFileSync(e.toAbs, 'utf8')
    if (!/^---[\s\S]*?source:\n[\s\S]*?---/.test(existing)) {
      rows.push({
        repo: e.repo,
        from: path.relative(roots[e.repo], e.fromAbs),
        to: path.relative(repoRoot, e.toAbs),
        status: 'SKIPPED',
        note: '目标已存在且由人工维护，未覆盖',
      })
      skipped++
      continue
    }
  }

  const raw = fs.readFileSync(e.fromAbs, 'utf8')
  const srcRel = path.relative(roots[e.repo], e.fromAbs)
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  const body = fmMatch ? raw.slice(fmMatch[0].length) : raw
  const fmText = fmMatch ? fmMatch[1] : ''
  const statusFromSource = (fmText.match(/status:\s*([A-Z_]+)/) || [])[1]
  const title = firstHeading(body) || path.basename(e.fromAbs, '.md')
  const description = firstParagraph(body)
  // 源文件已有 frontmatter 时保留其正文里的 # 标题，避免渲染出两个 H1
  const cleanedBody = body.replace(/^#\s+.*\r?\n/, '')
  const out = buildFrontmatter({
    title,
    description,
    status: statusFromSource || e.status,
    repoKey: e.repo,
    srcRel,
  }) + escapeAngleBrackets(applyLinkAliases(rewriteLinks(cleanedBody, e.fromAbs, e.toAbs, linkMap)))

  rows.push({
    repo: e.repo,
    from: srcRel,
    to: path.relative(repoRoot, e.toAbs),
    status: 'COPIED',
    note: statusFromSource ? `源文档自带状态 ${statusFromSource}` : '',
  })
  copied++
  if (!dryRun) {
    fs.mkdirSync(path.dirname(e.toAbs), { recursive: true })
    fs.writeFileSync(e.toAbs, out, 'utf8')
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  dryRun,
  copied,
  skipped,
  rows,
}
fs.mkdirSync(path.join(repoRoot, 'migration'), { recursive: true })
fs.writeFileSync(path.join(repoRoot, 'migration', 'collect-result.json'), JSON.stringify(report, null, 2), 'utf8')

// 同步刷新人工可读清单
const manifestPath = path.join(repoRoot, 'migration', 'DOCUMENT_COLLECTION_MANIFEST.md')
const lines = []
lines.push('# 文档归集清单')
lines.push('')
lines.push('> 本文件由 `scripts/collect-docs.mjs` 生成，记录每份源文档的真实来源、目标位置与处理结果。')
lines.push('> 状态含义：COPIED = 已归集；SKIPPED = 目标已有人工维护版本，未覆盖；MISSING = 源文件已不存在。')
lines.push('')
lines.push(`- 生成时间：${report.generatedAt}`)
lines.push(`- 归集文件数：${copied}，跳过：${skipped}`)
lines.push(`- 源仓库根目录：`)
for (const [k, v] of Object.entries(roots)) {
  lines.push(`  - \`${k}\` → \`${v}\`（HEAD ${commitOf(k).slice(0, 7)}）`)
}
lines.push('')
lines.push('| 来源仓库 | 原始路径 | 目标路径 | 结果 | 备注 |')
lines.push('| --- | --- | --- | --- | --- |')
for (const r of rows) {
  lines.push(`| ${r.repo} | \`${r.from}\` | \`${r.to}\` | ${r.status} | ${r.note || ''} |`)
}
lines.push('')
fs.writeFileSync(manifestPath, lines.join('\n'), 'utf8')

console.log(`[collect] copied=${copied} skipped=${skipped} dryRun=${dryRun}`)
console.log(`[collect] manifest → ${path.relative(repoRoot, manifestPath)}`)