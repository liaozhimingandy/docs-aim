---
title: "AIM v27.1.0-beta 测试报告"
description: "执行环境： - Windows 10/11 本地机（PowerShell 7.6.4），Docker 28.1.1 - Linux 云主机（vm，Ubuntu）用于 Web 仓库 - 容器镜像：golang:1.27-alpine（CGO=1）、golangci/golangci"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_V27_1_0_BETA_TEST_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


执行环境：
- Windows 10/11 本地机（PowerShell 7.6.4），Docker 28.1.1
- Linux 云主机（`vm`，Ubuntu）用于 Web 仓库
- 容器镜像：`golang:1.27-alpine`（CGO=1）、`golangci/golangci-lint:v2.6.2`
- 本地 Go 工具：`D:\temp\im\go-win\go\bin\go.exe` / `gofmt.exe`（go1.27.5 windows/amd64）
- Gradle：`D:\temp\im\tools\gradle-9.9.4\bin\gradle.bat`，JDK 17（Android Studio JBR），Android SDK 已配置

> 说明：所有数据均来自本轮实际执行的命令输出（日志路径已标注）。未执行项一律如实标注，不以推断代替结果。

## 1. 总览

| 仓库/端 | 检查 | 结果 | 通过/失败 | 备注 |
| --- | --- | --- | --- | --- |
| Server | `gofmt -l` | PASS | 0 未格式化 | 受管代码，容器内 LF 复测 |
| Server | `go build ./...` | PASS | - | |
| Server | `go vet ./...` | PASS | - | |
| Server | `go test ./...` | PASS | **39 包 ok / 0 FAIL** | |
| Server | `golangci-lint run` | BLOCKED | - | 配置 v1 格式 + linter 构建期 Go1.25 < 1.27 |
| SDK Core | `gofmt -l`（排除 third_party） | PASS | 0 | |
| SDK Core | `go vet ./...` | PASS | 0 | |
| SDK Core | `go test ./...` | PASS | **30 包 ok / 0 FAIL** | 修复前为 1 FAIL（`TestOpenViewOnceConcurrentClick`） |
| SDK Core | `go test ./pkg/ephemeral -count=3 -race` | PASS | ok | 并发回归 |
| SDK Core | 回归用例反向验证（抹掉修复后应失败） | PASS（预期失败已复现） | `--- FAIL: ... err = <nil>, want ErrAlreadyConsumed` | 证明用例有效 |
| SDK Core | 版本单测 `TestEmbeddedMatchesBase` | PASS | `ok aim/aim-sdk-core/version` | 27.1.0-beta |
| SDK Core | 跨端一致性 `genprotocol -check` + `check.mjs` | PASS | `CONSISTENCY OK` | methods 98/98、codes 32/32、events 100/100 ×5 平台 |
| Android | `gradle :app:assembleDebug` | PASS | BUILD 成功 | `app-debug.apk` 133,958,331 B |
| Android | `gradle :app:lintDebug` | PASS | **0 errors / 15 warnings** | 17m03s |
| Android | `gradle :app:assembleRelease` | PASS | BUILD SUCCESSFUL（15m23s） | `app-release.apk` 109,684,633 B，versionName `27.1.0-beta` / versionCode `3` |
| iOS | 编译 / XCTest / XCFramework 集成 | **BLOCKED** | - | 无 macOS/Xcode；CI 未获授权推送 |
| Web | `npm run lint`（oxlint） | PASS | **0 errors / 71 warnings** | 131 文件 / 116 规则 |
| Web | `npm test`（vitest） | PASS | **11 files / 51 tests**，0 失败 | 660.92s |
| Web | `npm run build`（`tsc -b` + `vite build`） | PASS | built in 32.46s | `dist/404.html` 生成成功 |

