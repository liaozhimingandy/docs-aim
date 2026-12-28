/**
 * sanitize.mjs —— 原始文档进入 VitePress 前的安全化处理
 *
 * VitePress 用 Vue 编译 Markdown，原始仓库里的文档常带三类"毒"：
 *   1. 裸尖括号（`<userID>`、`<br>` 等未闭合标签）→ Invalid end tag / missing end tag
 *   2. `{{ ... }}`（Docker/Go 模板示例）→ Error parsing JavaScript expression
 *   3. 指向未同步文件的相对链接 → VitePress dead link 检查直接失败
 * 这里统一处理，保证自动同步区能构建通过，同时不改变正文语义。
 */

export function escapeAngleBrackets(md) {
  const lines = md.split('\n')
  let inFence = false
  return lines
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence
        return line
      }
      if (inFence) return line
      return line
        .split(/(`[^`]*`)/)
        .map((seg, i) => {
          if (i % 2 === 1) return seg
          return seg.replace(/<(?=[A-Za-z0-9_$:./!])/g, '&lt;')
        })
        .join('')
    })
    .join('\n')
}

export function escapeMustache(md) {
  return md
    .split('\n')
    .map((line) => (line.includes('{{') ? line.split('{{').join('&#123;&#123;') : line))
    .join('\n')
}

/** 把指向不存在文件的相对 .md 链接降级为纯文本，避免 VitePress dead link 报错 */
export function pruneDeadLinks(md, existsFn) {
  return md.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (whole, text, href) => {
    if (/^(https?:|mailto:|tel:|#|\/)/.test(href)) return whole
    const [target] = href.split('#')
    if (!target.toLowerCase().endsWith('.md')) return whole
    return existsFn(target) ? whole : text
  })
}

/**
 * 本机开发地址（http://localhost:13000/index 这类）会被 VitePress 当成站内链接做死链检查，
 * 而 VitePress 1.6 的 ignoreDeadLinks 对该形态不生效（已用最小用例复现）。
 * 这里把链接目标改成协议相对写法 //host:port/...，VitePress 按外链跳过，读者点击仍落在本机服务上。
 */
export function relativizeLocalUrls(md) {
  return md.replace(/(\]\()https?:\/\/(localhost|127\.0\.0\.1)([:/])/g, '$1//$2$3')
}

export function sanitize(md, existsFn) {
  let out = md
  if (existsFn) out = pruneDeadLinks(out, existsFn)
  out = relativizeLocalUrls(out)
  out = escapeAngleBrackets(out)
  out = escapeMustache(out)
  return out
}