# AIM 技术文档第二轮整改 · 阶段 B 最终报告

- **最终状态：`AIM_DOCS_PHASE_B_COMPLETE`**
- 执行日期：2026-12-29
- 文档仓库：`D:\temp\im\docs-aim`
- 当前分支：`main`
- 修改前 HEAD：`ca4ccc66846389b9fe570bc0bf9d12ac533a1be2`
- 修改后 HEAD：`ca4ccc66846389b9fe570bc0bf9d12ac533a1be2`（未提交、未推送，HEAD 不变）

> 说明：以下结论均以本轮真实只读采集、文件修改与命令输出为依据。源仓库未做任何修改；未连接生产数据库；未部署发布；未修改任何非 docs-aim 仓库的代码、CI 或配置。

---

## 1. 最终状态与执行范围

本轮一次性完成了允许范围内的全部整改：

- 修复 API 统一响应字段、WebSocket/RTC 事件名、REST 路由口径、错误码、RTC 网络表述、数据库统计口径、版本矩阵、客户端/SDK 文档、来源版本清单、文档索引、重复文档、OpenAPI 响应 schema 与覆盖率说明；
- 新增跨平台功能矩阵与 SDK CI 分支策略 ADR；
- 扩展自动校验脚本 `validate-consistency.mjs`，更新 `validate-docs.mjs`、`generate-doc-index.mjs`、`package.json` 与 docs-aim CI；
- 完成实际 `npm run check` 与 VitePress 完整构建。

未完成/受边界限制的事项（均已在文档中如实标记，不影响本轮文档整改验收）：

1. 未执行任何源仓库构建、测试、提交、同步或 checkout；因此 RTC 跨网络媒体、空库完整迁移、客户端真机/集成、各端重新构建均保持 `NOT_VERIFIED` / `PARTIAL`。
2. iOS 与 Web 工作区在本轮采集时已存在未提交修改，未清理也未当作正式发布能力；reference 快照未强制同步，标记为 `STALE` / `NOT_SYNCED`。
3. 站点正式域名 `https://www.alsoapp.com/docs-aim/` 与 GitHub Pages 的映射在仓库内无 CNAME/反代证据，保留 `base: '/docs-aim/'` 并标为 `NOT_VERIFIED`。
4. OpenAPI 仅对可确证的接口补充/修正，当前覆盖 18/257（7.0%）；未覆盖接口已列清单与原因，未伪造 Schema。
5. 生产 PostgreSQL 连接 `POSTGRES_SSL_MODE=disable` 与安全基线 `require` 的差异已记录为风险，未修改生产配置。

---

## 2. 修改统计

| 项 | 数量 | 说明 |
| --- | --- | --- |
| 修改已有文件 | **77** | 来自 `git status --porcelain`（含文档、配置、脚本、CI、source-versions、reference index 自动清单） |
| 新增文件 | **4** | `docs/clients/compatibility-matrix.md`、`docs/adr/decisions/ADR-0007-sdk-ci-branch-policy.md`、`scripts/validate-consistency.mjs`、本报告 |
| 删除文件 | **0** | 未自动清理历史文档 |
| 正式文档 | **95** | 非 reference、非 audit、非入口页（脚本口径） |
| 入口文件 | **15** | 首页、各章 `index.md`、`README.md` |
| 自动同步 reference | **151** | `docs/**/reference/**` |
| 历史审计归档 | **83** | `docs/audit/**`，保留历史，不作为当前规范 |
| Markdown 合计 | **344** | 含本报告之外的 docs 目录文件；`validate-links` 检查 344 篇 |
| 元数据 | **193 篇校验通过**（跳过 reference 自动同步区） | 44 篇本轮更新 `lastVerified: 2026-12-29`；49 篇正式文档来源不可追溯保留 `source.commit: UNKNOWN` |
| 内部链接 | **628 个全部通过** | `validate-links` 实测；另修复 VitePress 5 个 reference `README` 链接（生成器规则修复） |
| 自动校验脚本 | **1 个新增 + 2 个扩展** | 新增 `validate-consistency.mjs`；扩展 `validate-docs.mjs`、`generate-doc-index.mjs` |

`git diff --stat`：76 个受 Git 跟踪文件发生变更（1886 insertions / 2570 deletions，构建产物与未跟踪文件不在其中）。

---

## 3. P1 整改结果（AUD-001 至 AUD-011）

### AUD-001 API 统一响应字段错误

