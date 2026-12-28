---
title: "13 许可证审计"
description: "**这是本次审计最重要的商业发现**：用户提示的\"不能因为 Server 是 Apache-2.0 就认为 SDK Core 也是 Apache-2.0\"完全成立，而且**变化发生在 2025 年 4 月**，不在仓库 README 显眼位置提示。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/13-license-review.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 本章只做**风险识别**，不构成法律意见。所有结论需法务复核。

## 13.1 核心事实（源码核实）

| 对象 | 许可证 | 证据 |
|---|---|---|
| `openim-sdk-core` **当前基线 v3.8.3-patch.15** | **AGPL-3.0** | 仓库根 `LICENSE` 首行 `GNU AFFERO GENERAL PUBLIC LICENSE Version 3` |
| `openim-sdk-core` 源码文件头 | **Apache-2.0** | 124 个 `.go` 文件含 "Apache License, Version 2.0"，0 个含 "Affero" |
| `openim-sdk-core` 历史版本（≤ 2025-03） | **Apache-2.0** | `git show v3.8.3:LICENSE` = Apache-2.0；`v3.8.3-patch.3` 同 |
| `open-im-server` | **Apache-2.0** | `open-im-server/LICENSE` |
| `openimsdk/protocol` | Apache-2.0 | 上游 `LICENSE` 原始文件 |
| `openimsdk/tools` | Apache-2.0 | 上游 `LICENSE` 原始文件 |

### LICENSE 变更时间线（git 证据）

```
2025-01-08  v3.8.3                → LICENSE = Apache-2.0
2025-03-07  v3.8.3-patch.3        → LICENSE = Apache-2.0
2025-04-22  commit cab5675c       → "Update LICENSE"，Apache-2.0 → AGPL-3.0
2025-05-21  v3.8.3-patch.4        → LICENSE = AGPL-3.0
2026-08-07  v3.8.3-patch.15（基线）→ LICENSE = AGPL-3.0
```

**这是本次审计最重要的商业发现**：用户提示的"不能因为 Server 是 Apache-2.0 就认为 SDK Core 也是 Apache-2.0"完全成立，而且**变化发生在 2025 年 4 月**，不在仓库 README 显眼位置提示。

## 13.2 仓库内部不一致

| 不一致 | 说明 | 风险 |
|---|---|---|
| 根 LICENSE = AGPL-3.0，但 124 个源文件头写 Apache-2.0 | 典型的"换协议未改文件头" | 对下游是**信号混乱**：按文件头判断会误以为可闭源商用；按根 LICENSE 则必须遵守 AGPL |
| 仓库无 `NOTICE`、无 `COPYING` 例外条款、无 CLA 说明 | — | 无法从仓库判断是否存在"官方保留商业授权" |
| `docs/` 无许可证说明 | — | 新接入方容易踩坑 |

> 法务建议：以**根 LICENSE + 官方书面确认为准**，文件头不足以作为授权依据。

## 13.3 第三方依赖许可证

| 依赖 | 许可证 | 对闭源的影响 |
|---|---|---|
| `mattn/go-sqlite3` | MIT | 无 |
| `gorm.io/gorm` / `driver/sqlite` | MIT | 无 |
| `gorilla/websocket` | BSD-3-Clause | 无（保留版权声明） |
| `coder/websocket` | ISC | 无 |
| `google/go-cmp` | BSD-3-Clause | 无 |
| `patrickmn/go-cache` | MIT | 无 |
| `jinzhu/copier` | MIT | 无 |
| `golang.org/x/*` | BSD-3-Clause | 无 |
| `go.uber.org/zap` | MIT | 无 |
| **`hashicorp/golang-lru/v2`** | **MPL-2.0** | 文件级 copyleft：修改其文件需开源该文件；仅引用不修改无义务。**建议不修改** |
| `google.golang.org/protobuf` | BSD-3-Clause | 无 |
| `openimsdk/protocol`、`openimsdk/tools` | Apache-2.0 | 无（需保留 NOTICE/版权） |

