---
title: "文档审计报告"
description: "**合计审计前**：约 57 篇（含历史），但**没有统一入口、没有 API 全量文档、没有 WS 协议文档、没有数据库字典、没有部署/端口/TLS 文档**。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "audit/DOCUMENTATION_AUDIT_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（只读审计，未修改任何仓库文件）
> 审计时间：2026-12-28
> 最后更新时间：2026-12-28
> 审计范围：`D:\temp\im` 下 5 个仓库 + `docs/` + 基础设施配置
> 审计方式：静态扫描（文件清单、路由注册、迁移、workflow、Compose、config、SDK 导出、事件常量），**未连接生产库、未重启任何服务**

## 1. Git 基线（审计起点）

| 仓库 | 分支 @ HEAD | 未提交 |
| --- | --- | --- |
| aim-server | `feat/ephemeral-messages` @ `ee8dafa` | 30 |
| aim-core-sdk | `feat/official-account` @ `975f9d7` | 0 |
| chat（Android） | `fix/audit-video-http-client` @ `8e2d2e6` | 10 |
| chat-ios | `feat/v27-quality` @ `8065090` | 7 |
| aim-web（云主机） | `fix/audit-web-seq-and-session` @ `b50ffc4` | 6 |

## 2. 文档资产统计（审计前）

| 位置 | 篇数 | 备注 |
| --- | --- | --- |
| `workspace/aim-server/docs/` | 19 | 含 `CODEOWNERS`、`ARCHITECTURE.md`、`API_REFERENCE.md`、`CONFIGURATION.md` 等 |
| `workspace/aim-core-sdk/docs/` | 18 | 含 `BUILD.md`、`CHANGELOG.md`、`PLATFORM_SUPPORT.md`、`SDK_EVENT_LISTENER_REFERENCE.md` |
| `chat/docs/` | 9 | 含 `ARCHITECTURE.md`、`DESIGN_SYSTEM.md`、`TESTING.md` + 4 份阶段性报告 |
| `chat-ios/docs/` | 7 | 含 `bundle-id.md`、`icons.md`、`sdk-gaps.md` |
| `docs/openim-sdk-core-audit/` | 14 | 上游 OpenIM 审计，**非 AIM 现行文档** |
| `docs/` 统一体系 | 0 | **审计前不存在** |
| 根 README | 4 | server / sdk / chat / chat-ios 各 1（3.3KB–8.9KB） |
| Web 仓库 | 0 | 无文档目录 |

**合计审计前**：约 57 篇（含历史），但**没有统一入口、没有 API 全量文档、没有 WS 协议文档、没有数据库字典、没有部署/端口/TLS 文档**。

## 3. 各仓库文档覆盖率

| 仓库 | 应有 | 实有 | 覆盖率 | 结论 |
| --- | --- | --- | --- | --- |
| Server API | 257 处路由 | `API_REFERENCE.md` 仅 31 条路径（**0 处 `/official`**） | ≈12% | 严重过时 |
| WebSocket | 握手 + 事件族 | 无（仅历史备份目录有旧稿） | 0% | 缺失 |
| 数据库 | 66 条建表语句 | `AIM_ID_STANDARD.md` 等零散提及，无字典 | &lt;10% | 缺失 |
| SDK API | 161 导出 / 42 Client 方法 | `AIM_P7B_*` 系列覆盖设计，无逐方法参考 | ≈40% | 不完整 |
| Android | 22 模块 + AAR 集成 | 架构/设计/测试有，AAR 与 JDK 要求未成文 | ≈50% | 不完整 |
| iOS | 集成 + CI + 权限 | 仅 bundle/icons/gaps | ≈20% | 不完整 |
| Web | 环境/API/WS/构建/部署 | 0 | 0% | 缺失 |
| 部署 | 环境/端口/域名/TLS/Compose | `DEPLOYMENT_GUIDE.md`、`DEPLOYMENT.md` 存在但未覆盖端口表/证书链/媒体端口 | ≈40% | 不完整 |
| 运维 | 监控/日志/故障 | `OPERATIONS_GUIDE.md` 存在，缺故障速查 | ≈30% | 不完整 |

## 4. 过时文档清单

| 文档 | 问题 | 证据 |
| --- | --- | --- |
| `aim-server/docs/API_REFERENCE.md` | 605 行、仅 31 条路径、无 `/official`、无 `/rtc`、无 `/msg/ephemeral`、无 `/qr` | 与 `router.go` 257 处注册对比 |
| `aim-server/docs/DEPLOYMENT.md` 与 `DEPLOYMENT_GUIDE.md` | 两份并存，均未包含 10001 保留、LiveKit 媒体端口、RustFS 桶约束 | 与实际 config 对比 |
| `aim-server/docs/SERVICE_CATALOG.md` | 未包含 `official` 相关包与 `internal/officialpush` | 目录对比 |
| `docs/openim-sdk-core-audit/*` | OpenIM 上游审计，不再代表 AIM 实现 | SDK 已独立 |
| `aim-core-sdk/docs/AIM_V1_COMPATIBILITY_MATRIX.md` 与 `aim-server/docs/AIM_V1_COMPATIBILITY_MATRIX.md` | 同名两份，内容口径可能不一致 | 文件名重复 |