- **原问题**：`api/overview.md` 与 OpenAPI 使用不存在的 `errDlgID`、`reqID`。
- **修改文件**：`docs/api/overview.md`、`docs/api/rest/index.md`、`docs/api/rest/core.md`、`docs/api/openapi/index.md`、`docs/public/api/aim-openapi.yaml`、`docs/operations/index.md`。
- **处理方式**：统一改为真实字段 `errCode`、`errMsg`、`errDlt`、`data`；OpenAPI 的 `ErrorResponse`、`ApiResponse` 同步修正；运维日志检索说明移除“响应体 reqID”。
- **代码证据**：`aim-server/third_party/aim-tools/apiresp/resp.go`（`ApiResponse` 仅上述四字段，`errDlt` json 标签为 `errDlt`，`data` 为 `omitempty`）。
- **验证方式**：`validate-consistency.mjs` 禁止正式文档/OpenAPI 出现 `errDlgID:`/`reqID:` 字段；`npm run check` 通过。
- **完成情况**：完成。
- **遗留风险**：无；`operationID` 等中间件字段未在响应体暴露，排障需查日志。

### AUD-002 WebSocket/RTC 事件名缺少 `rtc.` 前缀

- **原问题**：多处文档把 SDK 本地常量 `group.token.expiring` 当作线缆/统一协议事件名。
- **修改文件**：`docs/api/events.md`、`docs/api/websocket/index.md`、`docs/api/websocket/protocol.md`、`docs/integration/livekit.md`、`docs/sdk/rtc-official-account.md`、`docs/architecture/rtc-architecture.md`。
- **处理方式**：明确统一协议事件为 `rtc.group.token.expiring`（SDK 本地常量为 `group.token.expiring`，桥接层映射）；补充触发条件、`rtc.GroupEvent` 关键字段（含 `TokenExpiresAt`）、接收端处理（调用 `/rtc/get_token` 并重连媒体，不整通重呼）、单元测试与“端到端未抓包”说明；同时列出 `rtc.group.call.*` 16 个、`rtc.group.media.*` 5 个事件。
- **代码证据**：`aim-core-sdk/bindings/unified/protocol.go`、`bindings/unified/event_audit_test.go`、`rtc/group.go`、`rtc/group_manager.go`、`rtc/phase5_events_test.go`。
- **验证方式**：一致性脚本检查 RTC/WS 文档包含 `rtc.group.token.expiring`；链接校验与 VitePress 构建通过。
- **完成情况**：文档契约修正完成；端到端验证 `NOT_VERIFIED`（本轮未抓包/真机）。
- **遗留风险**：Payload JSON 包装未做实际抓包核对，文档未虚构完整 JSON。

### AUD-003 REST 路由数量与分组口径错误

- **原问题**：文档写 20 个路由分组，`/msg` 与子路由重复计数，部分模块数量错误。
- **修改文件**：`docs/api/overview.md`、`docs/api/rest/index.md`、`docs/api/rest/core.md`、`docs/api/rest/official-rtc-sticker.md`、`docs/api/rest/route-table.md`、`docs/introduction/overview.md`。
- **处理方式**：按 `router.go` 实际解析统一口径：**257 条唯一路由**；16 个一级业务前缀 + 2 个探针 = 18 个分组；`/msg` 一级前缀 27 = 纯 `/msg` 18 + `/msg/reaction` 3 + `/msg/ephemeral` 6；修正 `/object` 10、`/third` 6、`/admin` 6 等；路由表复用现有 `route-table.md` 未重复建表，并更新 source.commit 为 `386986a...`。
- **代码证据**：`aim-server/internal/api/router.go`（按分组变量嵌套解析，257 条，唯一 257）。
- **验证方式**：`validate-consistency.mjs` 对 `router.go` 与 `route-table.md` 全量集合对拍，0 缺失、0 多余。
- **完成情况**：完成。
- **遗留风险**：`/qr` 组 8 条、部分 `/group` 路由只给路径清单未逐条 DTO 展开；后续可按需补。

### AUD-004 错误码文档缺失约 30 个

- **原问题**：文档约 53 个数值错误码，代码定义 83 个。
- **修改文件**：`docs/api/errors.md`、`scripts/validate-consistency.mjs`。
- **处理方式**：从 `servererrs/code.go` 重新解析 **83** 个数值错误码，逐项补齐名称、含义、可重试性与适用场景；`predefine.go`/`qr.go`/`relation.go` 的别名与预定义不新增数值，已说明并扫描；无法确认可重试性的标“待确认”；不把范围当作定义。
- **代码证据**：`aim-server/pkg/common/servererrs/{code.go,predefine.go,qr.go,relation.go}`。
- **验证方式**：脚本比较代码数值集合与 `errors.md` 数值集合，双向差集为 0；83/83 一致。
- **完成情况**：完成。
- **遗留风险**：个别含义来自代码注释（如 1953），未逐码核对各客户端分支；App 层错误码映射为 `NOT_VERIFIED`。

### AUD-005 RTC 网络与安全文档把未验证能力写得过满

