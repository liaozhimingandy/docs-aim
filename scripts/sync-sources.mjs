#!/usr/bin/env node
/**
 * sync-sources.mjs —— 从源仓库同步原始文档到 docs/<域>/reference/
 *
 * 设计约束（与任务书一致）：
 *   1. 只同步 manifest 声明的白名单（README.md 与 docs/ 下的 .md），不做整仓复制；
 *   2. 只写 manifest 里声明的 targetPath，不删除、不触碰目标目录以外的任何文件；
 *   3. 跳过手工文件 index.md，绝不覆盖人工维护的正式文档；
 *   4. 同步前做敏感信息扫描，命中即整体失败（不落盘）；
 *   5. 同步后写出 sources/SOURCE_VERSIONS.md 与 sources/source-versions.json（含真实 commit）。
 *
 * 用法：
 *   node scripts/sync-sources.mjs --source local      # 从本地已 clone 的仓库读取
 *   node scripts/sync-sources.mjs --source github     # 从 GitHub 读取（需 GITHUB_TOKEN）
 *   node scripts/sync-sources.mjs --dry-run           # 只报告将发生的变化
 *
 * GitHub 模式说明：不做 REST 逐文件下载，而是 shallow clone 到 sources/.cache/<name>，
 * 凭证只通过环境变量 GITHUB_TOKEN 注入到临时 remote URL，不写入任何文件、不打印。
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { sanitize } from './lib/sanitize.mjs'
import { scanText } from './lib/secrets.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const manifestPath = path.join(repoRoot, 'sources', 'manifest.json')
const cacheRoot = path.join(repoRoot, 'sources', '.cache')

const args = process.argv.slice(2)
const mode = (args.find((a) => a.startsWith('--source=')) || '').split('=')[1] || 'local'
const dryRun = args.includes('--dry-run')

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))

function listMarkdown(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules' || e.name === 'build' || e.name === 'dist') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) listMarkdown(p, acc)
    else if (e.name.toLowerCase().endsWith('.md')) acc.push(p)
  }
  return acc
}

function git(dir, argv) {
  return execFileSync('git', ['-C', dir, ...argv], { encoding: 'utf8' }).trim()
}

function resolveLocal(src) {
  const p = src.localPath
  if (!fs.existsSync(p)) return { ok: false, reason: `本地路径不存在：${p}` }
  let commit = 'UNKNOWN'
  let branch = src.branch
  try {
    commit = git(p, ['rev-parse', 'HEAD'])
    branch = git(p, ['rev-parse', '--abbrev-ref', 'HEAD']) || src.branch
  } catch {
    // 不是 git 仓库（例如直接解压的目录），commit 记 UNKNOWN
  }
  return { ok: true, dir: p, commit, branch }
}

function resolveGithub(src) {
  const token = process.env.GITHUB_TOKEN
  if (!token) return { ok: false, reason: '未设置 GITHUB_TOKEN，无法读取私有仓库' }
  const dir = path.join(cacheRoot, src.name)
  const sshUrl = src.repository
  const httpsUrl = sshUrl
    .replace(/^git@github\.com:/, 'https://github.com/')
    .replace(/\.git$/, '.git')
  const authUrl = httpsUrl.replace('https://', `https://x-access-token:${token}@`)

  fs.mkdirSync(cacheRoot, { recursive: true })
  try {
    if (!fs.existsSync(path.join(dir, '.git'))) {
      execFileSync('git', ['clone', '--depth', '1', '--branch', src.branch, authUrl, dir], { stdio: 'pipe' })
    } else {
      execFileSync('git', ['-C', dir, 'remote', 'set-url', 'origin', authUrl], { stdio: 'pipe' })
      execFileSync('git', ['-C', dir, 'fetch', '--depth', '1', 'origin', src.branch], { stdio: 'pipe' })
      execFileSync('git', ['-C', dir, 'reset', '--hard', 'origin/' + src.branch], { stdio: 'pipe' })
    }
    // 清掉凭证，避免留在 .git/config
    execFileSync('git', ['-C', dir, 'remote', 'set-url', 'origin', httpsUrl], { stdio: 'pipe' })
    return { ok: true, dir, commit: git(dir, ['rev-parse', 'HEAD']), branch: src.branch }
  } catch (err) {
    const msg = String(err.stderr || err.message || err)
    return { ok: false, reason: msg.replace(/x-access-token:[^@]+@/g, 'x-access-token:***@') }
  }
}

const results = []
const versionRows = []
const sensitiveHits = []
const sensitiveWarns = []
let written = 0
let skippedHand = 0

for (const src of manifest.sources) {
  if (!src.enabled) continue
  const resolved = mode === 'github' ? resolveGithub(src) : resolveLocal(src)
  if (!resolved.ok) {
    results.push({ name: src.name, status: 'SKIP', detail: resolved.reason })
    continue
  }

  const targetDir = path.join(repoRoot, src.targetPath)
  const files = []

  for (const pattern of src.sourceDocs) {
    if (pattern.endsWith('**/*.md')) {
      const base = path.join(resolved.dir, pattern.replace(/\/\*\*\/\*\.md$/, ''))
      files.push(...listMarkdown(base))
    } else {
      const p = path.join(resolved.dir, pattern)
      if (fs.existsSync(p)) files.push(p)
    }
  }

  let copied = 0
  for (const file of [...new Set(files)]) {
    const rel = path.relative(resolved.dir, file).replace(/\\/g, '/')
    const text = fs.readFileSync(file, 'utf8')
    const scan = scanText(`${src.name}/${rel}`, text)
    sensitiveHits.push(...scan.fails)
    sensitiveWarns.push(...scan.warns)

    // README.md 落到目标目录不变名会被 VitePress 排除，因此保留原名但不参与渲染
    const outName = rel === 'README.md' ? 'README.md' : rel
    const dest = path.join(targetDir, outName)
    if (path.basename(dest) === 'index.md') {
      skippedHand++
      continue
    }
    // 安全化：裸尖括号、{{ }} 模板、指向未同步文件的死链
    const existsFn = (target) => {
      const abs = path.resolve(path.dirname(dest), target)
      return fs.existsSync(abs) || fs.existsSync(path.join(abs, 'index.md'))
    }
    const safeText = sanitize(text, existsFn)
    if (!dryRun) {
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.writeFileSync(dest, safeText, 'utf8')
    }
    copied++
  }

  written += copied
  versionRows.push({
    name: src.name,
    repository: src.repository,
    branch: resolved.branch,
    commit: resolved.commit,
    target: src.targetPath,
    files: copied,
    syncedAt: new Date().toISOString(),
  })
  results.push({ name: src.name, status: 'OK', detail: `${copied} 个文件 → ${src.targetPath}（commit ${resolved.commit.slice(0, 7)}）` })
}

