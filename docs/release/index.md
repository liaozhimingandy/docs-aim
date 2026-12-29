---
title: "版本发布策略与当前版本矩阵"
description: "AIM 组件版本、分支、Tag、Commit、产物与 SHA-256 统一矩阵；Tag/组件版本/产物来源不等价"
status: PARTIAL
source:
  repository: aim-docs
  path: "release/index.md；五仓库只读采集"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# 版本发布策略与当前版本矩阵

> 采集时间：2026-12-29。采集方式：本地仓库只读 git/文件读取（Web 仓库在 Linux 环境只读采集）；**未重新构建任何产物**。事实冲突如实记录，不修改源仓库。

## 1. 版本原则

1. **Tag、组件版本、App 版本、产物来源 Commit 是四件事**，不得互相代替。
2. 组件可独立演进：Server、SDK Core、Android/iOS/Web App、RTC Native 不要求版本号一致。
3. 工作区 dirty 不得标记为正式发布产物。
4. AAR、XCFramework、WASM 是否来自同一 SDK Commit 必须由各自构建信息/CI 记录证明，不能推断。
5. 文件修改时间不能用来判定产物版本。
6. SDK Core 使用 Go；Android 消费 AAR，iOS 消费 XCFramework，Web 消费 WASM，RTC 使用平台原生 SDK；移动端不得直接导入 SDK Core 源码。

## 2. 统一组件版本矩阵（2026-12-29）

| 组件 | 仓库 | 分支 | Tag | Commit | 组件版本 | 产物 | SHA-256 | Dirty | 验证状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Server | aim-server | `main` | 最近 `v27.0.3-beta`（describe `v27.0.3-beta-28-g386986a`） | `386986a1853bda210ca7b2df870a3a9503b71662` | `AIM_VERSION=27.0.0-beta`（与 Tag/describe 冲突，见 §3） | 运行镜像 `aim-server:local-teamavatar-386986a`（无镜像 digest 记录） | 未计算（镜像非本地单文件） | 7 个未跟踪 `.env.bak-*`（非代码改动） | 路由/迁移/配置已静态核对；本轮未重新编译/测试 → PARTIAL |
| SDK Core | aim-core-sdk | `feat/official-account` | `v27.1.0-beta` | `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` | `version/version=v27.1.0-beta`；`AIM_VERSION=27.0.0-beta`（冲突） | Go 源码 + golden（public API 165 行 / invoke 152 行） | 源码目录不计算 | 0 | 静态/golden 已核对；本轮未复跑 `go test` → PARTIAL |
| Android SDK | aim-core-sdk | 构建来源未记录 | 未记录 | **NOT_VERIFIED**（不能断言为当前 SDK Commit） | 未在 AAR 内核对版本 | `core/aim-sdk/libs/aim-sdk-release.aar`（26,376,544 bytes，mtime 2026-12-28 22:59:08） | `ade84bd23a41be7732643115fdaed4958314b23d5313c6276b7ac17ed84b00c2` | AAR 文件内无 git 信息；源仓库 dirty=0 | 文件哈希已实测；SIDECAR `aim-sdk-release.SHA256SUMS` 仍是旧哈希 `ae98cf…` 不一致 → PARTIAL |
| iOS SDK | aim-core-sdk | 构建来源未记录 | 未记录 | **NOT_VERIFIED** | 未在 XCFramework 内核对版本 | `sdk/AIMCore.xcframework`（device `libaim_sdk.a` 28,654,520 bytes；simulator 55,529,144 bytes） | device `e9b37af98209bea1f73dbae88acfaa4a897c96a21c5fb66d3d1240ad442871e7`；simulator `6631cd7e90f466ce89dae6f8d81fba8162c573006a2f83209523a4e400589e5a` | 源仓库 dirty=0；ChatIOS dirty=10 | 二进制存在并实测哈希；无 Xcode/CI 构建记录关联 → NOT_VERIFIED |
| RTC Native | LiveKit 客户端原生 SDK（外部） | 随平台工程 | 未记录 | 未记录 | **NOT_VERIFIED** | 随 Android/iOS/Web 工程依赖 | 未记录 | — | 仅确认服务端 LiveKit Server 镜像 `livekit/livekit-server:v1.14`；客户端原生版本未核对 → NOT_VERIFIED |
| Web SDK | aim-core-sdk | 构建信息写 `feat/ephemeral-lifecycle` | 未记录 | build-info 写 `a0f2242` | `v27.1.0-beta-id1.1` | `public/sdk/aim.wasm` + `build-info.json` + `SHA256SUMS` | `SHA256SUMS` 存在；未在本轮复算 | `git_dirty: true`（build-info） | 与当前 SDK Core `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` 不一致，属于旧构建信息 → STALE / PARTIAL |
| Android App | chat | `fix/audit-video-http-client` | 最近 `v27.0.1-beta` | `6827e24fee531ea2f6c24123ef88cf77fbe26992` | `versionName=27.1.0-beta`、`versionCode=3`（与最近 Tag 不同） | 本轮未生成 APK/AAB，仓库内未定位可核对产物 | 无 | 0 | 配置/代码入口已核对；本轮未构建/真机 → PARTIAL |
| iOS App | chat-ios | `feat/v27-quality` | 无 tag | `b1d6d68e4a57620615a2d345e18c027a56e7aa05` | `project.yml`: `MARKETING_VERSION=27.1.0`、`CURRENT_PROJECT_VERSION=2`、iOS Deployment Target `16.0` | 本轮未生成 IPA/Archive | 无 | **10 项未提交修改/未跟踪文件**（含 `ChatIOS/Features/Official/` 等） | 存在 XcodeGen `project.yml`；未做 Xcode 编译 → PARTIAL，未提交内容不代表已发布 |
| Web App | aim-web | `fix/audit-web-seq-and-session` | 无 tag | `28853e3759ba357f24efd03da1acec12d54100ee` | `package.json version=27.1.0-beta`、`APP_VERSION=27.1.0-beta` | 本轮未构建/部署；源码在工作区 | 无 | **dirty**（已修改 router/AppShell/MessageBubble/messageContent/messagePreview；未跟踪 `src/features/official/`、`LocationMap.tsx` 等） | Node engines `>=20.19.0`；build `tsc -b && vite build` + postbuild `node scripts/pages-fallback.mjs`；未部署 → PARTIAL |
| Database | aim-server | `main` | — | `386986a1853bda210ca7b2df870a3a9503b71662` | 迁移 `0001`–`0036`（36 文件） | 静态解析最终 59 张表 | 不适用 | 源仓库仅未跟踪 `.env.bak-*` | 未执行隔离空库迁移，线上未连接 → 空库/线上表数 NOT_VERIFIED |