**结论**：第三方依赖本身**不构成闭源障碍**；唯一的弱 copyleft 是 MPL-2.0 的 LRU，只要不改源码即可。

## 13.4 AGPL 义务与闭源商业分发的冲突

AGPL-3.0 与 GPL-3.0 的差别在**第 13 条**：若通过计算机网络向用户提供服务，必须向这些用户提供"对应源码"（Corresponding Source）。

对本项目的含义：

| 场景 | AGPL 影响 |
|---|---|
| 客户端 App 内嵌 SDK 并连接你的 Server，用户下载 App | 分发形态触发 AGPL：需向接收者提供 SDK 及其"衍生作品"的源码 |
| Server 部署在云端，用户通过 App 访问 | 第 13 条触发：需向网络交互用户提供源码 |
| 仅内部使用、不对外分发 | 一般不触发分发义务（但"网络服务"仍需评估） |
| 修改 SDK 后闭源分发 | 明确违反 AGPL |

**"衍生作品"的边界**：`gomobile bind` 生成的 AAR/framework 与 SDK 静态链接，通常被视为同一作品；YourIM 自有的 Adapter 若与 SDK 形成单一作品，也可能被要求开源。这一点**必须由法务判断**，不能按"只是调用 API"想当然。

## 13.5 可行路线对比

| 路线 | 合规性 | 成本 | 备注 |
|---|---|---|---|
| A. 采购 OpenIM 官方商业授权 | 最稳 | 商务谈判 | 需官方书面确认授权范围（含改造、闭源分发、Server 侧） |
| B. 锁基线 ≤ `v3.8.3-patch.3`（Apache-2.0） | 可闭源 | 失去 2025-04 之后的所有修复 | 需评估安全/稳定性差距；**且不能 cherry-pick AGPL 提交**（会把 AGPL 代码引入） |
| C. 整体开源 YourIM 客户端 + 服务端（AGPL 合规） | 合规 | 商业模式受限 | 适合"开源核心 + 商业服务"模式 |
| D. 仅复用 Apache-2.0 的 Server，自研客户端引擎（clean-room） | 合规 | 极高（等于重做） | 与"不从零开发"的初衷冲突 |
| E. 直接使用 AGPL 版本闭源分发 | **不合规** | — | 法律风险最高，不建议 |

**推荐顺序：A → B（作为过渡/兜底）→ C**。B 只能作为短期方案，因为旧版本缺少后续修复，且与 Server 新版本可能存在协议不兼容（`protocol` 版本、reqIdentifier 变更）。

## 13.6 商业授权的可能性（待官方确认）

- 公开市场信息显示 OpenIM 生态存在"开源版 + 商业授权"的双轨模式【未核实，仅有二手信息】。
- 仓库本身**没有** `LICENSE-COMMERCIAL`、`CLA`、`CONTACT` 等线索，无法从源码确认商业授权条款。
- 建议动作：向 OpenIM 官方索取 ①商业授权协议文本 ②授权范围（SDK 改造、闭源分发、商标）③报价与限制（是否按 MAU/席位数）。

## 13.7 结论与门禁

1. **当前分析基线（v3.8.3-patch.15）不可直接用于闭源商业分发**，AGPL-3.0 义务明确。
2. 仓库内部许可证声明不一致（根 AGPL / 文件头 Apache），**必须以根 LICENSE 为准**，并把该不一致记录为尽调风险项。
3. 第三方依赖无实质障碍（MPL-2.0 的 LRU 只要不改即可）。
4. **正式发布前设置独立门禁**：
   - 门禁 1：取得官方书面授权，或确认基线落地在 Apache-2.0 区间且不引入 AGPL 代码；
   - 门禁 2：法务出具"衍生作品范围"意见（特别是 gomobile 静态链接与 Adapter 的定性）；
   - 门禁 3：SBOM + 许可证扫描进入 CI（如 `go-licenses`/`syft`），每次升级依赖重跑。
5. **在门禁通过前，不要基于 AGPL 基线做任何对外分发**，包括内测包。