日志证据目录：`D:\temp\im\_logs\`
- `server-build-v27.1.log`、`server-test-v27.1.log`、`server-golangci-v27.1.log`
- `sdk-test-v27.1.log`、`sdk-verify-v27.1.log`
- `android-lint-v27.1.log`、`android-release-v27.1.log`
- `chat\app\build\reports\lint-results-debug.txt|xml|html`

## 2. Server 细节

- 构建：`go build ./...` 无输出即无错误（日志尾部 `BUILD_OK`）。
- 测试范围：单元测试为主；依赖外部服务的集成测试（`sticker_object_it_test.go` 等）默认关闭（需 `AIM_STICKER_IT=1` 等环境变量），本轮**未开启**，因此未连接生产/测试数据库。
- 未执行：`go test -race ./...`（全量 race 超本轮窗口）、独立测试库空库迁移、Kafka/RustFS/WebSocket 端到端。

## 3. SDK Core 细节（含缺陷复现与修复验证）

1. 首轮全量 `go test ./...`（Docker，CGO=1）：31 包 ok，`pkg/ephemeral` 出现
   `--- FAIL: TestOpenViewOnceConcurrentClick`。
2. 隔离复跑：`-run TestOpenViewOnceConcurrentClick -count=20 -race` → 20/20 PASS ⇒ 判定为**时序依赖缺陷**，非 flaky 测试。
3. 定位与修复：`OpenViewOnce` 在 `GetLifecycle` 判定与 `acquire` 登记之间缺少复检（详见 SDK 审计报告 P1-01）。
4. 修复后：`go test ./pkg/ephemeral -count=3 -race` → ok；`go test ./...` → 30 包 ok / 0 FAIL。
5. 反向验证：把复检代码块从只读副本中删除后单跑新用例 → 失败（`err = <nil>, want ErrAlreadyConsumed`），证明用例能锁住缺陷。
6. 一致性门：先把 `D:\temp\im\go-win\go\bin` 加入 PATH（否则 `check.mjs` 报 `spawnSync go ENOENT`），再 `CONSISTENCY OK`。

## 4. Android 细节

- Debug：`app-debug.apk` = 133,958,331 B（2026-12-27 00:45:10），Debug 构建未报错。
- Lint：`lintDebug` BUILD SUCCESSFUL（17m03s，786 tasks），报告 `0 errors, 15 warnings`；告警类型见 Android 审计报告 §3。
- Release：`gradle :app:assembleRelease --no-daemon` → **BUILD SUCCESSFUL in 15m23s**（753 tasks，含 `validateSigningRelease`/`packageRelease`/`shrinkReleaseRes`）。产物：
  - `app\build\outputs\apk\release\app-release.apk` = **109,684,633 B**
  - `output-metadata.json`：`versionCode=3`、`versionName=27.1.0-beta`、`applicationId=com.alsoapp.aim`
  - 结论：Release 构建 PASS，且构建期版本号与产品版本 `v27.1.0-beta` 一致（可在构建产物元数据层核对，非人工推断）。
- 未执行：`testDebugUnitTest`、`connectedAndroidTest`（需 AVD/真机）、真机核心流程回归。

## 5. Web 细节

- 仓库在 Linux 云主机（`vm`）：`/home/user/aim-web`，`fix/audit-web-seq-and-session @09dc1e4`。
- `npm run lint`：`Found 71 warnings and 0 errors. Finished in 1.2s on 131 files with 116 rules`。
- `npm test`：11 个测试文件、51 个用例全部通过；含 `EmojiPicker`、`MessageBubble` 组件测试与 `messageOrder`（含超 2^53 seq 精度边界）、`authSession`、`qrLogin`、`gatewayUrl`、`messageRecall` 等单元测试。
- `npm run build`：`tsc -b` 无类型错误；vite 产物输出正常；`postbuild` 写入 `dist/404.html`。
- 未执行：Playwright E2E、`npm audit`、长列表性能基线。

## 6. 跨端一致性测试（未执行，BLOCKED）

以下用例**全部未执行**，不使用 Mock 冒充：

| 用例 | 状态 | 阻塞原因 |
| --- | --- | --- |
| Android 发送 → iOS 接收 / iOS → Android / Web → 移动端 | 未执行 | 无真机与可用测试账号；iOS 端无法构建 |
| 消息撤回、Reaction、Sticker、@ 提醒、已读、阅后即焚、一次性查看 | 未执行 | 同上 |
| 多设备消息同步、断线重连、RTC 呼叫事件 | 未执行 | 同上 |

已完成的**静态/协议层**一致性替代证据：
- 跨端契约门 `CONSISTENCY OK`（98/98 方法、32/32 错误码、100/100 事件，覆盖 web/react-native/ios/android/flutter）。
- 序列号传输约定核对：Web `normalizeSeq` 单测覆盖超 2^53 场景（按字符串处理），与"BIGINT 序列号按字符串传输"一致。

## 7. 未执行项汇总

| 项目 | 原因 |
| --- | --- |
| iOS 编译/XCTest/XCFramework 集成 | 无 macOS 环境；CI 未授权 |
| Server 全量 `-race`、空库迁移、集成业务测试 | 时间窗口 / 需独立测试库 |
| Android 单测与 Instrumentation | 需 AVD/真机 |
| Web Playwright E2E | 需完整本地全栈 |
| 跨端真机 E2E | 无真机与账号授权 |
| 依赖 CVE 扫描（go/npm/gradle/SPM） | 未执行（见依赖治理报告） |