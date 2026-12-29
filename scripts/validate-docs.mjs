#!/usr/bin/env node
/**
 * validate-docs.mjs —— 文档结构与状态校验（硬门禁）
 *
 * 检查项：
 *   1. 每篇正式文档必须有 frontmatter，且含 title / description / status / source.repository / source.path / source.commit / lastVerified；
 *   2. status 必须是约定的 7 个取值之一（防止出现“已完成”这类口语状态）；
 *   3. commit 字段存在即可（UNKNOWN 允许，但空值不行）；
 *   4. 自动同步区（reference 目录）允许无 frontmatter，因为内容是源仓库原文。
 *
 * 失败时以非 0 退出，CI 直接挡下。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const docsRoot = path.resolve(__dirname, '..', 'docs')

const ALLOWED_STATUS = new Set([
  'IMPLEMENTED',
  'PARTIAL',
  'PLANNED',
  'BLOCKED',
  'NOT_VERIFIED',
  'DEPRECATED',
  'REMOVED',
])

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, out)
    else if (e.name.toLowerCase().endsWith('.md')) out.push(p)
  }
  return out
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return null
  const body = m[1]
  const get = (key) => {
    const r = body.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))
    return r ? r[1].trim() : ''
  }
  const sourceBlock = body.match(/^source:\s*\n((?:\s{2,}.+\n?)+)/m)
  const src = sourceBlock ? sourceBlock[1] : ''
  const srcGet = (key) => {
    const r = src.match(new RegExp(`^\\s+${key}:\\s*(.+)$`, 'm'))
    return r ? r[1].trim().replace(/^"|"$/g, '') : ''
  }
  return {
    title: get('title'),
    description: get('description'),
    status: get('status'),
    lastVerified: get('lastVerified'),
    repository: srcGet('repository'),
    srcPath: srcGet('path'),
    commit: srcGet('commit'),
  }
}

const files = walk(docsRoot).filter((f) => !f.includes(`${path.sep}reference${path.sep}`))
const errors = []
const warnings = []

for (const file of files) {
  const rel = path.relative(docsRoot, file).replace(/\\/g, '/')
  const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'))
  if (!fm) {
    // 首页与 README 允许无 frontmatter
    if (rel === 'index.md') continue
    errors.push(`${rel}: 缺少 frontmatter`)
    continue
  }
  if (!fm.title) errors.push(`${rel}: frontmatter 缺少 title`)
  if (!fm.description) errors.push(`${rel}: frontmatter 缺少 description`)
  if (!fm.status) errors.push(`${rel}: frontmatter 缺少 status`)
  else if (!ALLOWED_STATUS.has(fm.status)) errors.push(`${rel}: status 非法（${fm.status}），只能是 ${[...ALLOWED_STATUS].join(' / ')}`)
  if (!fm.repository) errors.push(`${rel}: frontmatter 缺少 source.repository`)
  if (!fm.srcPath) errors.push(`${rel}: frontmatter 缺少 source.path`)
  if (!fm.commit) errors.push(`${rel}: frontmatter 缺少 source.commit（无 git 信息请写 UNKNOWN）`)
  if (!fm.lastVerified) errors.push(`${rel}: frontmatter 缺少 lastVerified`)
}

console.log(`[validate-docs] 检查 ${files.length} 篇（已跳过 reference/ 自动同步区）`)
if (warnings.length) {
  console.log(`[validate-docs] 警告 ${warnings.length} 条：`)
  for (const w of warnings) console.log('  ! ' + w)
}
if (errors.length) {
  console.error(`[validate-docs] 失败 ${errors.length} 条：`)
  for (const e of errors) console.error('  x ' + e)
  process.exit(1)
}
console.log('[validate-docs] 通过')