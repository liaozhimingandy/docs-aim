---
title: "AIM 依赖与构建系统审计"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_DEPENDENCY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


---

## 1. 依赖规模清点（实测）

| 仓库 | 依赖管理 | 规模 | 锁定 | 备注 |
| --- | --- | --- | --- | --- |
| Server | `go.mod` + `go.sum` | `require` 188 条 | ✅ | 无 `vendor/`（按需拉取代模） |
| SDK Core | `go.mod` + `go.sum` | `require` 30 条 | ✅ | 无 `vendor/`；含 `third_party/aim-tools`、`aim-protocol` 本地模块 |
| Android | Gradle（22 个 `build.gradle.kts`） | 未集中版本目录 | 部分 | 版本号散落在各模块与根脚本，**没有 `gradle/libs.versions.toml`** |
| iOS | XCFramework + 系统框架 | — | — | 无 `Podfile` / `Package.swift`，无可审计的第三方依赖清单 |
| Web | `package.json` + lockfile | — | ✅ | Vite/rolldown、React、TanStack Query、vitest、oxlint |

---

## 2. 已执行 / 未执行

| 检查 | 状态 |
| --- | --- |
| Go 依赖可解析（`-mod=readonly` 构建成功） | ✅ Server、SDK 均通过 |
| 依赖漏洞扫描（`govulncheck`） | ❌ 未执行（工具未安装） |
| `npm audit` | ❌ 未执行（需外网 registry，本轮未验证） |
| Gradle dependency resolution | ❌ 未执行（JDK 17 缺失，E4） |
| 重复依赖 / 版本冲突分析 | 部分：Android 因版本分散无法机器化比对，仅做文件级观察 |
| 构建产物与源码一致性 | ❌ 未验证（本轮未重建 AAR/XCFramework） |

> 按验收要求，凡未执行的项一律不标通过。

---

## 3. 构建系统发现的问题（真实、可复现）

### B1（P2）构建缓存默认落在系统盘，撑爆 C 盘

- 证据：审计开始时 C: 仅剩 **1.33 GB**；`C:\Users\liaoz\AppData\Local\go-build` 占 **4.28 GB**。
- 后果链：`go build` 链接阶段报 `resize output file failed: There is not enough space on the disk`；同时 `runtime: VirtualAlloc ... errno=1455`；Docker 引擎 `/version` 返回 500，所有连库测试不可用。
- 本机 Go 安装在 `D:\temp\im\go-win`，`GOMODCACHE`/`GOCACHE` 却仍在 C: —— 属典型的「工具放 D、缓存放 C」配置不一致。
- 本轮处理：`go clean -cache`（释放 4.3 GB，纯可再生缓存）+ 把本轮 `GOCACHE` 指向 `D:\temp\im\.cache\go-build`。
- **未做**：没有改 `go env -w` 全局配置，也没有迁移 Docker data-root（后者会影响用户既有容器，属高风险系统变更，需你确认）。

### B2（P2）Android 版本目录缺失

- 22 个模块各自声明版本，缺少 `libs.versions.toml`。后果：升级一个库要改多处，容易出现同一库多版本共存。
- 建议：引入 Gradle Version Catalog 并**一次性**迁移，属独立改造，本轮不动。

### B3（P3）Windows 内存峰值导致 `go build ./...` 偶发 OOM

- 证据：`runtime: VirtualAlloc of 6750208 bytes failed with errno=1455`；加 `-p=2` 后稳定通过。
- 属 13.9 GB 内存机器的并行编译峰值问题，非代码缺陷；建议把 `GOFLAGS=-p=2` 写进本仓开发说明。

### B4（P3）MinGW 32 位，无法产出 64 位 cgo 二进制

- 证据：`cc1.exe: sorry, unimplemented: 64-bit mode not compiled in`。
- 影响：SDK Core 的 SQLite 相关测试、`-race` 全部不可用。
- 建议：装 `mingw-w64 x86_64`（MSYS2）或改用 Linux/macOS 做 cgo 验证。

---

## 4. 结论

依赖层面**没有发现高危组合或明显的重复依赖**，但**漏洞扫描整体缺位**（Go/npm/Gradle 三项都没跑），这是本轮最明确的一个「验证缺口」。构建系统侧发现 1 个会直接导致构建失败和容器异常的系统盘容量问题（已消除直接后果），以及 3 项环境/规范改进项。