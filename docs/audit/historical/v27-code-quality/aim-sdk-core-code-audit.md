---
title: "AIM SDK Core 代码质量审计"
description: "仓库：D:\\temp\\im\\workspace\\aim-core-sdk ｜ 分支 feat/official-account @ 975f9d7 技术栈：Go 1.27.5、gRPC、SQLite(go-sqlite3，需 cgo)、C ABI / WASM binding"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_SDK_CORE_CODE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\workspace\aim-core-sdk` ｜ 分支 `feat/official-account` @ `975f9d7`
技术栈：Go 1.27.5、gRPC、SQLite(go-sqlite3，需 cgo)、C ABI / WASM binding

---

## 1. 检查结果

| 项 | 结果 |
| --- | --- |
| `CGO_ENABLED=0 go build ./...` | ✅ |
| `go test ./aim_sdk/... ./client/... ./pkg/{ephemeral,network,utils,version}` | ✅ 全绿 |
| `go test ./pkg/db ./storage/sqlite` | ❌ **阻塞**：go-sqlite3 需 cgo；本机 MinGW 32 位无法编 64 位 cgo（基线 E3） |
| `go test -race` | ❌ 未执行（同上需 cgo） |
| 契约快照（P7-B） | ✅ 已随新增 API 更新并通过 |

---

## 2. 架构结论

- **职责边界清晰**：`aim_sdk/`（对客户端导出 API + invoke 注册表）→ `client/`（业务封装）→ `pkg/api/`（REST/gRPC 调用）→ `third_party/aim-protocol`（协议结构）；`bindings/unified` 是 ABI 分发层，与业务分离。
- **分发层有两套参数约定**（真实存在，非缺陷但需要文档化）：
  - 协议结构体（`ListAccountsReq`、`CreatePostReq`、`GetPostReq`…）用 **snake_case** JSON tag，直接透出；
  - ABI 手写包装（`official.follow`、`official.chat.open`、`official.broadcast.*`）用 **camelCase**（`officialAccountID`、`postID`、`broadcastID`）。
  - 三轮跨端核对（iOS `AIMSDKBackend.swift`、Android `OfficialAccountRepository.kt`）确认**两端都与 SDK 自洽**，没有错位；但两套约定并存是后续接新端的踩坑点，建议在协议文档中单列一节。
- `zz_invoke_registry.go` 是**手写**注册表（仓库内无 `tools/geninvoke` 生成器），新增方法必须手工追加，否则 `Invoke` 静默找不到方法 —— 属于结构性风险，本轮已用「注册表大小 + golden 快照」双断言兜住。

---

## 3. 缺陷修复（本轮已改）

### Q5（P2）P7-B 契约快照硬编码计数导致新增 API 直接打红构建

- 位置：`aim_sdk/p7b_compat_test.go`
- 机理：`TestP7BPublicAPISignatures` 断言「导出 API 数 == 145」、`TestP7BInvokeRegistryCompatibility` 断言「注册表大小 == 136」。官方账号平台新增 16 个导出 API 后，`go test ./aim_sdk` 直接 fail，且报错信息只有数字差异，容易被误判为「功能写坏了」。
- 修复：
  - 计数改为具名常量（`wantAPICount = 161`、`wantRegistrySize = 152`）并写明基线来源；
  - 用 `-p7b-update-golden` 重建 `testdata/p7b_public_api.golden.txt`、`testdata/p7b_invoke_registry.golden.txt`；
  - 保留 golden 逐行比对，仍然是「新增/删除 API 必须显式确认」的强约束。
- **状态：已修复 + 已测试 PASS**（`go test ./aim_sdk -run TestP7B` 全绿）。

### 顺带修正（本轮早前）

- `zz_invoke_registry.go` 手工注册 16 个官方账号方法；`bindings/unified/core.go` 前置拦截 `dispatchOfficial`。这两处若不改，方法在 WASM/C ABI 层不可达。

---

## 4. 未修复但确认的问题

| 编号 | 问题 | 证据 | 级别 | 为什么不改 |
| --- | --- | --- | --- | --- |
| K1 | `invokeRegistry` 依赖手写维护，缺少生成器 | `aim_sdk/zz_invoke_registry.go` 头部注释自述「手写追加，避免因缺少 tools/geninvoke 生成器而漏注册」 | P2 | 补生成器属工具链建设，涉及 CI 与代码生成约定，需专项 |
| K2 | 参数命名双约定（snake 协议 / camel ABI） | 见 §2 | P2 | 统一会破坏已发布的 AAR/XCFramework 契约，只能在下一个大版本做 |
| K3 | sqlite 相关代码路径在本机无法测试 | 基线 E3 | P1（验证缺口，非代码缺陷） | 需要 64 位 cgo 工具链（安装 MSYS2/mingw-w64 x86_64）或 Linux/macOS 环境 |
| K4 | `pkg/db` 中 `initDB` 失败时错误链较长（`db_init.go:143→156`） | 测试输出可见嵌套 `NewDataBase → initDB → ...` | P3 | 可读性问题，不影响功能 |

---

## 5. 构建产物相关

- 本轮**未重建** AAR / XCFramework：SDK 分支已 push（`975f9d7`），但 iOS/Android 产物需要 GitHub Actions 触发（`workflow_dispatch` 需人工点击），本机无 gh CLI / token。
- 因此「产物是否包含当前源码实现」这一项**未验证**，不标记通过。

---

## 6. 结论

SDK Core 本轮修复 1 个会直接打红 CI 的契约快照缺陷（已测试通过），并明确记录了 4 项结构性技术债。核心验证缺口是 cgo 相关包无法在本机跑测试，属环境限制，已如实标注。