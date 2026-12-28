/**
 * secrets.mjs —— 文档敏感信息扫描规则（sync-sources 与 scan-secrets 共用）
 *
 * 分级：
 *   fail —— 真实密钥特征，必须阻断构建/同步；
 *   warn —— 占位符或本机开发样例（`your_password`、`aim:aim123@127.0.0.1`），只提示不阻断。
 */
const RULES = [
  { name: '私钥', re: /-----BEGIN (RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: 'GitHub Token', re: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'AWS Access Key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: '明文密码赋值', re: /(password|passwd|secret|token)\s*[:=]\s*["'][^"'\s]{12,}["']/i },
  { name: 'PostgreSQL 连接串带密码', re: /postgres(ql)?:\/\/[^\s:]+:[^\s@]+@/ },
]

const PLACEHOLDER_RE =
  /(your_|xxx|changeme|change_me|placeholder|example|<[^>]+>|\$\{|\*{3}|123456|aim123)/i
const LOCAL_DEV_RE = /(127\.0\.0\.1|localhost|host\.docker\.internal)/i

export function scanText(label, text) {
  const fails = []
  const warns = []
  text.split(/\r?\n/).forEach((line, i) => {
    for (const rule of RULES) {
      if (!rule.re.test(line)) continue
      const where = `${label}:${i + 1} 命中「${rule.name}」`
      const benign =
        PLACEHOLDER_RE.test(line) || (LOCAL_DEV_RE.test(line) && rule.name.startsWith('PostgreSQL'))
      if (benign) warns.push(where)
      else fails.push(where)
    }
  })
  return { fails, warns }
}