---
title: "AIM SDK Core 质量审计报告（v27.1.0-beta）"
description: "仓库：D:\\temp\\im\\workspace\\aim-core-sdk - 分支 / HEAD：feat/ephemeral-lifecycle（本轮改动未提交） - 基线 HEAD：dd1590d - 审计日期：2026-12-27 - 运行环境：docker golang:"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_SDK_CORE_QUALITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 仓库：`D:\temp\im\workspace\aim-core-sdk`
- 分支 / HEAD：`feat/ephemeral-lifecycle`（本轮改动未提交）
- 基线 HEAD：`dd1590d`
- 审计日期：2026-12-27
- 运行环境：docker `golang:1.27-alpine`，`CGO_ENABLED=1`，`GOFLAGS=-mod=mod`

## 1. 基线

| 项目 | 结果 |
| --- | --- |
| 受管 `.go` 文件 | 420 |
| 跨端一致性门 | `go run ./tools/genprotocol -check` + `node tools/consistency/check.mjs` |
| 事件/方法注册表 | 136 条（`tools/geninvoke` 生成） |

## 2. 执行结果

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 格式化 | `gofmt -l .`（排除 third_party） | PASS（0 命中） |
| 静态检查 | `go vet ./...` | PASS |
| 单元测试 | `go test ./...` | PASS：30 个包 `ok`，`FAIL` 计数 0 |
| 并发回归 | `go test ./pkg/ephemeral -count=3 -race` | PASS |
| 版本单测 | `go test ./version -v` → `TestEmbeddedMatchesBase` | PASS（27.1.0-beta） |
| 跨端一致性 | `genprotocol -check` + `check.mjs` | PASS：`CONSISTENCY OK`，web/react-native/ios/android/flutter 各 `methods=98/98 codes=32/32 events=100/100`；`go-spec methods=98 codes=32 events=n/a` |

日志证据：`D:\temp\im\_logs\sdk-test-v27.1.log`、`D:\temp\im\_logs\sdk-verify-v27.1.log`。

## 3. 已确认并已修复的问题

### P1-01 一次性查看（view-once）并发窗口白吃额度（已修复 + 双向验证）

- 位置：`pkg/ephemeral/service.go`，`OpenViewOnce`（约 L804 起）。
- 缺陷机理：入口先 `store.GetLifecycle` 判断未消费，再 `s.acquire(messageID)` 登记 inflight；两次操作之间，前一个并发请求可能已完成服务端调用、写入 `Consumed=true` 并注销 inflight。后一个请求于是拿到所有权并**再打一次 `open_view_once`**，把一次性额度白吃一次（服务端与本地状态不一致）。
- 复现：`go test ./...` 全量跑时 `--- FAIL: TestOpenViewOnceConcurrentClick` 偶发失败；单独 `-count=20 -race` 却全 PASS → 典型时序依赖缺陷，非 flaky 测试。
- 修复：在 `defer s.release(messageID)` 之后、调用 `s.client.OpenViewOnce` 之前，**再读一次本地状态**，`Consumed || Purged` 直接返回 `ErrAlreadyConsumed`。
- 回归用例：`pkg/ephemeral/service_test.go` 新增 `staleFirstReadStore`（用 `sync.Once` 让第一次 `GetLifecycle` 返回"未消费"的旧快照）+ `TestOpenViewOnceRechecksStateAfterAcquire`（底层记录预置 `Consumed:true`，断言返回 `ErrAlreadyConsumed` 且服务端 open 次数为 0）。
- 双向验证（关键证据）：
  - 带修复：`go test ./pkg/ephemeral -count=3 -race` → `ok`。
  - 在只读挂载的副本里用脚本抹掉复检代码块后单跑该用例 → `--- FAIL: TestOpenViewOnceRechecksStateAfterAcquire ... err = <nil>, want ErrAlreadyConsumed`。
  - 结论：用例确实锁住了该缺陷，不是"跟着实现走"的空测试。

### P2-01 代码生成器产出未格式化源码（已修复）

- 位置：`tools/geninvoke/main.go`
- 缺陷：直接 `os.WriteFile(buf.Bytes())` 输出生成结果，每次重生成都会引入格式差异，是 gofmt 基线反复变脏的根因之一。
- 修复：先 `format.Source(...)` 再写盘（新增 `go/format` import），并重新 `go run ./tools/geninvoke`（`generated 136 entries`，8 个 ephemeral 方法仍在注册表，`Set*Listener` 按规则排除）。
- 验证：重生成后 `gofmt -l` 干净、`go build`/`go vet`/`go test` 全绿、一致性门 PASS（说明注册表未破坏跨端契约）。

### P2-02 格式化基线脏（已修复）

- 现象：Linux 归一化行尾后 290 个 `.go` 文件未格式化；`gofmt -w` 后 `git diff --shortstat` 实测 **77 files changed, +375/-285**（含本轮 P1-01 修复、新增回归用例、生成器修复、版本常量与格式化；`git status` 显示的 388 条改动中大部分仅行尾差异，不计入内容变更）。
- 修复：分批 `gofmt -w` 后复测为 0 命中。

### P3-01 版本常量不一致（已修复）

- `version/version.go` 与 `version/version` 原为 `27.0.0-beta` / `v27.0.0-beta`，已统一为 `27.1.0-beta` / `v27.1.0-beta`；`TestEmbeddedMatchesBase` PASS。

## 4. 未修复但已确认的问题

### P2-03 事件与生命周期覆盖面仍有缺口（未修改，登记）

- 现状：SDK 已有统一的 `events()` 异步流 + `on(prefix:)` 前缀订阅 + `AIMEventSubscription.cancel()`，不存在"多套事件监听机制"；但 `AIMClient.close()` 只取消自身 `task`，**不保证**平台侧注入的媒体引擎被显式关闭（iOS 侧已在本轮修复，见 iOS 报告 P1-02）。
- 建议：在 SDK 层把"关闭客户端"定义为一个显式协议（`client.close` 之后由实现方负责释放注入的媒体引擎），并在 Swift/Android 门面各写一条断言该行为的测试。

### P2-10 `third_party/aim-protocol` 生成物未格式化（范围外）

同 Server 报告，vendored protobuf 生成物，本轮不改。

## 5. 未执行项（诚实标注）

| 项目 | 状态 | 原因 |
| --- | --- | --- |
| `go mod tidy -diff`（无用依赖检测） | 未执行 | 需确认 `-diff` 输出后的人工判断口径，避免误删 build tag 依赖 |
| 高次数压测（`-count=100`） | 未执行 | 时间预算；已用 `-count=3 -race` + 双向用例验证正确性 |
| 各平台 Binding 构建（AAR / XCFramework） | **BLOCKED** | 需推送 SDK 专用分支触发 macOS/Gradle CI；本轮未获批 push，产物仍为 27.0.0-beta 旧版本 |
| 网络重连 / 多设备同步端到端 | 未执行 | 需真机与服务端联调 |

## 6. 结论

SDK Core 在格式化、构建、vet、单测、并发正确性、跨端契约一致性六个维度均通过；本轮实际修复了 1 个 P1 并发缺陷并补齐了可复现的回归用例。剩余缺口集中在**产物重建（AAR/XCFramework）**与**端到端联调**，状态：**PARTIAL（代码质量 COMPLETE，产物交付 BLOCKED）**。