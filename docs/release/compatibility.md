---
title: "版本兼容矩阵与 API 快照"
description: "当前组件兼容性、SDK golden 契约计数、iOS/Android 平台要求与历史 v1.0.0 兼容记录"
status: PARTIAL
source:
  repository: aim-core-sdk
  path: "aim_sdk/testdata/p7b_*.golden.txt；五仓库只读采集"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# 版本兼容矩阵

> 当前组件版本与产物哈希见 [版本发布策略与当前版本矩阵](./)。本页只记录**兼容契约、平台要求与已确认冲突**；历史 v1.0.0 记录保留在附录。

## 1. SDK Core 契约快照（2026-12-29）

| 项 | 值 | 证据 |
| --- | --- | --- |
| SDK 分支 / Commit | `feat/official-account` / `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` | `git` 只读采集 |
| Tag / version/version | `v27.1.0-beta` / `v27.1.0-beta` | 文件读取 |
| `AIM_VERSION` | `27.0.0-beta`（冲突，不用于契约判断） | 文件读取 |
| Public API golden | **165** 行 | `aim_sdk/testdata/p7b_public_api.golden.txt` 实测行数 |
| Invoke registry golden | **152** 行 | `aim_sdk/testdata/p7b_invoke_registry.golden.txt` 实测行数 |
| 兼容测试断言 | `p7b_compat_test.go` 仍写 `wantAPICount=161` | 与 golden 不一致，记为已知失败风险；本轮未修改源码、未复跑测试 |
| 事件协议版本 | `aim.v1` | WS 子协议锚点 |

> 旧文档中“161 个导出 API”“161 行 golden”均已过期。当前口径：**165 public API / 152 invoke registry**；若测试失败，以源码 golden 与兼容测试修复需求为准，不在文档中掩盖。

## 2. 平台与产物兼容要求

| 组件 | 最低/目标 | 产物/构建要求 |
| --- | --- | --- |
| Server | Go 服务端；PostgreSQL / Redis / Kafka / RustFS / LiveKit / Logto / Nginx | 路由 257 条；迁移 0001–0036（静态最终 59 表，空库未验证） |
| Android App | `compileSdk=36`、`minSdk=24`、`targetSdk=34`、JVM 17、Kotlin；`versionName=27.1.0-beta`、`versionCode=3` | 只消费 AAR（`core/aim-sdk/libs/aim-sdk-release.aar`）；不直接导入 SDK Core 源码 |
| iOS App | iOS Deployment Target `16.0`；XcodeGen `project.yml`；`MARKETING_VERSION=27.1.0`、`CURRENT_PROJECT_VERSION=2` | 只消费 XCFramework（`sdk/AIMCore.xcframework`，含 device + simulator）；不直接导入 SDK Core 源码 |
| Web App | Node `>=20.19.0`；`aim-web-demo` `27.1.0-beta` | 消费 `public/sdk/aim.wasm` + `build-info.json`；当前 build-info 为旧 commit 且 dirty（STALE） |
| RTC Native | LiveKit 客户端原生 SDK（平台各自） | 服务端 LiveKit Server `v1.14`；客户端原生版本未核对 → NOT_VERIFIED |

## 3. 跨组件兼容规则

1. SDK Core 的公开 API/事件是各端共同契约；各端只通过构建产物接入，不复制核心业务逻辑。
2. 移动端 AAR/XCFramework 与 Web WASM 可来自不同构建批次；发布说明必须记录各自来源 commit（当前无法追溯的标记 NOT_VERIFIED）。
3. 事件名以统一协议 `rtc.group.*` 等为准；SDK 本地常量与线缆名可能相差 `rtc.` 前缀（如 `group.token.expiring` → `rtc.group.token.expiring`）。
4. 数据库迁移只前向；客户端与 Server 兼容需覆盖“旧客户端 + 新 Server”至少一个发布周期。
5. 版本号独立演进：App `27.1.0` 不等于 SDK `v27.1.0-beta`，也不等于 Server `v27.0.3-beta`。

## 4. 客户端能力证据

各功能在 Server / SDK Core / Android / iOS / Web 的证据状态见 [跨平台功能矩阵](/clients/compatibility-matrix)。任何未构建、未真机验证的能力不得标为 `IMPLEMENTED`。

## 5. 附录：历史 v1.0.0 兼容记录（2026-04，不再代表当前）

| 端 | 基线 | 当前情况 |
| --- | --- | --- |
| Android | 1.0.0 (1) | 已升级到 27.1.0-beta (3)；AAR 换版 |
| iOS | 1.0.0 (1) | 已升级到 27.1.0 (2)，但工作区 dirty，未提交功能不代表发布 |
| Web | 1.0.0 | 已升级到 27.1.0-beta；WASM build-info 落后 |

历史 `409` 等旧错误码说明不再代表当前错误码体系，以 [错误码](/api/errors) 为准。
