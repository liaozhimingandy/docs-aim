---
title: "文档缺口清单"
description: "G-23/G-24 为第二轮新增并关闭；G-25/G-26 为第二轮新识别的剩余风险，未改变 AIM_DOCUMENTATION_PARTIAL 结论。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "audit/DOCUMENTATION_GAP_REGISTER.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（缺口均来自本轮只读审计）
> 最后更新时间：2026-12-28
> 严重程度：P0 阻塞交付 / P1 影响准确性 / P2 影响易用性 / P3 改进项

| 编号 | 文档/对象 | 问题 | 影响 | 严重度 | 解决方案 | 责任模块 | 当前状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| G-01 | `aim-server/docs/API_REFERENCE.md` | 仅 31 条路径、无 `/official` 等新模块 | 外部按旧文档接入必然失败 | P0 | 已由 `docs/api/*` 取代；建议在原文件头部加"已过时"提示 | Server | 文档已补；旧文件处置待确认 |
| G-02 | 数据库版本 | 0036 之后未复跑 `TestMigrateEmptyDatabase`，唯一表数可能变化 | 表数/迁移数与文档不符 | P1 | 恢复 Docker 后跑隔离库测试并更新 `DATABASE_SCHEMA.md` §1 | Server | BLOCKED（Docker 引擎不可用，禁止为验证重启） |
| G-03 | Nginx 配置 | 仓库内只有证书材料（`nginx-fullchain-*.pem`、`nginx-T-*.txt`），无 `server`/`upstream`/`stream` 配置 | 无法核对域名分流、body 限制、TLS 参数 | P0 | 将脱敏后的 Nginx 配置纳入仓库（或在受控环境导出只读快照） | 基础设施 | BLOCKED（需运维配合，禁止改生产配置） |
| G-04 | 生产库结构 | 未与迁移对照（禁止连生产库） | 无法确认线上 schema 与仓库一致 | P1 | 由运维在只读窗口导出 `information_schema` 快照比对 | Server/运维 | BLOCKED（约束 18.2） |
| G-05 | iOS 工程文件 | 仓库内未发现 `.xcodeproj`/`.xcworkspace`/`Package.swift` | 无法确认能否本地/CI 直接编译 | P1 | 确认工程文件是否应入库；若否则在文档写明生成方式 | iOS | NOT_VERIFIED |
| G-06 | iOS 产物 | `AIMCore.xcframework` 为 `6333ea`，不含 official ABI | 官方账号 iOS 无法编译验证 | P1 | 触发 `workflow_dispatch` → 下载 → 替换 → 记 run id | SDK/iOS | BLOCKED（需人工点 CI） |
| G-07 | Android 构建 | 本机无 JDK 17（`JAVA_HOME` 指向不存在目录） | 零编译证据 | P1 | 安装 JDK 17 并重设 `JAVA_HOME`，跑 `:app:assembleDebug` | Android | BLOCKED |
| G-08 | SDK cgo 包 | MinGW 32 位，`pkg/db`/`storage/sqlite` 与 `-race` 无法构建 | 本地无法覆盖本地存储与并发检测 | P2 | 用 CI 产物或 64 位工具链 | SDK | BLOCKED |
| G-09 | 依赖漏洞扫描 | `govulncheck` / `npm audit` / Gradle check 未执行 | 供应链风险未知 | P1 | 在 CI 增加只读扫描任务 | 全体 | PLANNED |
| G-10 | Web 工程 | 本地 `D:\temp\im\aim-web` 为空壳；`engines` 未核对 | 易误用错误目录、Node 版本不明 | P1 | 文档已标注；核对云主机 `node -v` 并锁版本 | Web | PARTIAL |
| G-11 | APNs / Push | 无真机端到端验证 | iOS 推送可靠性未知 | P1 | 真机 + APNs 沙箱验证 | iOS/Server | NOT_VERIFIED |
| G-12 | Web Push | 无实现 | 能力缺失 | P3 | 立项评估 | Web | PLANNED |
| G-13 | staging 环境 | 不存在预发布环境 | 无灰度带 | P2 | 按 `DEPLOYMENT_OVERVIEW` 增设 | 基础设施 | PLANNED |
| G-14 | WS 事件名 | 好友/群申请、Sticker/Reaction、已读回执无稳定字符串事件名 | 客户端只能靠增量接口，文档无法列出 | P2 | SDK Core + Server 双签新增稳定事件名后补目录 | SDK/Server | NOT_VERIFIED（已在 EVENT_CATALOG §6 显式说明） |
| G-15 | `u_aim_team` 双身份 | 系统账号与 `oa_aim_team` 主体耦合 | 权限与运营边界模糊 | P3 | 拆分为两个主体（P3 建议） | Server | PLANNED |
| G-16 | 历史本地字段 | `file_path`、`thumbnail_path`、`im_sticker_object_migration` 仍在 | 迁移残留、认知负担 | P3 | 单独立项清理（涉及迁移，不在文档轮次） | Server | PLANNED |
| G-17 | 内置官方账号头像 | `avatar_url` 为空串 | 列表展示占位 | P3 | 产品确认后上传至头像分组 | 产品/Server | PLANNED |
| G-18 | RustFS 持久卷 | Compose 中 rustfs 的 volumes 被注释 | 容器重建丢对象 | P0 | 生产必须挂持久卷并验证 | 基础设施 | PARTIAL（文档已标注风险，未改配置） |
| G-19 | OpenAPI 覆盖 | 仅 14 条路径（257 中的 5%） | 工具链/生成客户端受限 | P2 | 按模块逐步补齐，优先客户端高频接口 | Server | PARTIAL |
| G-20 | `docs/openim-sdk-core-audit/` | 上游 OpenIM 审计仍可被误当现行文档 | 误导新人 | P2 | 已标 DEPRECATED；建议后续移入 `archive/` | 文档 | IMPLEMENTED（标记） |
| G-21 | 版本口径 | server `v0.1.0` 与客户端 `v27.1.0-beta` 并存 | 沟通歧义 | P3 | 文档已说明"不同对象"；建议发布说明统一引用 | 发布 | IMPLEMENTED（说明） |
| G-22 | Mention / 位置 | 功能 PARTIAL | 文档只能写部分 | P2 | 功能完成后更新 `PRODUCT_OVERVIEW` 与 `BUSINESS_FLOWS` | 产品/各端 | PARTIAL |

