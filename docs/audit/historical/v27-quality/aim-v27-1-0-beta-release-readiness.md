---
title: "AIM v27.1.0-beta 发布准备报告（Release Readiness）"
description: "结论先行：**AIM_V27_1_0_BETA_QUALITY_PARTIAL**（未达到 RELEASE_READY）。 不建议现在创建 v27.1.0-beta Tag；建议先完成 §5 的 4 项必做项，再判断是否可以晋级。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_V27_1_0_BETA_RELEASE_READINESS.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


结论先行：**AIM_V27_1_0_BETA_QUALITY_PARTIAL**（未达到 `RELEASE_READY`）。
不建议现在创建 `v27.1.0-beta` Tag；建议先完成 §5 的 4 项必做项，再判断是否可以晋级。

## 1. 逐项回答任务书要求的问题

| 问题 | 回答 | 依据 |
| --- | --- | --- |
| 是否达到封版条件？ | **否**（PARTIAL） | iOS 构建未验证、AAR/XCFramework 未按 27.1.0-beta 重建、跨端 E2E 全未执行 |
| 各平台是否可以构建？ | Server ✅ / SDK ✅（Go 层） / Android ✅（Debug+Release） / Web ✅ / iOS ❌（未验证） | 见测试报告 |
| 是否存在未解决的 P0？ | **否**（本轮未发现确认的 P0） | 安全抽查：无硬编码跳过 TLS、无 Token 入日志、生产域名强制 TLS |
| 是否存在未解决的 P1？ | **是，1 项**：iOS `AIMClient.close()` 的 RTC Room 释放修复**未经编译验证**（P1-02 已改代码，验证 BLOCKED） | iOS 审计报告 |
| 是否存在跨端协议问题？ | **未发现**（契约门 PASS：methods 98/98、codes 32/32、events 100/100） | `CONSISTENCY OK` |
| 是否可以进入最终回归测试？ | **可以**（代码层面已具备条件），但回归需真机与测试账号，且 iOS 需先出可安装包 | — |
| 是否建议创建 `v27.1.0-beta` Tag？ | **不建议**（见上方结论） | — |

## 2. 版本一致性核对表

| 端 | 版本位 | 值 | 校验方式 | 状态 |
| --- | --- | --- | --- | --- |
| Server | `version/version.go`（`const Base`）+ `version/version` | `27.1.0-beta` / `v27.1.0-beta` | `go test ./...`（含 `TestEmbeddedMatchesBase`、`TestSharedReleaseVersion`）PASS | ✅ |
| SDK Core | 同上两文件 | `27.1.0-beta` / `v27.1.0-beta` | `go test ./version -v` → `TestEmbeddedMatchesBase PASS` | ✅ |
| Android | `build.gradle.kts` → `aimVersionName` / `aimVersionCode` | `27.1.0-beta` / `3` | Release APK `output-metadata.json` 实测 `versionName=27.1.0-beta`、`versionCode=3` | ✅ |
| iOS | `project.yml` → `MARKETING_VERSION` / `CURRENT_PROJECT_VERSION` | `27.1.0` / `2` | 仅静态确认（`Info.plist` 用 `$(MARKETING_VERSION)`）；**未构建验证** | ⚠️ |
| Web | `package.json` + `src/config.ts`（`APP_VERSION`） | `27.1.0-beta` | `npm run build` 输出 `aim-web-demo@27.1.0-beta postbuild` | ✅ |
| Android 内置 AAR | `chat/core/aim-sdk/libs/aim-sdk-release.aar` | 仍为 **27.0.0-beta** 旧产物（且含用户未提交改动） | 文件未动（用户既有修改受保护） | ❌ |
| iOS XCFramework | 由 SDK CI 产出 | 仍为旧版本 | 未触发 CI（未授权推送） | ❌ |
| 旧版本号残留 | 全仓库 | 已清理本轮发现的 `0.1.0`(Web/iOS) / `27.0.2-beta`(Android) / `27.0.0-beta`(Server/SDK 版本常量) | 逐项 grep + 单测 | ✅（AAR/XCFramework 内嵌版本无法在不重建的情况下变更） |

版本口径说明：iOS `CFBundleShortVersionString` 只接受数字段落，故取 `27.1.0`（`-beta` 由分发渠道表达）；其余端统一 `27.1.0-beta`。这是口径差异，不是版本错配。

