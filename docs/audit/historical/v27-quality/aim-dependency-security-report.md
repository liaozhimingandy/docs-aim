---
title: "依赖与安全治理报告（v27.1.0-beta）"
description: "审计对象：Server（Go Modules）、SDK Core（Go Modules）、Android（Gradle）、iOS（SwiftPM）、Web（npm）。 原则：不做无收益的大规模升级，不为追新破坏构建，不替换核心框架；升级必须给出原版本、新版本、原因、兼容性分析、测"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_DEPENDENCY_SECURITY_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


审计对象：Server（Go Modules）、SDK Core（Go Modules）、Android（Gradle）、iOS（SwiftPM）、Web（npm）。
原则：不做无收益的大规模升级，不为追新破坏构建，不替换核心框架；升级必须给出原版本、新版本、原因、兼容性分析、测试结果。

## 1. 结论摘要

| 端 | 依赖清单 | 本轮变更 | 已知高危漏洞 | 结论 |
| --- | --- | --- | --- | --- |
| Server | Go Modules（`go.mod`） | 无 | 未做 CVE 扫描（见 §6） | 维持现状，构建/测试通过 |
| SDK Core | Go Modules | 无 | 未做 CVE 扫描 | 维持现状，构建/测试/一致性通过 |
| Android | Gradle + AAR | 无（未改 AGP/Kotlin/Compose 版本） | 未做扫描 | 维持现状，Debug/Release/Lint 通过 |
| iOS | SwiftPM（LiveKit 等）+ vendored AIMSDK | 无 | 未做扫描 | 维持现状，静态审计通过（构建 BLOCKED） |
| Web | npm（`package-lock.json` 已锁定） | 无 | 未做 `npm audit` | 维持现状，lint/test/build 通过 |

**本轮没有任何依赖被升级或删除**——原因见 §2：没有"确认无用"或"确认可安全升级"的证据，按任务书"不做没有收益的大规模升级"处理。

## 2. 为什么本轮零依赖变更（逐端说明）

### Server / SDK Core（Go）

- 依赖以 `go.mod` + `go.sum` 锁定；`go build ./...` 与 `go test ./...` 均通过，说明依赖图完整可用。
- 未执行 `go mod tidy -diff`：`tidy` 会重排/删除"看起来未引用"的模块，但 AIM 存在 build tag、`tools/` 子命令、`third_party` 替换（`replace`）等隐式引用，误删风险高于收益，需人工逐条核对后单独执行。
- 明确的**配置级**问题已记录：`third_party/aim-tools` 的 Kafka/xtls 提供 `InsecureSkipVerify` 开关（值来自 yaml）。审计结论：**不是硬编码跳过校验**，7 处全部为配置驱动，保留（运维内网调试需要）。
- `golangci-lint` 无法执行（见 Server P2-03），因此**没有得到"未使用依赖/安全规则"的机器结论**，这是本报告的已知缺口。

### Android（Gradle）

- 未升级 AGP / Kotlin / Compose / Gradle（Gradle 9.9.4 已能完成 Debug+Release+Lint）。
- 依赖风险点：`core/aim-sdk/libs/aim-sdk-release.aar` 为**本地随仓库提交的二进制产物**（当前为 27.0.0-beta）。它不受任何依赖管理器约束，版本漂移只能靠人工比对——本轮通过版本统一章节记录该风险（见发布准备报告）。
- 未接入依赖漏洞扫描（如 OWASP dependency-check）：引入需要额外网络与数据库，且会与当前构建脚本产生额外失败面，本轮不做。

### iOS（SwiftPM）

- 仓库内有 `project.yml`（XcodeGen）与 vendored `sdk/`；第三方主要是 LiveKit。
- 由于**无 macOS 环境**，`swift package resolve`、版本解析、编译均未执行 → 依赖层面只能做静态确认（`#if canImport(LiveKit)` 存在编译期降级路径，缺少 LiveKit 时抛 `rtc_engine_not_ready`，不会崩）。
- 状态：**BLOCKED**，不做任何依赖改动。

### Web（npm）

- `package-lock.json`（189,881 B）已锁定，`node_modules` 与锁文件一致，构建可复现。
- 抽查结果：React 19 / MUI 9 / Vite 8 / TypeScript 7 均为当前主版本；`oxlint` 0 error；无 `console.log`、无 mock 依赖进入生产构建。
- 未执行 `npm audit`：需要访问 npm 审计端点；本轮窗口内未做，标记为待办（不代之以"看起来没问题"的结论）。
- 体积警告（`index` 847 kB、`CallProvider` 649 kB）属打包策略问题而非依赖冗余，已在 Web 报告 P2-05 记录。

## 3. 安全专项核对（本轮实际检查项）

| 检查项 | Server | SDK | Android | iOS | Web |
| --- | --- | --- | --- | --- | --- |
| 硬编码 `InsecureSkipVerify`/跳过 TLS | 0（7 处为配置驱动，见 §2） | 0（`core/tls.go` 有单测断言 `MinVersion>=TLS12`、`InsecureSkipVerify=false`） | 0 | 0 | 0（遵守浏览器信任模型） |
| Token/密码/消息正文进日志 | 0 命中（`internal/` 检索） | 未发现 | 未发现 | 0 处 `print(` | 0 处 `console.log` |
| 生产域名强制 TLS | — | — | `network_security_config.xml` 对 api/ws/file/rtc 显式 `cleartextTrafficPermitted="false"` | `ServerConfig.isSecure` 校验 https/wss 前缀 | 同源 https |
| 测试密钥进入生产配置 | 未见（`.env.bak-*` 为部署备份，未跟踪） | 未见 | 未见 | 未见 | 未见（devtools 仅非生产可见） |
| 越权/IDOR 抽查 | 未做专项渗透（需运行态与测试账号） | — | — | — | — |
| 依赖 CVE | 未扫描 | 未扫描 | 未扫描 | 未扫描 | 未扫描 |

## 4. 版本锁定的可复现性

- Go：`go.mod` + `go.sum` 双锁，容器内 `-mod=mod` 构建可复现。
- Gradle：`gradle-wrapper` + 版本目录（如项目使用），本轮用固定 `gradle-9.9.4` 与固定 JDK 17。
- npm：`package-lock.json` 锁定，`npm run build` 两次结果一致（32.46s，产物 hash 稳定）。
- XCFramework/AAR：**二进制随仓库提交**，是当前唯一的"不可复现"环节 → 建议后续改为 CI 产物 + 校验和（见发布准备报告）。

## 5. 建议的后续动作（需批准后执行）

1. Server/SDK 各跑一次 `go mod tidy -diff` 并人工评审 diff（不要直接 `-w`）。
2. 把 `.golangci.yml` 迁到 v2 格式，并让 CI 使用「Go 版本 ≥ 项目 Go」的 linter 镜像，恢复 `unused`/`gosec` 类规则。
3. Web 执行 `npm audit --omit=dev`，只处理 High/Critical 且可安全升级的项。
4. Android 接入 dependency-check 作为**只报告不阻断**的任务，先积累基线。
5. AAR/XCFramework 改为 CI 产物 + SHA-256 记录，仓库不再提交二进制。

## 6. 诚实声明

本报告**没有**给出"依赖无漏洞"的结论：本轮未执行任何 CVE/漏洞数据库扫描，只完成了"构建可用、锁文件一致、危险 API 未滥用"这一层的核对。凡未执行的项目均在上文标注为未执行/BLOCKED，不以推断代替证据。