---
title: "AIM v27.1.0-beta 代码质量审计基线"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_CODE_QUALITY_BASELINE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 审计日期：2026-12-27
> 审计范围：AIM 全平台 5 个仓库
> 审计方式：Git 状态记录 → 编译 → vet/类型检查 → 单测 → 依赖清点 → 代码走查 → 问题修复 → 回归
> 结论口径：**已发现 / 已修复 / 已测试 / 已验证 / 被环境阻塞** 五档分开记录，不合并。

---

## 1. 仓库基线与工作区保护

| 仓库 | 路径 | 分支 | HEAD | 未提交改动 | 未跟踪 |
| --- | --- | --- | --- | --- | --- |
| Server | `D:\temp\im\workspace\aim-server` | `feat/ephemeral-messages` | `ee8dafa` | 27 | 18 |
| SDK Core | `D:\temp\im\workspace\aim-core-sdk` | `feat/official-account` | `975f9d7` | 0 | 0 |
| Android | `D:\temp\im\chat` | `fix/audit-video-http-client` | `8e2d2e6` | 10 | 3 |
| iOS | `D:\temp\im\chat-ios` | `feat/v27-quality` | `8065090` | 7 | 2 |
| Web | 云主机 `/home/user/aim-web` | `fix/audit-web-seq-and-session` | `b50ffc4` | 6 | — |

保护措施（全程遵守）：

- 未执行 `git reset --hard`、`git clean -fd`，未删除任何未跟踪文件。
- 未覆盖用户已有未提交改动；本轮修改均落在既有工作区之上做**增量**编辑。
- 未在未授权分支 commit/push；未动 tag/release；未连生产库、未部署。
- 本机 `D:\temp\im\aim-web` 是**空壳目录（无 package.json）**，Web 审计改在云主机 `/home/user/aim-web` 进行。

---

## 2. 各端可执行检查的真实结果

| 检查项 | Server | SDK Core | Android | iOS | Web |
| --- | --- | --- | --- | --- | --- |
| 编译/构建 | `go build ./...` ✅ | `CGO_ENABLED=0 go build ./...` ✅ | ❌ 阻塞（见下） | ❌ 阻塞（无 macOS） | `npm run build` ✅ |
| 静态检查 | `go vet ./...` ✅ | `go vet` 未单独跑（build 覆盖类型） | ❌ 阻塞 | ❌ 阻塞 | `oxlint` 0 error / 75 warn；`tsc --noEmit` ✅ |
| 单元/集成测试 | 非 DB 包全绿；DB 包 ❌ 阻塞 | 非 CGO 包全绿；sqlite 包 ❌ 阻塞 | ❌ 阻塞 | ❌ 阻塞 | `vitest` 63/63 ✅ |
| Race | ❌ 未执行（需 cgo） | ❌ 未执行（需 cgo） | — | — | — |

### 2.1 Server 测试明细

`go test ./...`（`GOFLAGS=-p=2`，`AIM_TEST_DSN` 指向隔离测试库）：

- 通过：`internal/accountadmin`、`internal/msggateway`、`internal/msgtransfer`、`internal/officialpush`、`internal/push`、`internal/rpc/{msg,qr,third}`、`internal/rtc`、`internal/tools`、`pkg/accountnotify`、`pkg/auth/{account,aimtoken,logto,service}`、`pkg/common/{cmd,config,convert,convid,discoveryregister}` 等 40+ 包。
- 阻塞：`internal/api` 下所有依赖 PostgreSQL 的集成测试（`TestOfficialAccountLifecycle` 等）各超时 120s —— 根因见 §3。

### 2.2 SDK Core 测试明细

- `CGO_ENABLED=0`：`aim_sdk`、`client`、`pkg/{ephemeral,network,utils,version}` 全绿。
- `pkg/db`、`storage/sqlite` 失败原因是驱动要求 cgo：`Binary was compiled with 'CGO_ENABLED=0', go-sqlite3 requires cgo`。
- 切 `CGO_ENABLED=1` 后编译失败：本机 MinGW 为 32 位（`cc1.exe: sorry, unimplemented: 64-bit mode not compiled in`），无法产出 64 位 cgo 二进制。

### 2.3 Web 明细

- `npx tsc --noEmit` exit 0。
- `npx oxlint`：141 文件、116 规则，**0 error / 75 warning**。
- `npx vitest run`：14 文件 **63 用例全通过**。
- `npm run build`（`tsc -b && vite build`）成功，产出 `dist/`、`dist/404.html`。

---

## 3. 环境阻塞项（必须记录，不能算通过）

