---
title: "开发环境、构建与测试"
description: "隔离测试库（推荐，需 Docker）："
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "development/DEVELOPMENT_AND_BUILD.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（工具链版本来自真实工程）；未执行项显式标注
> 适用范围：所有开发者
> 最后更新时间：2026-12-28

## 1. 环境矩阵

| 组件 | 版本要求 | 用于 |
| --- | --- | --- |
| Go | 1.27（`go.mod`） | Server / SDK Core |
| JDK | **17** | Android |
| Android SDK | compileSdk 36、minSdk 24、targetSdk 34 | Android |
| Kotlin | 2.2.10 | Android |
| Node.js | 以云主机实际为准（NOT_VERIFIED） | Web |
| Xcode | macOS + 最新稳定版 | iOS |
| Docker | 含 Compose v2 | 基础设施 |
| PostgreSQL | 19 | Server |
| Redis | 7.x（镜像由 `REDIS_IMAGE` 指定） | Server |
| Python | 3.x（文档校验脚本可选） | 文档 |

## 2. 仓库与目录

```
D:\temp\im\workspace\aim-server     # Go 服务端
D:\temp\im\workspace\aim-core-sdk   # Go SDK Core
D:\temp\im\chat                     # Android
D:\temp\im\chat-ios                 # iOS
云主机 /home/user/aim-web            # Web（本地 D:\temp\im\aim-web 为空壳）
D:\temp\im\docs                     # 本统一文档
```

## 3. 服务端构建与测试

```powershell
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
$env:GOCACHE="D:\temp\im\.cache\go-build"   # C 盘紧张时把缓存放 D 盘
$env:GOFLAGS="-p=2"
cd D:\temp\im\workspace\aim-server
go build ./...
go vet ./...
go test ./... -count=1
```

隔离测试库（推荐，需 Docker）：

```powershell
docker run -d --name aim-team-test-pg -p 55433:5432 -e POSTGRES_PASSWORD=postgres postgres:19.0
$env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
go test ./pkg/common/storage/database/pg/... -run TestMigrateEmptyDatabase -count=1
go test ./internal/api -run TestOfficial -count=1
```

已知证据基线：官方账号相关测试 **8/8 PASS**（Lifecycle、VerificationStateMachine、E2EScenarios、ModerationGate、SchedulePostAPI、BroadcastDrain、SchedulerAndExpiry、BuiltinAccounts）；`TestGinRequireAdmin` **3/3 PASS**；空库迁移 `tables=60 migrations=35` PASS（0036 之后未复跑）。

## 4. SDK Core 构建与测试

```powershell
cd D:\temp\im\workspace\aim-core-sdk
$env:CGO_ENABLED="0"
go build ./...
go test ./aim_sdk/... ./client/... -count=1
# 契约快照（不要手改数字）
go test ./aim_sdk/... -run TestP7B -count=1
go test ./aim_sdk/... -run TestP7B -args -p7b-update-golden
```

cgo 包（`pkg/db`、`storage/sqlite`）与本机 `-race` 为 **BLOCKED**（MinGW 32 位）。

## 5. Android

```powershell
$env:JAVA_HOME="D:\Program\jdk-17"; $env:PATH="$env:JAVA_HOME\bin;"+$env:PATH
cd D:\temp\im\chat
.\gradlew.bat :app:assembleDebug
.\gradlew.bat testDebugUnitTest
```

当前本机缺 JDK 17 → **零编译证据（BLOCKED）**。详见 [Android 指南](../clients/android/index)。

## 6. iOS

- 只能 macOS + Xcode 构建；Windows 不可。
- CI：`.github/workflows/ios-build.yml`，触发 `main/master/develop` + `v*` + PR + `workflow_dispatch`。
- 当前分支 `feat/v27-quality` 直接 push 不触发。

## 7. Web

```bash
# 云主机
cd /home/user/aim-web
npx tsc --noEmit
npx oxlint
npx vitest run
npm run build
```

实测：tsc 通过、oxlint 0 error/75 warning、vitest 63/63 通过（853s，jsdom 占 434s）、build 成功。

## 8. 测试分层与真实状态

| 层 | 内容 | 状态 |
| --- | --- | --- |
| 单元测试 | Server / SDK 非 DB 包 | IMPLEMENTED（本轮 PASS） |
| 集成测试 | DB 相关（需隔离库） | BLOCKED（Docker 不可用） |
| 契约测试 | SDK golden（165 public API / 152 invoke registry；注意 `p7b_compat_test` 旧断言 161） | IMPLEMENTED |
| 跨端 E2E | 官方账号场景 A–D | PARTIAL（最近一次 8/8 PASS，之后有迁移变更未复跑） |
| 客户端测试 | Android 单测 / iOS 单测 | BLOCKED（工具链）/ NOT_VERIFIED |
| Web 测试 | vitest | IMPLEMENTED（63/63） |
| 网络/RTC/安全/性能测试 | — | NOT_VERIFIED |

## 9. 常见环境问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `not enough space on the disk` / `VirtualAlloc errno=1455` | C 盘不足（Go 缓存占数 GB） | `go clean -cache`；`GOCACHE` 移到 D 盘 |
| Docker `/version` 500 | `com.docker.service` 未运行 | **需管理员启动服务；本轮禁止为验证文档重启** |
| Android 构建失败 class file 61 | JDK 版本低 | 切 JDK 17 |
| SQLite 包编译失败 | 缺 64 位 MinGW | 用 CI 产物，不在本地强编 |

## 10. 相关文档

[CI_CD.md](./ci-cd) · [../operations/OPERATIONS_AND_TROUBLESHOOTING.md](../operations/index) · [../sdk/SDK_BUILD_ARTIFACTS.md](../sdk/build)

## 阶段 B 版本记录（2026-12-29）

- SDK Core：`feat/official-account` @ `9ec1bc9`，`version/version=v27.1.0-beta`，`AIM_VERSION=27.0.0-beta`（冲突）；golden 165/152，兼容测试断言仍 161。
- Android：`fix/audit-video-http-client` @ `6827e24`，versionName `27.1.0-beta` (3)；AAR 实际 SHA-256 与 sidecar 不一致。
- iOS：`feat/v27-quality` @ `b1d6d68`，dirty=10；XcodeGen `project.yml`，未 Xcode 构建。
- Web：`fix/audit-web-seq-and-session` @ `28853e3`，dirty；WASM build-info 指向旧 commit `a0f2242`。
- 完整矩阵见 [版本发布策略与当前版本矩阵](/release/)。