- **原问题**：旧文档暗示 LiveKit 配置完整、IP 隐藏/TURN 已实现，未区分信令与媒体。
- **修改文件**：`docs/architecture/rtc-architecture.md`、`docs/deployment/domains.md`、`docs/deployment/network.md`、`docs/integration/livekit.md`、`docs/sdk/rtc-official-account.md`。
- **处理方式**：按“设计目标 / 当前配置 / 已完成验证 / 未完成验证 / 生产风险”重写；记录 2026-12-29 容器只读检查：LiveKit `port 7880`、`tcp_port 7881`、`udp_port 7882`、`node_ip` 为私网地址、`use_external_ip:false`、未发现 TURN；明确 Nginx 仅代理信令与 TCP 7881 Stream，UDP 7882 为宿主机直接发布；补充 10 项 RTC 网络验证清单；真实 IP 隐藏、TURN 回退、跨网络媒体、断线恢复均标 `PARTIAL/NOT_VERIFIED`。
- **代码/配置证据**：`prod-aim-server-livekit-01` `/etc/livekit.yaml`、Nginx 容器环境 `ROUTES`/`STREAM_ROUTES`、`aim-server/internal/rtc/` 代码。
- **验证方式**：只读 `docker inspect` 类检查与文档校验；未改任何生产配置。
- **完成情况**：完成（按真实证据降级标注）。
- **遗留风险**：私网 `node_ip` 与无 TURN 可能导致跨网络媒体不可用；需后续网络专项验证与部署决策。

### AUD-006 数据库表数量口径冲突与旧复数表名

- **原问题**：文档出现 60/64/65/74KB 等矛盾口径，schema 列旧复数表名，声称生产库导出。
- **修改文件**：`docs/database/overview.md`、`schema.md`、`data-dictionary.md`、`relationships.md`、`docs/operations/backup.md`、`docs/database/client-sqlite.md`。
- **处理方式**：按语句顺序解析 36 个迁移：36 文件、65 条 `CREATE TABLE`、64 个曾创建唯一表名、扣除 DROP/RENAME 后**静态最终 59 张**；列出最终表分组与历史表；`data-dictionary.md` 明确“静态解析生成、未连接数据库、非生产库导出”，顶部最终表清单与 64 个章节对齐，5 张历史表章节加注“历史表”；`backup.md` 不再写死 65；空库迁移与线上表数标 `NOT_VERIFIED`。
- **代码证据**：`aim-server/pkg/common/storage/database/pg/migrations/0001–0036`（`0013`、`0014` 重命名，`0028` 表情对象存储，`0030` 生命周期，`0033`–`0036` 官方账号）。
- **验证方式**：`validate-consistency.mjs` 重算迁移统计并对拍 overview/schema/data-dictionary，全部 59 张最终表均在 schema 与字典顶部清单中。
- **完成情况**：完成。
- **遗留风险**：未启动隔离空库执行全量迁移，空库最终结构与线上迁移状态待专项验证。

### AUD-007 版本兼容矩阵与 SDK API 快照过期

- **原问题**：文档写 161 导出 API；各仓库版本、Tag、产物来源未统一；存在版本文件冲突。
- **修改文件**：`docs/release/index.md`、`docs/release/compatibility.md`、`docs/sdk/build.md`、`docs/sdk/architecture.md`、`docs/sdk/api-reference.md`、`docs/introduction/product-status.md`、`docs/introduction/overview.md`、`docs/adr/decisions/ADR-0001-go-sdk-core-artifacts.md`、`docs/development/build.md`。
- **处理方式**：建立统一组件版本矩阵（组件/仓库/分支/Tag/Commit/组件版本/产物/SHA-256/Dirty/验证状态）；实测 golden **165 public API / 152 invoke registry**，并记录 `p7b_compat_test.go` 仍断言 161 的冲突；记录 Server Tag/describe 与 `AIM_VERSION` 冲突、SDK `version/version` 与 `AIM_VERSION` 冲突、AAR sidecar 哈希过期、Web WASM build-info 旧 commit+dirty；不推断产物来源、不修改源仓库版本文件。
- **代码/产物证据**：`aim-core-sdk/version/version`、`AIM_VERSION`、golden 文件实测行数、`p7b_compat_test.go`；AAR 实测 SHA-256 `ade84bd2...b00c2`；XCFramework device `libaim_sdk.a` 实测 SHA-256 `e9b37af9...4871e7`；Web `public/sdk/build-info.json`。
- **验证方式**：一致性脚本在源仓库存在时实测 golden 行数并比对文档，同时警告 compat 测试 161 冲突。
- **完成情况**：完成。
- **遗留风险**：AAR/XCFramework 无法追溯到具体 SDK commit；sidecar 哈希过期；SDK CI 分支策略冲突（见 AUD-011）。

### AUD-008 Android 文档过期（把已有代码入口写为缺失）

