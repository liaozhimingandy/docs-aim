---
title: "09 跨平台支持"
description: "全仓 **没有** import \"C\"，**没有** //export。 - 但 **CGO 是隐式必需**：SQLite 驱动 gorm.io/driver/sqlite → mattn/go-sqlite3（go.mod 间接依赖），该驱动用 cgo 实现。 - Makef"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/09-platform-support.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 9.1 平台适配的三种手段（实测）

| 手段 | 落点 | 说明 |
|---|---|---|
| Go build tag | `//go:build !js` / `//go:build js && wasm` | 仅区分 **native / wasm**，**没有 android/ios/windows/darwin/linux 专用标签**（全仓 62 处 build tag，只有这两类） |
| gomobile bind | `Makefile android/ios`、`docs/gomobile-android-ios-setup.md` | 把 `./open_im_sdk` + `./open_im_sdk_callback` 绑定为 Java/Kotlin 与 Objective-C 接口 |
| syscall/js | `wasm/cmd/main.go:40-181`、`wasm/wasm_wrapper/*` | 注册约 100 个 JS 全局函数（`initSDK`/`login`/`sendMessage`…） |

## 9.2 是否有 cgo / 平台专用代码

- 全仓 **没有** `import "C"`，**没有** `//export`。
- 但 **CGO 是隐式必需**：SQLite 驱动 `gorm.io/driver/sqlite` → `mattn/go-sqlite3`（`go.mod` 间接依赖），该驱动用 cgo 实现。
- `Makefile` 明确 `CGO_ENABLED=1 go build`（桌面），`android` 使用 `-extldflags '-Wl,--gc-sections,--as-needed,-z,max-page-size=16384'`（适配 Android 16KB page）。
- 平台差异只出现在三对文件：

| 能力 | Native（`!js`） | WASM（`js && wasm`） |
|---|---|---|
| WebSocket | `gorilla/websocket`（`ws_default.go`） | `coder/websocket`（`ws_js.go`），文本 ping/pong 兜底 |
| 文件读取 | `os.Open` + seek（`file_default.go`） | `js.File` 对象读取（`file_js.go`） |
| 数据库 | SQLite/GORM（`pkg/db`） | IndexedDB 桥接（`wasm/indexdb`） |

## 9.3 逐项检查结果（对应本阶段要求）

| 检查项 | 结果 | 证据 |
|---|---|---|
| 是否使用 gomobile？ | **是**（Android/iOS 唯一途径） | `docs/gomobile-android-ios-setup.md:79-86`、`.github/workflows/sdk-releaser.yml:63-92` |
| 是否存在 C ABI / cgo？ | 无自写 cgo / C ABI；但 **SQLite 驱动隐式依赖 CGO** | `go.mod` → `mattn/go-sqlite3`；全仓 `import "C"` 计数为 0 |
| 是否存在平台专用代码？ | 无 `runtime.GOOS` 分支；仅 3 对 `!js` / `js&&wasm` 文件 | `ws_default.go` / `ws_js.go`、`file_default.go` / `file_js.go`、`pkg/db` / `wasm/indexdb` |
| 是否存在平台构建标签？ | 仅 `!js` 与 `js && wasm` 两类，**无 android/ios/darwin/linux/windows 标签** | 全仓 62 处 build tag 统计 |
| 是否依赖 OS 特定能力？ | 文件系统（上传/日志/DB 文件）、CGO 运行时；无系统 API 调用（网络状态需宿主注入） | `pkg/db`、`internal/third/file` |
| 数据库平台差异 | Native：SQLite 文件；WASM：IndexedDB（JS 实现） | 7.6 节 |
| 文件平台差异 | Native：`os.Open`+seek；WASM：`js.File` | `file_default.go` / `file_js.go` |
| 网络平台差异 | Native：gorilla WS + 系统 TCP；WASM：浏览器 WS（不支持 Ping 帧） | `ws_js.go:35-45` |

## 9.4 平台支持矩阵

