---
title: "ADR-0007：SDK CI 触发分支策略与当前 Workflow 冲突"
description: "记录 SDK CI 仅允许 SDK 专用分支触发的既定决策，以及当前 build.yml 仍使用 main/develop 的冲突"
status: PARTIAL
source:
  repository: aim-core-sdk
  path: ".github/workflows/build.yml"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# ADR-0007：SDK CI 触发分支策略与当前 Workflow 冲突

- 状态：**PARTIAL（决策已定，Workflow 尚未调整）**
- 日期：2026-12-29
- 相关：[SDK 构建与发布](/sdk/build)、[版本矩阵](/release/)、[CI/CD](/development/ci-cd)

## 背景

SDK Core 被 Android(AAR)、iOS(XCFramework)、Web(WASM) 消费。若 `main`/`develop` 任意提交都触发 SDK 全平台构建与发布，会放大构建成本并让未评审产物进入发布通道。

## 决策

SDK CI 应由 **SDK 专用分支**触发，不擅自扩大为 `main` 分支触发；Tag 发布另行走发布流程。

## 当前事实（只读核对）

`.github/workflows/build.yml` 当前：

- `push` 分支：`main`、`develop`；tag：`v*`
- `pull_request`：`main`、`develop`
- `workflow_dispatch`

与决策冲突。

## 处理

本轮文档治理只记录冲突与风险，**不修改 aim-core-sdk 的 workflow、发布权限或分支保护**。后续由 SDK 维护者评审调整（例如仅专用分支 + tag 触发），并回填本 ADR 状态。