- **原问题**：旧设计系统文档称 Logto 登录、Reaction、引用、搜索、视频等缺失，版本/分支过期。
- **修改文件**：`docs/clients/android/index.md`、`docs/clients/android/design-system.md`。
- **处理方式**：更新仓库状态（`fix/audit-video-http-client` @ `6827e24`，dirty=0，versionName `27.1.0-beta`/3）、AAR 接入与实测哈希；按 `AimAuthApi.kt`、`MessageRepository.kt`（`sendQuote`/搜索）、`ReactionRepository.kt`、`SearchScreen.kt` 等代码入口更新能力描述，并撤销“缺失”结论；逐项保留“流程/单测/集成/真机 = NOT_VERIFIED”，不把入口存在标为 IMPLEMENTED。
- **代码证据**：Android 仓库配置与上述代码文件（只读核对）。
- **验证方式**：文档校验、链接校验、构建通过。
- **完成情况**：完成（文档层面）。
- **遗留风险**：本轮未执行 Gradle 构建、AVD/真机验证；AAR 来源 commit 未记录。

### AUD-009 iOS 文档过期

- **原问题**：旧文档写旧 Commit 8065090、旧 XCFramework、官方账号 BLOCKED、“未发现工程文件”。
- **修改文件**：`docs/clients/ios/index.md`、`docs/clients/ios/parity.md`。
- **处理方式**：更新为 `feat/v27-quality` @ `b1d6d68`、dirty=10；说明使用 XcodeGen `project.yml`（ChatIOS，iOS 16.0，`MARKETING_VERSION=27.1.0`，`CURRENT_PROJECT_VERSION=2`）；记录 XCFramework device/simulator 存在与实测 SHA-256；明确 `Features/Official/`、`OfficialModels.swift`、`StaticMapPreview.swift` 等为未提交修改，不能算已发布，状态 `PARTIAL/NOT_VERIFIED`；删除“官方账号 BLOCKED”旧表述并说明来源。
- **代码/产物证据**：`chat-ios/project.yml`、`sdk/AIMCore.xcframework` 文件与哈希、`git status`（10 项 dirty）。
- **验证方式**：只读文件核对与文档校验。
- **完成情况**：完成（文档层面）。
- **遗留风险**：未 Xcode 编译；未提交代码需原仓库维护者处理。

### AUD-010 Web 文档过期

- **原问题**：旧文档分支/commit 过期，未记录 Node engines、postbuild、WASM build-info 与 dirty 状态。
- **修改文件**：`docs/clients/web/index.md`。
- **处理方式**：更新为 `/home/user/aim-web` `fix/audit-web-seq-and-session` @ `28853e3`（dirty）；记录 `package.json`（`aim-web-demo` 27.1.0-beta、Node >=20.19.0、build `tsc -b && vite build`、postbuild `node scripts/pages-fallback.mjs`、lint/test 脚本）；记录生产域名配置、`ALLOW_QR_LOGIN=true`、`PLATFORM_ID=5`；记录 WASM build-info 指向旧 commit `a0f2242`/`feat/ephemeral-lifecycle`、`git_dirty:true` → `STALE`；明确 `src/features/official/`、`LocationMap.tsx` 为未跟踪修改，不能算已发布。
- **代码证据**：Web 仓库只读采集（Linux 环境）`package.json`、`src/config.ts`、`public/sdk/build-info.json`、`git status`。
- **验证方式**：只读采集与文档校验。
- **完成情况**：完成（文档层面）。
- **遗留风险**：Web 工作区 dirty、WASM 旧构建；未构建/部署验证。

### AUD-011 SDK 文档、产物边界与 CI 分支策略冲突

- **原问题**：旧文档把 SDK Core 写成 Rust、移动端可能被误解为直接引用 SDK Core 源码、未记录 SDK CI 触发策略冲突。
- **修改文件**：`docs/sdk/architecture.md`、`docs/sdk/build.md`、`docs/sdk/api-reference.md`、`docs/sdk/rtc-official-account.md`、`docs/development/ci-cd.md`、`docs/adr/decisions/ADR-0007-sdk-ci-branch-policy.md`、`docs/adr/index.md`。
- **处理方式**：明确 SDK Core 为 Go；Android 只消费 AAR、iOS 只消费 XCFramework、Web 消费 WASM、RTC 使用平台原生 LiveKit SDK；记录 `build.yml` 实际触发为 push `[main, develop]`、PR `[main, develop]`、tag `v*`、`workflow_dispatch`，与“仅 SDK 专用分支触发”决策冲突；新增 ADR-0007 记录冲突与处理边界，**未修改 SDK workflow 或发布权限**。
- **代码证据**：`aim-core-sdk/.github/workflows/build.yml`、`git status`（clean）、`p7b_*.golden.txt`。
- **验证方式**：文档校验与一致性脚本警告记录。
- **完成情况**：完成（文档/ADR 记录，Workflow 保持原样）。
- **遗留风险**：SDK CI 策略冲突仍在，需 SDK 维护者单独评审调整。

---

## 4. P2 整改结果（AUD-012 至 AUD-015）

### AUD-012 来源同步与版本快照