## 统计

| 严重度 | 数量 |
| --- | --- |
| P0 | 3（G-01、G-03、G-18） |
| P1 | 8 |
| P2 | 6 |
| P3 | 5 |

## 第二轮补记（2026-12-28，表结构专项）

| 编号 | 文档/对象 | 问题 | 严重度 | 解决方案 | 状态 |
| --- | --- | --- | --- | --- | --- |
| G-23 | 服务端数据字典 | 原 `DATA_DICTIONARY.md` 仅 5 张表逐字段，其余 55 张只有表名速查 | P1 | 新增 `database/SERVER_TABLE_DICTIONARY.md`，按迁移文件静态生成 64 张表逐字段定义 + 索引 + 表级约束 | 已关闭（IMPLEMENTED） |
| G-24 | 客户端本地表结构 | SDK Core 的 SQLite / IndexedDB 表结构完全未成文，只在 `SDK_ARCHITECTURE.md` 写了"表名对齐"结论 | P1 | 新增 `database/CLIENT_SQLITE_SCHEMA.md`，覆盖 21 张 GORM 模型表、每会话消息表、阅后即焚 2 表、KV 表与 21 条历史重命名映射 | 已关闭（IMPLEMENTED） |
| G-25 | 表数字口径 | 静态解析 64 张 vs 空库测试历史 `tables=60`，差异未核实 | P1 | 并入 G-02：恢复 Docker 后跑 `TestMigrateEmptyDatabase` 并回填两处数字 | 未关闭（BLOCKED，同 G-02） |
| G-26 | 客户端实库校验 | 未在真机上执行 `PRAGMA table_info` 核对 GORM 实际列类型/索引；IndexedDB 对象存储结构未逐项核对 | P2 | 有可用客户端环境时导出本地库结构快照比对 | 未关闭（NOT_VERIFIED） |

G-23/G-24 为第二轮新增并关闭；G-25/G-26 为第二轮新识别的剩余风险，未改变 `AIM_DOCUMENTATION_PARTIAL` 结论。

## 说明

- 所有 BLOCKED 项均因外部条件（Docker 引擎、macOS、生产访问限制、CI 需人工触发），**不是文档写作遗漏**。
- 本轮严格遵守：不连生产库、不重启 Docker / `prod-aim-*`、不改业务代码与迁移、不 commit/push。
- 严重度为建议值，最终由各模块负责人确认。