| 平台 | 判定 | 依据 | 备注 |
|---|---|---|---|
| **Windows** | 已支持（构建配置确认，未编译验证） | `Makefile build`（CGO）；无平台专用代码；无官方产物 | 需 MSVC/MinGW + CGO |
| **macOS** | 已支持（构建配置确认，未编译验证） | 同上；`make ios` 在 macOS 上执行 | 需 Xcode 命令行工具 |
| **Linux** | 已支持（CI 构建确认） | `.github/workflows/go-build-test.yml` `ubuntu-latest` 执行 `go generate ./...` + wasm 构建 | CI 未显式跑桌面 `make build` |
| **Android** | 已支持（官方发布 AAR） | `sdk-releaser.yml:63-92`（NDK r20b + `make android`）；`docs/gomobile-android-ios-setup.md:79` | gomobile 绑定 API 受限 |
| **iOS** | 已支持（官方发布 xcframework） | `sdk-releaser.yml build-ios`；`Makefile ios`（`GOARCH=arm64 gomobile bind -target=ios`） | 仅 arm64（模拟器 x86_64 需额外 target） |
| **WebAssembly** | **需适配**（能编译，但缺关键运行时） | `Makefile build-wasm`；`wasm/cmd/main.go`；CI 有 wasm 构建 | **仓库内不含 JS 侧数据库实现**（只有 `wasm/cmd/static/wasm_exec.js`） |

### 判定说明（严格区分）
- **已支持**：存在构建脚本且被官方发布流水线使用（Android/iOS）；或代码无平台障碍且有 CI 构建（Linux）。
- **理论可行但未经验证**：Windows/macOS 有 CGO 构建能力与代码基础，但官方无产物、CI 未覆盖、本次未编译。
- **需适配**：WASM 的 Go 侧完整（`wasm/indexdb` 2405 行），但每个 DAO 方法最终调用 JS 同名函数（`wasm/exec/executor.go:105`）；仓库不含这些 JS 函数，需从配套 Web SDK/自行实现。
- **不支持**：无（六端在代码/构建层面均有路径）。

## 9.5 WASM 的具体能力边界

| 能力 | WASM 可用性 | 说明 |
|---|---|---|
| 网络（HTTP） | ✅ | `net/http` 在 js/wasm 下走 fetch（受浏览器 CORS 限制，需 Server 允许跨域） |
| 网络（WS） | ✅ | `coder/websocket` 浏览器实现 |
| 本地库 | ⚠️ 需 JS 实现 | IndexedDB + 5s 超时；超时直接 panic（`executor.go:132-134`） |
| 文件上传 | ✅（浏览器 File 对象） | 不能访问本地路径；`createXxxFromFullPath` 在 Web 无意义 |
| 后台常驻 | ❌ | 页面关闭即停止；`SetAppBackgroundStatus` 语义与移动端不同 |
| 多实例 | ❌ | 单例 + 单 JS 全局，多标签页会冲突 |
| 本地日志文件 | ❌（推断） | 日志走 `tools/log`，浏览器无文件系统；未见 WASM 专用日志后端 |
| SQL 迁移 | ❌ | 完全依赖 JS 侧 |

## 9.6 平台问题

| 编号 | 问题 | 级别 | 证据 |
|---|---|---|---|
| P-01 | WASM 缺 JS 侧 DB 实现，开箱即用不可行 | **P1**（若首期就要 Web） | `wasm/indexdb/*` 全部调 `exec.Exec`；仓库无 `.js` 实现（仅 `wasm_exec.js`） |
| P-02 | 桌面端强依赖 CGO，交叉编译需目标平台工具链，CI 未验证 Windows/macOS 产物 | P2 | `Makefile`、CI 矩阵 |
| P-03 | iOS 仅 `arm64`，未覆盖模拟器；Android 仅 `amd64` bind（`Makefile android` 用 `GOARCH=amd64`） | P3 | `Makefile android/ios` |
| P-04 | gomobile 对导出类型有限制；SDK 用"字符串 JSON + 接口"规避，但**未来新增 API 若用 map/泛型会绑定失败** | P2（约束） | `open_im_sdk/*.go` 签名 |
| P-05 | 无平台网络状态监听（Android ConnectivityManager / iOS NWPathMonitor 未接入） | P1 | `init_login.go:101-103` 仅提供手动 `NetworkStatusChanged` |
| P-06 | WASM 与 Native 的 DB 语义由两套实现承担，行为一致性无测试保障 | P2 | `pkg/db` vs `wasm/indexdb` |