- **原问题**：`sources/source-versions.json` 过期，aim-web 无记录，reference 快照与当前分支不一致。
- **修改文件**：`sources/source-versions.json`、`scripts/generate-doc-index.mjs`、全部 21 个 reference `index.md`。
- **处理方式**：只读采集五个源仓库当前分支/HEAD/dirty 状态与旧 reference 快照信息；保留旧 `referenceCommit`/`syncedAt`，新增 `dirty`、`collectedAt`、`syncStatus`：server/sdk/android/ios 标 `STALE`，aim-web 标 `NOT_SYNCED` 且补齐仓库记录；未执行 checkout/同步，未覆盖任何未提交修改；所有 reference 索引加“历史同步快照”显著提示；生成器支持 README 不生成链接、`--check` 校验。
- **证据**：`sources/source-versions.json` 与五仓库只读 git 状态。
- **验证方式**：`generate-doc-index.mjs --check` 通过；`validate-consistency.mjs` 检查 source-versions 含五个来源。
- **完成情况**：完成（安全采集与标记；未强制同步）。
- **遗留风险**：reference 内容停留在旧快照，需要源仓库稳定后再由维护者执行同步。

### AUD-013 文档索引过期与统计口径

- **原问题**：`doc-inventory.md` 人工数量/状态分布过期，未区分正式/reference/历史/入口。
- **修改文件**：`docs/introduction/doc-inventory.md`、`scripts/generate-doc-index.mjs`。
- **处理方式**：重写生成器，按实际扫描输出“正式 95 / 入口 15 / reference 151 / 历史审计 83 / 合计 344”及正式文档状态分布；reference 按目录计文件数，历史审计按目录计文件数；`--check` 模式纳入 `npm run validate`。
- **验证方式**：`generate-doc-index.mjs --check` 与 `validate-consistency.mjs` 数量检查均通过。
- **完成情况**：完成。
- **遗留风险**：无。

### AUD-014 重复文档与重复标题

- **原问题**：`business-flows.md` 与 `data-flow.md` 正文完全相同；`ephemeral-message.md` 与 `official-account.md` 正文完全相同；WebSocket 两页同标题。
- **修改文件**：`docs/architecture/data-flow.md`、`ephemeral-message.md`、`official-account.md`、`docs/api/websocket/index.md`、`protocol.md`。
- **处理方式**：`business-flows.md` 保留完整时序，`data-flow.md` 改为数据流导航/一致性边界（不再复制正文）；`ephemeral-message.md` 重写为阅后即焚专题（5 表、6 接口、语义约束、证据）；`official-account.md` 重写为官方账号平台专题（独立主体、内置账号、关注/广播台账、审核限流、与 AIM 团队分工、各端证据）；WebSocket 两页标题区分为“协议（速查）”与“协议详解”，速查页精简并链接详解页。未删除历史审计资料，未改变站点导航层级（仅新增矩阵入口）。
- **验证方式**：一致性脚本重复标题/正文检测 0 错误；链接校验通过；VitePress 构建通过。
- **完成情况**：完成。
- **遗留风险**：无。

### AUD-015 文档站点地址与部署映射

- **原问题**：GitHub Pages 地址与背景约定 `https://www.alsoapp.com/docs-aim/` 的映射未核实。
- **修改文件**：`docs/deployment/docs-site.md`、`README.md`、`docs/README.md`。
- **处理方式**：保留 `base: '/docs-aim/'` 与四个正式业务域名；核对 `docs-deploy.yml` 发布到 GitHub Pages、仓库无 `CNAME`；明确自定义域名映射为 `NOT_VERIFIED`，不擅自修改 DNS 或部署目标；更新 README 元数据与硬约束。
- **证据**：`docs/.vitepress/config.mts`、`.github/workflows/docs-deploy.yml`、`docs/public/` 无 CNAME。
- **验证方式**：配置/文件核对；构建通过。
- **完成情况**：完成（按证据标 `NOT_VERIFIED`）。
- **遗留风险**：正式域名是否经反代映射到 Pages 需运维/仓库管理员确认。

---

## 5. P3 自动化结果

### 5.1 新增/扩展脚本

| 脚本 | 变更 | 能力 |
| --- | --- | --- |
| `scripts/validate-consistency.mjs` | **新增** | ① router.go（支持嵌套 Group）与 route-table 全量对拍；② OpenAPI path 必须为 router.go 子集、禁止 errDlgID/reqID；③ servererrs 数值错误码与 errors.md 双向差集，扫描别名/未解析定义；④ 迁移按语句顺序静态解析最终表并核对 overview/schema/data-dictionary；⑤ SDK golden 165/152 核对与 161 过期文案检查；⑥ 正式文档废弃域名/Rust SDK/Consul/etcd/本地端口检查，reference/audit 仅警告；⑦ 四正式域名与 `rtc.group.token.expiring` 检查；⑧ 重复标题/重复正文；⑨ 必需元数据与 UNKNOWN commit 统计；⑩ doc-inventory 数量与 source-versions 五来源检查。区分 ERROR/WARNING；源仓库不可用时跳过源码项并警告。 |
| `scripts/validate-docs.mjs` | 扩展 | 增加 `description`、`lastVerified` 必需校验；`README.md` 纳入校验（首页除外）；支持 7 种状态。 |
| `scripts/generate-doc-index.mjs` | 扩展 | 区分正式/入口/reference/历史审计四类；reference 历史快照横幅；README 不生成死链；新增 `--check` 只读校验。 |