## 3. 必须修复后才能封版的阻塞项

### BLOCK-1 iOS 构建未验证（最高优先级）

- 现状：`chat-ios` 改动（`AIMMediaEngine.shutdown()` + `AIMClient.close()` + `badgeTask` 取消 + `project.yml` 版本）**没有任何编译证据**。
- 需要：macOS Runner 跑 `xcodebuild`（arm64 真机 + Simulator arm64）+ XCTest。
- 权限：任务书只授权"已授权的 SDK 专用分支"触发 SDK CI，`chat-ios` 的 CI 未获授权 → 需产品负责人明确批准推送或指定分支。

### BLOCK-2 AAR / XCFramework 未按 27.1.0-beta 重建

- 现状：Android 集成的是 27.0.0-beta AAR；iOS 集成的是旧版 XCFramework。**代码是新版本，二进制产物是旧版本**，属"产物版本与代码版本不一致"。
- 需要：在 SDK 专用分支触发一次 CI，产出 `27.1.0-beta` 的 AAR + XCFramework，并记录 SHA-256；Android/iOS 换包后各自再构建一次。
- 风险：不解决则"版本一致性"一项永久不通过。

### BLOCK-3 跨端 E2E 全未执行

- 需要真机（Android + iOS）、可用测试账号、Web 浏览器、服务端环境。
- 必须覆盖：互发消息、撤回、Reaction、Sticker、@ 提醒、已读、阅后即焚、一次性查看、多设备同步、断线重连、RTC 呼叫。
- 禁止用 Mock 结果冒充。

### BLOCK-4 Server 静态规则集不可用

- `golangci-lint` 因配置 v1 格式 + 二进制 Go 1.25 < 项目 1.27 无法运行；`.golangci.yml` 需迁移并固定 CI 版本镜像。属工程门禁问题，不阻塞功能但影响"静态检查通过"这一验收项。

## 4. 已完成、且有证据的部分

| 项 | 证据 |
| --- | --- |
| Server 构建 / vet / 单测 | 39 包 ok，0 FAIL（`server-test-v27.1.log`） |
| SDK 构建 / vet / 单测 / race / 一致性 | 30 包 ok，0 FAIL；`CONSISTENCY OK`；并发缺陷修复并双向验证 |
| Android Debug / Release / Lint | APK 两个变体成功；Lint 0 errors / 15 warnings |
| Web lint / test / build | 0 errors / 71 warnings；51/51 测试通过；生产构建成功 |
| 版本统一（4 处代码位 + 2 处常量） | 版本单测 PASS；APK 元数据实测值一致 |
| 格式化基线归零 + 生成器根因修复 | `gofmt -l` 受管代码 0 命中（`git diff --shortstat`：Server 136 文件 +339/-343、SDK 77 文件 +375/-285） |

## 5. 建议的晋级路径（按顺序）

1. 批准 SDK 专用分支 CI → 产出 27.1.0-beta AAR + XCFramework（含 SHA-256 记录）。
2. Android 换 AAR、iOS 换 XCFramework（注意保护 Android 仓库中用户既有的 AAR 未提交改动，先与用户确认覆盖意愿）。
3. 批准 `chat-ios` CI 触发（或指定分支），拿到 iOS 真实构建 + XCTest 结果，验证 BLOCK-1 的两处 Swift 改动。
4. 起独立测试库（非生产）跑 Server 迁移与集成测试；恢复 golangci 规则集。
5. 组织真机跨端回归，输出带时间戳的 E2E 记录。
6. 以上全部 PASS 后，再由产品负责人决定是否 `git tag v27.1.0-beta` 与发布。

## 6. 明确不做的事（遵守任务边界）

- 未 `git push` / 未 `git merge` / 未创建或覆盖任何 Tag / 未发布 Release。
- 未部署 Server、未改生产配置、未连接生产数据库、未执行任何生产迁移。
- 未自动发布 APK/IPA（Release APK 只是本地构建产物，未分发）。
- 未使用 Mock 冒充任何跨端流程；所有未执行项在测试报告中标注为未执行/BLOCKED。
- 未通过关闭检查规则、降低告警等级或加 ignore 让任何一项"变绿"。