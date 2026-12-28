#!/usr/bin/env node
/**
 * validate-links.mjs —— 内部链接校验（硬门禁）
 *
 * 规则（与 VitePress cleanUrls 一致）：
 *   - 忽略 http(s)、mailto、纯锚点；
 *   - 以 / 开头视为站点根路径，映射到 docs/ 下；
 *   - ./ 与 ../ 视为相对当前文件；
 *   - 目标可以是 .md、目录（找 index.md）、或 public/ 下的静态资源；
 *   - 带 .md 后缀的链接允许（VitePress 会重写），不带后缀也允许。
 *
 * 失败时列出全部死链并以非 0 退出。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const docsRoot = path.join(repoRoot, 'docs')
const publicRoot = path.join(docsRoot, 'public')

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (e.name === 'public' || e.name === 'node_modules') continue
      walk(p, out)
    } else if (e.name.toLowerCase().endsWith('.md')) out.push(p)
  }
  return out
}

function existsTarget(base, rawTarget) {
  const candidates = [
    base,
    base + '.md',
    path.join(base, 'index.md'),
  ]
  if (rawTarget) candidates.push(path.join(publicRoot, rawTarget.replace(/^\//, '')))
  return candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())
}

const files = walk(docsRoot)
const broken = []
let checked = 0

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8')
  // 只校验正文，frontmatter 里的 description 不做链接解析
  const text = raw.replace(/^---\r?\n[\s\S]*?\r?\n---/, '')
  const rel = path.relative(docsRoot, file).replace(/\\/g, '/')
  const linkRe = /\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g
  let m
  while ((m = linkRe.exec(text))) {
    let target = m[1]
    if (/^(https?:|mailto:|tel:|#|\/\/)/.test(target)) continue
    target = target.split('#')[0]
    if (!target) continue
    checked++
    let base
    if (target.startsWith('/')) base = path.join(docsRoot, target)
    else base = path.resolve(path.dirname(file), target)
    if (!existsTarget(base, target)) broken.push(`${rel} -> ${m[1]}`)
  }
}

console.log(`[validate-links] 检查 ${files.length} 篇、${checked} 个内部链接`)
if (broken.length) {
  console.error(`[validate-links] 死链 ${broken.length} 个：`)
  for (const b of [...new Set(broken)]) console.error('  x ' + b)
  process.exit(1)
}
console.log('[validate-links] 通过')