### 5.2 CI 与 package.json

- `package.json`：`validate` 串联 `validate-docs → validate-links → generate-doc-index --check → validate-consistency`；`build` 先 validate 再构建；`check` 覆盖 secrets → index → validate → docs:build；新增 `consistency`、`index:check` 脚本。
- `docs-aim` 的 `docs-build.yml` 与 `docs-deploy.yml`：均加入“文档索引校验”和“一致性校验”步骤；未修改其他仓库 CI。
- `validate-consistency.mjs` 在 CI 无源仓库时会输出警告并跳过代码对拍，静态规则（域名/术语/重复/元数据/索引/OpenAPI 字段）仍执行。

### 5.3 额外补齐

- **OpenAPI**：修正 `ApiResponse`/`ErrorResponse` 字段；补充无请求体的 `POST /auth/logout`、`POST /auth/logout-all`、`GET /healthz`、`GET /readyz`；当前 18/257（7.0%），未覆盖模块清单与原因写入 `docs/api/openapi/index.md`。
- **跨平台功能矩阵**：新增 `docs/clients/compatibility-matrix.md`，覆盖登录认证、消息收发、会话同步、好友、群组、文件、Reaction、@提及、RTC、官方账号、阅后即焚、位置、多端同步，逐列 Server/SDK Core/Android/iOS/Web 与单测/集成/真机状态；导航加入客户端分组。
- **ADR**：新增 `ADR-0007-sdk-ci-branch-policy.md` 并加入 ADR 索引；修正 `ADR-0001` 的 161 过期数量。
- **部署安全差异**：`architecture/security.md` 记录运行容器 `POSTGRES_SSL_MODE=disable` 与规范差异（未写入任何凭据）。

---

## 6. 版本兼容矩阵（最终采集）

| 组件 | 仓库 | 分支 | Tag | Commit | 组件版本 | 产物 | SHA-256 | Dirty | 验证状态 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Server | aim-server | `main` | 最近 `v27.0.3-beta`（describe `v27.0.3-beta-28-g386986a`） | `386986a1853bda210ca7b2df870a3a9503b71662` | `AIM_VERSION=27.0.0-beta`（冲突） | 运行镜像 `aim-server:local-teamavatar-386986a` | 未计算（镜像无 digest 记录） | 7 个未跟踪 `.env.bak-*` | 静态核对；本轮未编译/测试 → PARTIAL |
| SDK Core | aim-core-sdk | `feat/official-account` | `v27.1.0-beta` | `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` | `version/version=v27.1.0-beta`；`AIM_VERSION=27.0.0-beta`（冲突） | Go 源码 + golden 165/152 | 不适用 | 0 | 静态/golden 已核对；未复跑 Go 测试 → PARTIAL |
| Android SDK | aim-core-sdk（来源未记录） | 未记录 | 未记录 | **NOT_VERIFIED** | 未核对 | `core/aim-sdk/libs/aim-sdk-release.aar`（26,376,544 bytes） | `ade84bd23a41be7732643115fdaed4958314b23d5313c6276b7ac17ed84b00c2` | 源仓库 0 | 实测哈希；sidecar 旧哈希不一致 → PARTIAL |
| iOS SDK | aim-core-sdk（来源未记录） | 未记录 | 未记录 | **NOT_VERIFIED** | 未核对 | `sdk/AIMCore.xcframework`（device 28,654,520 bytes；simulator 55,529,144 bytes） | device `e9b37af98209bea1f73dbae88acfaa4a897c96a21c5fb66d3d1240ad442871e7`；sim `6631cd7e...589e5a` | 源仓库 0；ChatIOS dirty=10 | 二进制存在；无构建记录关联 → NOT_VERIFIED |
| RTC Native | 外部 LiveKit 客户端原生 SDK | 随平台 | 未记录 | 未记录 | **NOT_VERIFIED** | 随各端工程 | 未记录 | — | 服务端 LiveKit Server `v1.14`；客户端版本未核对 → NOT_VERIFIED |
| Web SDK | aim-core-sdk（按 build-info） | `feat/ephemeral-lifecycle`（build-info） | 未记录 | `a0f2242`（build-info） | `v27.1.0-beta-id1.1` | `public/sdk/aim.wasm` + `build-info.json` + `SHA256SUMS` | 文件存在未复算 | build-info `git_dirty:true` | 与当前 SDK Core 不一致 → STALE / PARTIAL |
| Android App | chat | `fix/audit-video-http-client` | 最近 `v27.0.1-beta` | `6827e24fee531ea2f6c24123ef88cf77fbe26992` | `versionName=27.1.0-beta`、`versionCode=3` | 本轮未生成 APK/AAB | 无 | 0 | 配置/入口核对；未构建/真机 → PARTIAL |
| iOS App | chat-ios | `feat/v27-quality` | 无 tag | `b1d6d68e4a57620615a2d345e18c027a56e7aa05` | `MARKETING_VERSION=27.1.0`、`CURRENT_PROJECT_VERSION=2`、iOS 16.0 | 本轮未生成 IPA/Archive | 无 | **10** | `project.yml` 存在；未 Xcode 编译；未提交内容不代表发布 → PARTIAL |
| Web App | aim-web | `fix/audit-web-seq-and-session` | 无 tag | `28853e3759ba357f24efd03da1acec12d54100ee` | `27.1.0-beta` | 本轮未构建/部署 | 无 | **dirty** | Node >=20.19.0；build/postbuild 已核对；未构建/部署 → PARTIAL |
| Database | aim-server | `main` | — | `386986a...` | 迁移 `0001`–`0036`（36 文件） | 静态解析最终 59 张表 | 不适用 | 仅未跟踪 `.env.bak-*` | 未执行隔离空库迁移/未连生产库 → 空库/线上表数 NOT_VERIFIED |