| 编号 | 阻塞项 | 证据 | 影响 |
| --- | --- | --- | --- |
| E1 | **Docker 引擎不可用** | `docker version` → `500 Internal Server Error .../v1.49/version`；`com.docker.service` = Stopped，`Start-Service` 报需要管理员权限 | 所有 PostgreSQL 集成测试无法执行（服务端 `internal/api`、`pkg/common/storage/database/pg` 的迁移/集成用例） |
| E2 | **C 盘空间耗尽** | 审计开始时 C: 仅剩 **1.33 GB**；Go 构建缓存 `C:\Users\liaoz\AppData\Local\go-build` 占 **4.28 GB**；`go build` 报 `link.exe: resize output file failed: There is not enough space on the disk`；同时出现 `runtime: VirtualAlloc ... errno=1455` | 构建随机失败、Docker 引擎异常。已处理：`go clean -cache` 释放 4.3 GB（C: → 5.94 GB），并把本轮 GOCACHE 指向 `D:\temp\im\.cache\go-build` |
| E3 | **本机无 64 位 CGO 工具链** | MinGW 32 位；`CGO_ENABLED=1 go build ./pkg/db` → `64-bit mode not compiled in` | SDK Core 的 sqlite 相关测试无法在本机执行 |
| E4 | **Android 缺 JDK 17** | `JAVA_HOME=D:\Program\jdk-11.0.0.1`（该目录 `bin\java.exe` 不存在）；可用 JDK 仅 11.0.31 / 1.8；`gradlew` 报 `UnsupportedClassVersionError ... class file version 61.0`（Hilt 插件需 Java 17） | Android 单元测试与构建无法执行 |
| E5 | **iOS 无 macOS** | 本机 Windows；`chat-ios` 构建依赖 GitHub Actions `macos-latest`，`workflow_dispatch` 需人工点击（本机无 gh CLI、无 GitHub token） | iOS 编译与真机链接验证无法在本轮完成 |

> E2 属于**真实工程质量问题**（构建环境把缓存放在系统盘且无容量告警），已在本轮消除直接后果，但根治需要改默认 GOCACHE/Gradle 缓存位置，属环境治理，未擅自改全局配置。

---

## 4. 本轮问题总览

| 编号 | 级别 | 仓库 | 问题 | 状态 |
| --- | --- | --- | --- | --- |
| Q1 | P1 | Server | 广播投递并发重复推送（同一用户可能收到两条相同通知） | **已修复**，回归测试已写，**被 E1 阻塞未执行** |
| Q2 | P1 | Server | `/statistics/*` 平台运营指标零鉴权（匿名可拉全站注册量/活跃数） | **已修复 + 已测试通过** |
| Q3 | P1 | Server | 取关后已排队广播仍会推送（合规/体验缺口） | **已修复**（本轮早前），断言已加 |
| Q4 | P2 | Server | `CancelAccountDeliveries` 用 `skipped_count+1` 记账，取消 N 条只加 1 | **已修复**（改为按台账重算） |
| Q5 | P2 | SDK Core | P7-B 契约快照硬编码方法数（145/136），新增 API 直接打红 `go test` | **已修复 + 已测试通过** |
| Q6 | P2 | Server（环境） | C 盘耗尽 / 构建缓存占系统盘导致构建与容器异常 | 直接后果已消除，根治待办 |
| Q7 | P2 | Server | `ginAdminAuth` 名字暗示鉴权、实际只校验 token，易被误用 | 已补 `ginRequireAdmin`；命名重构记为待办 |
| Q8 | P2 | Server | 业务链路 `context.Background()` 使用面广（333 处，含请求路径） | 已盘点，未逐点改（需逐处判断，避免误伤） |
| Q9 | P2 | Web | oxlint 75 warning，含 `react-hooks/exhaustive-deps`（可能陈旧闭包） | 已盘点，未批量改（需逐文件验证） |
| Q10 | P3 | 全平台 | 各仓库均存在 TODO/FIXME 与历史兼容分支，未做批量清理 | 记录，未动 |

详见 `AIM_CODE_QUALITY_FIX_REPORT.md`。

---

## 5. 基线的可复现命令

```powershell
# Server
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
$env:GOCACHE="D:\temp\im\.cache\go-build"; $env:GOFLAGS="-p=2"
cd D:\temp\im\workspace\aim-server; go build ./...; go vet ./...
go test ./... -count=1          # 需可用 PostgreSQL，否则 DB 包超时

# SDK Core
cd D:\temp\im\workspace\aim-core-sdk; $env:CGO_ENABLED="0"; go build ./...
go test ./aim_sdk/... ./client/... -count=1

# Web（云主机）
cd /home/user/aim-web && npx tsc --noEmit && npx oxlint && npx vitest run && npm run build
```