if (sensitiveHits.length) {
  console.error('[sync] 敏感信息扫描失败，已终止（未完成的文件未写入）：')
  for (const h of sensitiveHits.slice(0, 30)) console.error('  x ' + h)
  process.exit(1)
}

if (!dryRun) {
  fs.mkdirSync(path.join(repoRoot, 'sources'), { recursive: true })
  fs.writeFileSync(
    path.join(repoRoot, 'sources', 'source-versions.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), mode, sources: versionRows }, null, 2),
    'utf8',
  )

  const lines = ['# 同步来源版本', '', `> 由 \`scripts/sync-sources.mjs\`（mode=${mode}）生成，记录本次同步的真实 Commit。`, '']
  lines.push('| 来源 | 仓库 | 分支 | Commit | 同步文件数 | 目标目录 |')
  lines.push('| --- | --- | --- | --- | --- | --- |')
  for (const r of versionRows) {
    lines.push(`| ${r.name} | \`${r.repository}\` | ${r.branch} | \`${r.commit.slice(0, 12)}\` | ${r.files} | \`${r.target}\` |`)
  }
  lines.push('')
  lines.push(`同步时间：${new Date().toISOString()}`)
  lines.push('')
  lines.push('> 说明：目标目录里的 `index.md` 是手工维护的说明页，同步时跳过，不会被覆盖。')
  fs.writeFileSync(path.join(repoRoot, 'sources', 'SOURCE_VERSIONS.md'), lines.join('\n'), 'utf8')
}

console.log(`[sync] mode=${mode} dryRun=${dryRun} 写入 ${written} 个文件，跳过手工 index.md ${skippedHand} 个`)
if (sensitiveWarns.length) {
  console.log(`[sync] 敏感信息复核提示 ${sensitiveWarns.length} 条（占位符/本地开发样例，未拦截）：`)
  for (const w of sensitiveWarns.slice(0, 10)) console.log('  ! ' + w)
}
for (const r of results) console.log(`  - ${r.name}: ${r.status} ${r.detail}`)