**版本事实冲突（均未修改源仓库）**：Server `AIM_VERSION` 与 tag/describe 不一致；SDK Core `version/version` 与 `AIM_VERSION` 不一致；`p7b_compat_test.go` 仍断言 161；AAR sidecar 哈希过期；Web WASM build-info 落后且 dirty；iOS/Web 工作区 dirty；SDK CI 触发分支冲突。

---

## 7. 文档与代码一致性

| 维度 | 结果 |
| --- | --- |
| API 字段 | 正式文档与 OpenAPI 统一为 `errCode/errMsg/errDlt/data`；`errDlgID`/`reqID` 已清理（仅保留“不存在”的解释性说明） |
| WebSocket 事件 | 文档统一使用 `rtc.group.token.expiring`（SDK 本地 `group.token.expiring` 仅作映射说明）；`rtc.group.call.*`/`rtc.group.media.*` 与统一协议一致；端到端未验证 |
| REST 路由 | router.go 257 条、route-table 257 行、唯一集合完全一致；分组口径统一（16 业务前缀 + 2 探针；`/msg` 27 含 reaction 3/ephemeral 6） |
| 错误码 | 代码 83 个数值错误码，文档 83 个，双向差集 0；别名/预定义已扫描说明 |
| 数据库 | 迁移 36 / CREATE 65 / 唯一曾创建 64 / 静态最终 59；data-dictionary 标静态解析且历史表标注；空库与线上 NOT_VERIFIED |
| SDK 产物 | golden 165/152 与文档一致；AAR/XCFramework 实测哈希已记录；来源 commit 不能追溯处标 NOT_VERIFIED；Web WASM 标 STALE |
| 客户端 | Android/iOS/Web 已按当前分支/commit/dirty 与代码入口改写；未提交修改未标为已发布；所有未复跑验证层级标 NOT_VERIFIED |
| RTC 网络 | 私网 `node_ip`、`use_external_ip:false`、未发现 TURN、UDP 7882 直发宿主机已如实记录；IP 隐藏/TURN/跨网络媒体未标 IMPLEMENTED |
| SDK CI 策略 | 实际 `main/develop` 触发与决策冲突已记录在文档与 ADR-0007，未修改 Workflow |
| 历史资料 | reference 151 篇保留并加“历史同步快照”标识；audit 83 篇保留，不作为当前规范 |

---

## 8. 构建与测试结果（实际执行）

| 命令 | 结果 | 摘要 |
| --- | --- | --- |
| `node scripts/generate-doc-index.mjs` | 通过 | 正式 95 / 入口 15 / reference 151 / 历史 83；更新 21 个 reference/index.md 清单 |
| `node scripts/generate-doc-index.mjs --check` | 通过 | doc-inventory 与 reference 清单最新 |
| `node scripts/validate-docs.mjs` | 通过 | 检查 193 篇（跳过 reference），0 错误 |
| `node scripts/validate-links.mjs` | 通过 | 检查 344 篇、628 个内部链接，0 死链 |
| `node scripts/validate-consistency.mjs` | 通过（18 条警告） | 257 路由一致；83/83 错误码；36/65/64/59 迁移一致；165/152 golden；OpenAPI 18/257；警告为历史 reference/audit 旧术语及 SDK compat 161 已知冲突、UNKNOWN commit 统计 |
| `node scripts/scan-secrets.mjs` | 通过 | 14 条占位符/本地样例提示，未发现真实密钥 |
| `npm run check` | **通过（exit 0）** | 串联 secrets → index → validate（docs/links/index-check/consistency）→ VitePress build，全部成功 |
| `npm run docs:build`（含于 `npm run check`） | 通过 | VitePress v1.6.4 构建完成（53.22s）；仅 chunk >500kB 非阻断警告 |