## 3. 已确认的版本事实冲突（不修改源仓库）

| 冲突 | 事实 | 影响/建议 |
| --- | --- | --- |
| Server Tag vs 组件版本 | `git describe` 为 `v27.0.3-beta-28-g386986a`、最近 tag `v27.0.3-beta`，但 `AIM_VERSION` 仍为 `27.0.0-beta` | 组件版本文件未随 tag 更新；发布流程需明确以 git tag 还是版本文件为准 |
| SDK Core 版本文件互相矛盾 | `version/version` = `v27.1.0-beta`，`AIM_VERSION` = `27.0.0-beta` | 构建产物版本溯源不能只看 `AIM_VERSION` |
| SDK public API golden | 实际 165 行 / invoke registry 152 行；`p7b_compat_test.go` 仍断言 `wantAPICount=161` | 直接运行该测试可能失败；文档统一写 165/152，不修改代码 |
| AAR sidecar 哈希过期 | 实际 AAR SHA-256 为 `ade84bd23a41be7732643115fdaed4958314b23d5313c6276b7ac17ed84b00c2`，`aim-sdk-release.SHA256SUMS` 中仍是旧值 | 不能把 sidecar 当作当前产物校验依据；需在 SDK 发布流程重新生成 |
| Web WASM build-info 落后 | build-info 指向 commit `a0f2242`、branch `feat/ephemeral-lifecycle` 且 `git_dirty: true`，与当前 SDK Core 不同 | Web 当前运行产物不能声称来自 `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` |
| iOS 未提交内容 | 官方账号、位置预览等修改/目录未提交 | 不得写入“已发布/已验证”；仅作为工作区代码入口记录 |
| SDK CI 分支策略冲突 | `.github/workflows/build.yml` 当前 `push` 分支为 `[main, develop]`，并支持 tag `v*` 与 `workflow_dispatch`；项目决策要求仅 SDK 专用分支触发 | 仅在文档/ADR 记录冲突；本轮不修改 SDK workflow 与发布权限 |

## 4. 相关文档

[兼容性矩阵](./compatibility) · [发布流程](./release-process) · [SDK 构建](/sdk/build) · [SDK API 参考](/sdk/api-reference) · [产品状态](/introduction/product-status)
