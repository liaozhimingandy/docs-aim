---
title: "CI/CD"
description: "android-build.yml 对同一 push 产生的多 ref 事件做优先级裁决：**tag v* > main > develop**，只允许最高优先级任务执行；并发组 android-build-${{ github.ref }}，cancel-in-progress"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "development/CI_CD.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（workflow 文件真实存在，触发条件逐行核对）；执行结果仅记录有证据的部分
> 适用范围：开发、发布
> 最后更新时间：2026-12-28

## 1. 工作流总表

| 仓库 | 文件 | 名称 | 触发 | 产物 |
| --- | --- | --- | --- | --- |
| aim-server | `.github/workflows/publish-image.yml` | 镜像发布 | 见文件（仓库推送/手动） | `aim-server` 镜像 |
| aim-core-sdk | `.github/workflows/build.yml` | AIM SDK Platform Build | push `main`/`develop`、tag `v*`；PR `main`/`develop`；`workflow_dispatch` | Android AAR、iOS XCFramework（release `sdk-latest`） |
| chat（Android） | `.github/workflows/android-build.yml` | android-build | push `main`/`develop`、tag `v*`；`workflow_dispatch` | APK/AAB |
| chat-ios | `.github/workflows/ios-build.yml` | iOS Build | push `main`/`master`/`develop`、tag `v*`；PR；`workflow_dispatch`（含 `force_sdk_free`） | iOS 归档 |
| aim-web | 无独立 workflow（本轮未发现） | — | — | 手动构建 |

## 2. 优先级与并发（Android）

`android-build.yml` 对同一 push 产生的多 ref 事件做优先级裁决：**tag `v*` > `main` > `develop`**，只允许最高优先级任务执行；并发组 `android-build-$&#123;&#123; github.ref }}`，`cancel-in-progress: true`。

## 3. SDK 产物发布链路

```mermaid
graph LR
  P["push/tag/dispatch"] --> B["build.yml"]
  B --> A["Android job: AAR"]
  B --> I["iOS job: macos-latest → XCFramework"]
  A --> R["release sdk-latest"]
  I --> R
  R --> C1["Android 集成"]
  R --> C2["iOS 集成"]
```

下载：`https://github.com/liaozhimingandy/aim-sdk-core/releases/download/sdk-latest/aim-sdk-ios-xcframework.zip`（同名 `.txt` 校验）。

> 使用 release 而非 Actions artifact 的原因：artifact 下载需要登录，客户端/协作者无法匿名拉取。

## 4. 当前真实状态

| 项 | 状态 |
| --- | --- |
| SDK CI 最近可确认产物 | 本轮未调用 GitHub API 核对 run；本地 XCFramework 来源 commit NOT_VERIFIED |
| SDK 分支 `feat/official-account` @ `9ec1bc9` | 当前工作区干净；workflow 仍为 push `main`/`develop` + tag `v*`，与“仅 SDK 专用分支触发”决策**冲突**（本轮未改 SDK workflow） |
| iOS `workflow_dispatch` | 需人工点击（本机无 gh CLI / GitHub token，仅有 SSH key） |
| Server 镜像 | 由 `publish-image.yml` 产出；本轮未部署 |
| Android/iOS 客户端 CI | 本轮未执行（分支不在触发列表 / 无 macOS） |

## 5. 文档 CI 门禁（建议，未启用）

在文档相关分支（`docs/*`）或 SDK/Server 专用分支增加：

```yaml
# 示例：不改变 main 发布规则
name: docs-check
on:
  pull_request:
    paths: ["docs/**", "**/*.md"]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Link & index check
        run: pwsh -File docs/scripts/check-docs.ps1
```

约束：只在上述分支生效，**不得**修改 main 的发布/发布门禁规则。

## 6. 失败处理

| 现象 | 处理 |
| --- | --- |
| CI 未触发 | 分支不在触发列表 → 用 `workflow_dispatch` 或合并到 `develop` |
| 契约快照失败 | 确认 API 变更合理后 `-p7b-update-golden` 重建并提交 |
| macOS runner 失败 | 查 Xcode 版本与依赖解析日志；本地无法复现 |
| 产物 404 | 先确认 release `sdk-latest` 是否已生成 |

## 7. 相关文档

[DEVELOPMENT_AND_BUILD.md](./build) · [../release/VERSIONING_AND_RELEASE.md](../release/index) · [../sdk/SDK_BUILD_ARTIFACTS.md](../sdk/build)

## 阶段 B CI 核对（2026-12-29）

| 仓库 | workflow | 实际触发（只读核对） | 备注 |
| --- | --- | --- | --- |
| docs-aim | `docs-build.yml` / `docs-deploy.yml` | 已加入元数据、链接、敏感信息、一致性校验 | 本轮扩展 `validate-consistency.mjs` |
| aim-core-sdk | `.github/workflows/build.yml` | push `[main, develop]`、PR `[main, develop]`、tag `v*`、`workflow_dispatch` | **与项目决策“仅 SDK 专用分支触发”冲突**；本轮仅记录，不修改 |
| chat | `android-build.yml` | push `main/develop`、tag `v*`、`workflow_dispatch` | 当前分支 `fix/audit-video-http-client` 不在自动触发列表 |
| chat-ios | `ios-build.yml` | push `main/master/develop`、tag `v*`、PR、`workflow_dispatch` | 当前分支 `feat/v27-quality` 不在自动触发列表；工作区 dirty |
| aim-web | 本轮未发现独立 workflow | 手动构建 | 工作区 dirty |

> 不修改任何非 docs-aim 仓库的 workflow、发布权限或分支保护。
