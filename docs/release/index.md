---
title: "版本管理与发布"
description: "门禁清单："
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "release/VERSIONING_AND_RELEASE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：PARTIAL（规则与机制为真实；正式发布记录不在本轮范围）
> 适用范围：发布负责人、各端开发
> 最后更新时间：2026-12-28

## 1. 版本事实

| 对象 | 当前版本 | 真源 |
| --- | --- | --- |
| AIM Server | `v0.1.0`（独立项目基线，非正式发布） | `workspace/aim-server/README.md` |
| 产品线（客户端/SDK） | `v27.1.0-beta`（封版质量治理阶段） | 仓库 Tag / `pkg/version` |
| SDK 契约快照 | 161 导出 API / 152 invoke | `aim_sdk/testdata/p7b_*.golden.txt` |

> 不要在文档或代码里硬编码版本号；以 Tag 与 `pkg/version` 为准。

## 2. 版本号规则（建议执行）

| 变更 | 版本位 |
| --- | --- |
| 不兼容 API/协议/DB | major |
| 新增兼容能力 | minor |
| 修复 | patch |
| 预发布 | `-alpha`/`-beta`/`-rc` 后缀 |

## 3. 分支与标签

| 规则 | 说明 |
| --- | --- |
| 主分支 | `main`（发布）/ `develop`（集成） |
| 特性分支 | `feat/*`、`fix/*` |
| 触发 CI 的分支 | Server：见 `publish-image.yml`；SDK：`main`/`develop`；Android：`main`/`develop`；iOS：`main`/`master`/`develop` |
| 标签 | `v*` 触发构建与产物发布 |
| 禁止 | 为触发 CI 擅自 push 到 `main`/`develop`；`git reset --hard`；`git clean -fd` |

## 4. 发布流程

```mermaid
graph LR
  D["develop 集成"] --> T{"门禁通过?"}
  T -- 是 --> M["合并 main + 打 tag v*"]
  T -- 否 --> F["修复"]
  M --> CI["CI 构建产物"]
  CI --> V["验证（冒烟/契约/迁移）"]
  V --> R["发布（镜像/AAR/XCFramework/APK/IPA/Web）"]
  R --> N["发布说明 + 回滚方案"]
```

门禁清单：

- [ ] 构建通过（Go/Android/iOS/Web 各自）
- [ ] 单测通过（Server、SDK、Web；Android/iOS 视环境）
- [ ] 契约快照未意外变化
- [ ] 迁移已评审（影响表、锁时长、回滚策略）
- [ ] 冒烟：登录、收发、媒体、通话、官方账号
- [ ] 回滚方案已写

## 5. 各端发布

| 端 | 产物 | 发布动作 |
| --- | --- | --- |
| Server | 镜像 | 替换镜像 + 观察启动迁移 |
| SDK | AAR / XCFramework | release `sdk-latest` 覆盖（保留历史 run 记录） |
| Android | APK/AAB | 内测包/商店 |
| iOS | Archive/TestFlight | TestFlight → App Store |
| Web | `dist/` | 静态托管 |

详细步骤：[SDK](../sdk/build)、[Android](../clients/android/index)、[iOS](../clients/ios/index)、[Web](../clients/web/index)。

## 6. 兼容性矩阵

| SDK | Server | Android | iOS | Web |
| --- | --- | --- | --- | --- |
| v27.1.0-beta | v27.1.0-beta / v0.1.0 基线 | compileSdk 36 / JDK 17 | Xcode 15+ | 现代浏览器（需 CA 信任） |
| v26.x | v26.x | compileSdk 35（历史） | — | — |

跨线升级必须：读 ADR → 查 API 变更 → 换产物 → 冒烟。

## 7. 变更记录

- 服务端：`workspace/aim-server/docs/` 下已有兼容矩阵 `AIM_V1_COMPATIBILITY_MATRIX.md`。
- SDK：`workspace/aim-core-sdk/docs/CHANGELOG.md`。
- 本统一文档：`docs/audit/DOCUMENTATION_IMPLEMENTATION_REPORT.md` 记录每次文档变更。

## 8. 发布说明模板

```markdown
## vX.Y.Z（YYYY-MM-DD）
### 变更
- 服务端：…
- SDK：…（契约快照变化：161→N / 152→M）
- 客户端：…
- 数据库：迁移 NNNN（影响表：…）
### 风险与回滚
- …
### 验证
- 构建：… / 单测：… / 冒烟：…
```

## 9. 相关文档

[../development/CI_CD.md](../development/ci-cd) · [../deployment/UPGRADE_AND_ROLLBACK.md](../deployment/upgrade) · [../database/MIGRATION_GUIDE.md](../database/migrations)