## 5. 缺失文档清单（审计前）

1. 统一文档入口与索引（`docs/README.md`、索引）。
2. REST API 全量文档（257 条）。
3. WebSocket 协议与事件目录。
4. OpenAPI 规范（全仓库无 `openapi/swagger` 资产，除依赖缓存）。
5. 数据库 Schema 与数据字典、迁移指南。
6. SDK 逐方法 API 参考与产物集成说明。
7. Web 集成/构建/部署文档。
8. iOS 构建与 XCFramework 集成、权限、发布。
9. 端口/域名/TLS/信任链文档。
10. 第三方集成（Logto / LiveKit / RustFS / Push）独立文档。
11. 安全架构（认证/授权/会话/威胁模型）。
12. 业务端到端流程（客户端→SDK→Server→DB→WS）。
13. 版本/发布/兼容矩阵（统一口径）。
14. 文档治理规则、模板、自动化校验。

## 6. 代码与文档不一致（高风险优先）

| 编号 | 不一致 | 风险 | 处理 |
| --- | --- | --- | --- |
| D-01 | API 文档缺 226 条路径（含全部官方账号） | 高（接入方按旧文档开发必然失败） | 本轮新增全量 API 文档 |
| D-02 | 无 WS 协议文档 | 高（握手子协议、踢线、seq 全靠口口相传） | 本轮新增 |
| D-03 | 无数据库字典，`im_user.ex` 为 text 列需 `::jsonb` 这类坑无记录 | 高 | 本轮新增字典并注明 |
| D-04 | 部署文档未写 10001 保留与 LiveKit 媒体端口 | 高（部署踩坑） | 本轮新增端口表 |
| D-05 | 无 TLS/自签 CA 信任说明（尤其 Web 无法靠内置 CA） | 中高 | 本轮新增 |
| D-06 | iOS 仓库无工程文件（`.xcodeproj`）记录 | 中 | 记入缺口 G-05 |
| D-07 | Nginx 配置未入库（仅证书材料） | 中高 | 记入缺口 G-03 |
| D-08 | 版本口径冲突：server `v0.1.0` vs 客户端 `v27.1.0-beta` | 中 | 统一说明（不同对象） |
| D-09 | `delete_msg_phsical_by_seq` 拼写错误仍在用 | 低 | 文档如实记录，不改代码 |
| D-10 | Web 仓库无任何文档，且本地目录为空壳 | 中 | 新增 Web 指南并标注路径风险 |

## 7. 历史遗留内容

| 位置 | 内容 | 处置 |
| --- | --- | --- |
| `docs/openim-sdk-core-audit/` | OpenIM 时代审计（含 `11-yourim-adaptation.md`） | 保留但标记 DEPRECATED，索引中注明"非现行依据" |
| `workspace/aim-git-reset-backup/` | 旧协议文档 `WEBSOCKET_PROTOCOL.md`、`HTTP_PROTOCOL.md` | 不采用为现行文档，仅作历史参考 |
| `aim-runtime/go-cache/pkg/mod/**` 中的 openapi json | 依赖缓存，非项目资产 | 忽略 |
| `delete_msg_phsical_by_seq` | 拼写错误 | 保持现状，文档对齐 |

## 8. 建议的最终目录（已落地）

见 [README.md](/audit/quality/) 的目录树。相对原建议做了裁剪：合并 `clients/*` 子文档为三份指南、合并 `deployment` 中同类项、ADR 采用 6 篇覆盖 11 个决策点，避免产生空文件。

## 9. 本轮修改计划（已执行）

| 阶段 | 内容 | 结果 |
| --- | --- | --- |
| 1 | 盘点与审计 | 完成（本文件） |
| 2 | 统一目录与入口 | 完成 |
| 3 | 架构 + ADR | 完成（8 + 7 篇） |
| 4 | API + WS + 错误码 + OpenAPI | 完成（6 篇 + 1 yaml） |
| 5 | 数据库 | 完成（3 篇） |
| 6 | SDK | 完成（3 篇） |
| 7 | 三端 | 完成（3 篇） |
| 8 | 部署 | 完成（5 篇） |
| 9 | 第三方集成 / 安全 | 完成（2 篇） |
| 10 | 开发/CI/运维/发布/业务 | 完成（6 篇） |
| 11 | 自动化校验 | 完成（`scripts/check-docs.ps1`） |
| 12 | 报告 | 完成（4 篇） |

## 10. 未做（受约束）

- 未 commit / push / tag / 部署。
- 未修改任何业务代码、迁移、协议、生产配置。
- 未连接生产数据库、未重启 Docker / `prod-aim-*`。
- 因此：生产库结构对照、迁移复跑、iOS 编译验证、APNs 端到端均记为 BLOCKED/NOT_VERIFIED（见 [DOCUMENTATION_GAP_REGISTER.md](./documentation-gap-register)）。

## 11. 相关文档

[DOCUMENTATION_IMPLEMENTATION_REPORT.md](./documentation-implementation-report) · [DOCUMENTATION_VALIDATION_REPORT.md](./documentation-validation-report) · [DOCUMENTATION_GAP_REGISTER.md](./documentation-gap-register)