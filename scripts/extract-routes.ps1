# 从 aim-server 的 internal/api/router.go 解析全部 REST 路由，
# 生成 docs/api/rest/route-table.md（带 frontmatter，commit 取源仓库真实 HEAD）。
#
# 用法（在 docs-aim 仓库根目录）：
#   pwsh ./scripts/extract-routes.ps1 -ServerPath D:\temp\im\workspace\aim-server
#
# 说明：
#   - 只做静态文本解析，不编译、不启动服务；
#   - 解析 `x := y.Group("/prefix")` 形式的嵌套分组，累加前缀；
#   - 输出前按分组排序并统计数量，数量与 router.go 中注册数一致时可直接作为“路由清单准确性”的自检。

param(
  [Parameter(Mandatory = $true)][string]$ServerPath,
  [string]$OutFile = "docs/api/rest/route-table.md"
)

$router = Join-Path $ServerPath "internal/api/router.go"
if (-not (Test-Path -LiteralPath $router)) {
  throw "找不到 $router，请确认 -ServerPath 指向 aim-server 仓库根目录"
}

$lines = Get-Content -LiteralPath $router
$map = @{}
$routes = New-Object System.Collections.Generic.List[object]

foreach ($line in $lines) {
  if ($line -match '(\w+)\s*:=\s*(\w+)\.Group\("([^"]*)"\)') {
    $var = $matches[1]; $parent = $matches[2]; $sub = $matches[3]
    $base = if ($map.ContainsKey($parent)) { $map[$parent] } else { "" }
    $map[$var] = $base + $sub
  }
  elseif ($line -match '(\w+)\.(GET|POST|PUT|DELETE|PATCH)\("([^"]*)"') {
    $group = $matches[1]; $method = $matches[2]; $path = $matches[3]
    $base = if ($map.ContainsKey($group)) { $map[$group] } else { "" }
    $routes.Add([pscustomobject]@{ Method = $method; Path = $base + $path })
  }
}

if ($routes.Count -eq 0) { throw "未解析到任何路由，router.go 结构可能已变化" }

$commit = "UNKNOWN"
Push-Location $ServerPath
try {
  $c = & git rev-parse --short HEAD 2>$null
  if ($LASTEXITCODE -eq 0 -and $c) { $commit = $c.Trim() }
} finally { Pop-Location }

$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine('---')
[void]$sb.AppendLine('title: "REST 路由全表"')
[void]$sb.AppendLine("description: ""由 aim-server internal/api/router.go 自动生成的全部 REST 路由（方法 + 路径），共 $($routes.Count) 条""")
[void]$sb.AppendLine('status: IMPLEMENTED')
[void]$sb.AppendLine('source:')
[void]$sb.AppendLine('  repository: aim-server')
[void]$sb.AppendLine('  path: "internal/api/router.go"')
[void]$sb.AppendLine("  commit: $commit")
[void]$sb.AppendLine("lastVerified: $(Get-Date -Format 'yyyy-MM-dd')")
[void]$sb.AppendLine('---')
[void]$sb.AppendLine('')
[void]$sb.AppendLine('# REST 路由全表')
[void]$sb.AppendLine('')
[void]$sb.AppendLine('本页由 `scripts/extract-routes.ps1` 从 `internal/api/router.go` 解析生成，**不要手工编辑**；路由变更后重新生成。')
[void]$sb.AppendLine('')
[void]$sb.AppendLine('服务端路由**没有 `/api` 前缀**，客户端 base_url 直接指向域名根。除 `/healthz`、`/readyz`、`/auth/logto/exchange`、`/auth/token/refresh`、`/auth/qr/*`、`/auth/get_*_token`、`/rtc/webhook/*` 外，均需要请求头 `token: <AIM Access Token>`。')
[void]$sb.AppendLine('')
[void]$sb.AppendLine('## 按分组统计')
[void]$sb.AppendLine('')
[void]$sb.AppendLine('| 分组 | 接口数 |')
[void]$sb.AppendLine('| --- | --- |')
$groups = $routes | Group-Object { "/" + ($_.Path -split '/')[1] } | Sort-Object Name
foreach ($g in $groups) { [void]$sb.AppendLine("| ``$($g.Name)`` | $($g.Count) |") }
[void]$sb.AppendLine('')
[void]$sb.AppendLine('## 全量路由')
foreach ($g in $groups) {
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine("### $($g.Name)")
  [void]$sb.AppendLine('')
  [void]$sb.AppendLine('| 方法 | 路径 |')
  [void]$sb.AppendLine('| --- | --- |')
  foreach ($r in ($g.Group | Sort-Object Path, Method)) {
    [void]$sb.AppendLine("| $($r.Method) | ``$($r.Path)`` |")
  }
}

$outPath = Join-Path (Get-Location) $OutFile
$dir = Split-Path -Parent $outPath
if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
[System.IO.File]::WriteAllText($outPath, $sb.ToString(), (New-Object System.Text.UTF8Encoding($false)))
Write-Host "生成完成：$outPath（$($routes.Count) 条路由，commit=$commit）"