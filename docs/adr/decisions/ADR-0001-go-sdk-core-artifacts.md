---
title: "ADR-0001：Go SDK Core 与产物分发（AAR / XCFramework）"
description: "状态：已接受 - 日期：2026-12-28（记录既有决策） - 决策归属：SDK Core / 架构"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/adr/ADR-0001-go-sdk-core-artifacts.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：已接受
- 日期：2026-12-28（记录既有决策）
- 决策归属：SDK Core / 架构

## 背景与问题

同一套 IM 能力要在 Android、iOS、Web 三端复用。若各端各自实现协议、重连、本地存储，会出现事件语义漂移、协议字段错位、修 bug 要改三遍。

## 决策

1. 能力核心用 **Go** 实现（`aim/aim-sdk-core`），通过 gomobile 输出平台产物。
2. Android 只消费 **AAR**（Gradle 集成），iOS 只消费 **XCFramework**（Xcode 集成）；**移动端工程不得直接依赖 SDK Core 源码或 binding 源码**。
3. 产物由 GitHub Actions 构建并发布到 release `sdk-latest`，客户端下载制品集成，不在本地用 gomobile 打包。
4. SDK 内部维护 `aim_sdk/zz_invoke_registry.go` 手写注册表 + 契约快照 golden（`p7b_public_api.golden.txt`：165 个导出 API（旧文档 161 已过期；`p7b_compat_test.go` 仍断言 161，待修复）；`p7b_invoke_registry.golden.txt`：152 项注册）。

## 选择原因

- 一套网络/存储/事件实现，跨端行为一致，验证成本低。
- 移动端保持纯 Kotlin/Swift 业务层，SDK 升级不动业务代码。
- CI 产物 + 契约快照把"接口变更"变成显式可审的 diff。

## 考虑过的替代方案

| 方案 | 否决原因 |
| --- | --- |
| 各端原生各写一套 | 语义漂移、三倍维护成本 |
| Flutter / RN 单栈 | 与现有 Kotlin/Swift 工程和 RTC Native 集成冲突 |
| 直接把 Go 源码放进移动端工程编译 | 工具链不可行，且破坏产物边界 |

## 优缺点

- 优点：一致性强；产物可校验；SDK 与客户端解耦。
- 缺点：Go 侧改动必须走 CI 才能验证；本地无法完整构建 iOS 产物；跨语言边界存在**双命名约定**（单值结果包装 camelCase 如 `postID`，协议结构透出 snake_case 如 `official_account_id`），易误判。

## 实施状态

IMPLEMENTED。证据：`aim-core-sdk/.github/workflows/build.yml`（触发 `main/develop` + tag `v*` + PR + `workflow_dispatch`，`macos-latest` 产 `aim-sdk-ios-xcframework.zip`）、`aim_sdk/p7b_compat_test.go`、`docs/sdk/SDK_BUILD_ARTIFACTS.md`。

遗留：`chat-ios/sdk/AIMCore.xcframework` 目前仍是 2026-12-26（run 51922820707）产物，不含 `/official/accounts`，需重新下载新产物替换（BLOCKED：等待 CI 手动触发）。

## 后续调整条件

若出现第四类客户端（如桌面原生），先评估复用 SDK 还是扩展 binding，再新增 ADR，不直接改本决策。