> 未执行的验证已如实记录：未运行各业务仓库编译/单测/集成/真机；未连接生产 DB；未执行隔离空库迁移；未做 RTC ICE 抓包/跨网络通话；未做 Xcode/Gradle 构建；未调用 GitHub API 核对 CI run。

---

## 9. 未完成事项与风险

| 项 | 原因 | 当前标记 | 建议后续 |
| --- | --- | --- | --- |
| RTC 私网 `node_ip`/无 TURN/真实 IP 隐藏 | 需生产网络配置与跨网络真机验证，本轮禁止改配置 | PARTIAL / NOT_VERIFIED | 专项网络验证 + 部署方案评审（公网地址策略、TURN、安全组） |
| 隔离空库完整迁移与线上表数 | 本轮禁止连接生产库、未启动隔离空库 | NOT_VERIFIED | 在隔离空库执行 0001–0036 并记录 `\dt` 实测 |
| Android/iOS/Web 构建与真机 | 本轮仅 docs-aim 范围，禁止改源仓库 | PARTIAL / NOT_VERIFIED | 各端维护者提交未提交修改并跑 CI/真机 |
| iOS dirty=10 与未提交官方账号/位置代码 | 源仓库已有未提交修改，不能清理/提交 | NOT_VERIFIED（仅工作区入口） | iOS 维护者评审提交并 Xcode 构建 |
| Web dirty、WASM 旧 build-info | 源仓库 dirty，不能当作发布 | STALE / PARTIAL | Web 维护者提交并重建/同步 WASM |
| AAR/XCFramework 来源 commit、sidecar 哈希过期 | 产物无内嵌 commit；sidecar 未更新 | PARTIAL（哈希实测，来源 NOT_VERIFIED） | SDK 发布流程记录来源 commit 并重新生成 sidecar |
| SDK `p7b_compat_test` 161 与 golden 165 | 源仓库代码冲突，本轮禁止修改业务代码 | 警告（文档如实记录） | SDK 维护者修复测试断言并复跑 |
| SDK CI 分支策略冲突 | 禁止改 SDK workflow/权限 | 已记录 ADR-0007 | SDK 维护者评审调整触发分支 |
| 版本文件冲突（`AIM_VERSION` 等） | 禁止改源仓库版本文件 | 文档记录 | 发布流程统一版本来源 |
| `POSTGRES_SSL_MODE=disable` 与安全基线差异 | 禁止改生产配置 | 风险记录（NOT_VERIFIED） | 评估网络边界并制定 `require` 切换方案 |
| 文档站点自定义域名映射 | 仓库无 CNAME/反代证据 | NOT_VERIFIED | 确认 `www.alsoapp.com/docs-aim/` 的实际反代/DNS 配置 |
| reference 快照过期 / Web 未同步 | 源仓库 dirty 或环境路径限制，禁止强制同步 | STALE / NOT_SYNCED | 源仓库稳定后由维护者运行同步 |
| OpenAPI 覆盖率 7.0% | 未逐一核对全部 DTO，禁止虚构 | PARTIAL（18/257，未覆盖清单已列出） | 按模块逐组补 schema 并加入 CI 子集检查 |
| 49 篇 `source.commit: UNKNOWN` | 历史来源不可追溯，不伪造 | 保留 UNKNOWN | 后续逐篇核实来源或迁入 audit |
| Android/iOS 端 @ 提及等未完成任务 | 源仓库已有待办，不属于本轮文档范围 | 文档矩阵标 PARTIAL/NOT_VERIFIED | 按产品计划在源仓库推进 |

---

## 10. Git 状态与边界确认

### docs-aim

- 当前分支：`main`
- 修改前 HEAD：`ca4ccc66846389b9fe570bc0bf9d12ac533a1be2`
- 修改后 HEAD：`ca4ccc66846389b9fe570bc0bf9d12ac533a1be2`（未 commit，HEAD 不变）
- 工作区：**未提交**（77 个已有文件修改 + 4 个新增文件，含本报告；0 删除）；**未 push**
- 构建产物 `docs/.vitepress/dist` 为本地构建输出（按仓库规则未纳入 Git 提交）

### 源仓库（只读采集，均未修改）

| 仓库 | 分支 | HEAD | 工作区状态（本轮采集） |
| --- | --- | --- | --- |
| aim-server | `main` | `386986a` | dirty=7：仅未跟踪 `.env.bak-*`，无已跟踪文件修改 |
| aim-core-sdk | `feat/official-account` | `9ec1bc9` | clean |
| chat (Android) | `fix/audit-video-http-client` | `6827e24` | clean |
| chat-ios | `feat/v27-quality` | `b1d6d68` | dirty=10（会话开始前已存在，本轮未触碰） |
| aim-web（Linux `/home/user/aim-web`） | `fix/audit-web-seq-and-session` | `28853e3` | dirty（会话开始前已存在，本轮未触碰） |

**未执行**：`git commit`、`git push`、`git reset`、`git clean`、`git checkout`、`git switch`、`git stash`、`git pull`、生产部署、源仓库任何写操作。