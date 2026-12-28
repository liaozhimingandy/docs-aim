#!/usr/bin/env node
/**
 * scan-secrets.mjs —— 对已落盘的 docs/**\/*.md 做敏感信息扫描，CI 与本地共用。
 * 命中 fail 级规则时退出码 1；占位符/本机开发样例只打印提示。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { scanText } from './lib/secrets.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const docsRoot = path.join(path.resolve(__dirname, '..'), 'docs')

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.vitepress' || e.name === 'node_modules' || e.name === 'public') continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p, acc)
    else if (e.name.endsWith('.md')) acc.push(p)
  }
  return acc
}

const fails = []
const warns = []
for (const file of walk(docsRoot)) {
  const rel = path.relative(docsRoot, file).replace(/\\/g, '/')
  const res = scanText(rel, fs.readFileSync(file, 'utf8'))
  fails.push(...res.fails)
  warns.push(...res.warns)
}

if (warns.length) {
  console.log(`[secrets] 复核提示 ${warns.length} 条（占位符/本机开发样例）：`)
  for (const w of warns.slice(0, 20)) console.log('  ! ' + w)
}
if (fails.length) {
  console.error(`[secrets] 发现 ${fails.length} 处疑似真实密钥：`)
  for (const f of fails.slice(0, 30)) console.error('  x ' + f)
  process.exit(1)
}
console.log('[secrets] 通过，未发现真实密钥')