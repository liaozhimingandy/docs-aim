---
title: "SDK Core 构建与发布"
description: "Go SDK Core 构建、四类产物边界、实际 CI 触发策略与冲突记录"
status: PARTIAL
source:
  repository: aim-core-sdk
  path: ".github/workflows/build.yml、version/version、AIM_VERSION"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# SDK Core 构建与发布

## 1. 产物形态（Go 实现，不是 Rust）

| 消费端 | 产物 | 当前状态（2026-12-29） |
| --- | --- | --- |
| Go 服务/工具 | Go module | 当前分支 `feat/official-account` @ `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` |
| Android | AAR：`core/aim-sdk/libs/aim-sdk-release.aar` | 文件存在，SHA-256 `ade84bd23a41be7732643115fdaed4958314b23d5313c6276b7ac17ed84b00c2`；来源 commit 未记录，sidecar 哈希过期 → PARTIAL |
| iOS | XCFramework：`sdk/AIMCore.xcframework`（device + simulator） | 文件存在，实测 device `libaim_sdk.a` SHA-256 `e9b37af98209bea1f73dbae88acfaa4a897c96a21c5fb66d3d1240ad442871e7`；来源 commit 未记录 → NOT_VERIFIED |
| Web | WASM：`aim-web/public/sdk/aim.wasm` + `build-info.json` | build-info 指向旧 commit `a0f2242` 且 `git_dirty:true` → STALE |
| RTC | 平台原生 LiveKit SDK（外部） | 版本未核对 → NOT_VERIFIED |

移动端只能消费构建产物，不应直接导入 SDK Core 源码。

## 2. 版本文件

- `version/version`：`v27.1.0-beta`
- `AIM_VERSION`：`27.0.0-beta`（与 `version/version` 冲突，未修改源码）
- 历史与当前 Tag：最新 `v27.1.0-beta`；版本语义与 App 版本独立演进。

## 3. CI 实际配置与既定决策冲突

`.github/workflows/build.yml` 当前：

- `push` 分支：`main`、`develop`；tag：`v*`
- `pull_request`：`main`、`develop`
- `workflow_dispatch`

项目既定决策：**SDK CI 应由 SDK 专用分支触发，不得擅自扩大为 main 分支触发**。

处理：本轮仅如实记录冲突与风险，**不修改** SDK workflow、发布权限或分支保护。建议后续由维护者单独评审调整 workflow（例如仅 `feat/**`/`fix/**` 或专用发布分支 + tag），并同步更新 [ADR-0004](/adr/decisions/ADR-0007-sdk-ci-branch-policy)。

## 4. 本地流程（不在本轮执行源仓库构建）

```bash
# 只读契约核对
wc -l aim_sdk/testdata/p7b_public_api.golden.txt   # 期望 165
wc -l aim_sdk/testdata/p7b_invoke_registry.golden.txt # 期望 152
# 常规测试（本轮未复跑；注意 p7b_compat_test.go 仍断言 161）
go test ./...
# Android
./gradlew :android:assembleRelease   # 产物 AAR
# iOS
xcodebuild -scheme AimSDK -destination 'generic/platform=iOS' archive  # 产物 XCFramework
# Web
GOOS=js GOARCH=wasm go build -o aim.wasm ./cmd/wasm
```

Android 端集成时禁止本地打包 SDK Core AAR；必须下载 GitHub Actions 远程构建产物（项目经验约束）。

## 5. 校验

`node scripts/validate-consistency.mjs` 会检查文档中的 165/152 与实际 golden 文件行数一致（源仓库存在时）。
