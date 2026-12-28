---
title: "文档验证报告"
description: "复现命令："
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "audit/DOCUMENTATION_VALIDATION_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED
> 验证时间：2026-12-28
> 验证环境：Windows 本机（PowerShell 7.6.4、Python 3）+ 云主机 Web 工程（仅静态核对）
> 最后更新时间：2026-12-28

## 1. 验证项总表

| 项 | 方法 | 结果 | 结论 |
| --- | --- | --- | --- |
| Markdown 内部链接 | `scripts/check-docs.ps1` 正则提取 + 文件存在性 | 初检 21 处断链 → 已全部修正 → 复检 0 | PASS |
| 文档状态标记 | 脚本扫描 7 种状态关键字 | 51 篇全部含状态 | PASS |
| 最后更新时间 | 脚本扫描 | 51 篇全部含日期 | PASS |
| 禁用词 | 脚本扫描模糊表述 | 初检 2 处（标准文档自身示例）→ 已改写 → 0 | PASS |
| 索引覆盖 | 脚本比对 `DOCUMENTATION_INDEX.md` | 全部登记 | PASS |
| OpenAPI 语法 | `python -c "yaml.safe_load(...)"` | 解析成功，`openapi 3.0.3`，14 paths，components=securitySchemes+schemas | PASS（语法） |
| OpenAPI 规范合法性 | 未安装 `spectral`/`swagger-cli` | 未执行 | NOT_VERIFIED |
| API 路由对照 | `router.go` 正则提取 257 处注册，与文档分组/路径逐一比对 | 20/20 分组覆盖；路径名覆盖 ≈95%（`/group` 的重载变体以"见 router.go"标注） | PARTIAL |
| OpenAPI 与路由覆盖比 | 14 / 257 | 5.4% | PARTIAL（已在文件头声明） |
| 数据库 Schema 对照 | 迁移文件 `CREATE TABLE` 66 条 vs 文档表清单 | 66/66 已归类；逐字段字典 5 张表 | PARTIAL |
| 迁移版本 | 文件清单 | `0001`–`0036` 连续无缺号 | PASS |
| 迁移复跑 | `TestMigrateEmptyDatabase` | 未执行（Docker 引擎不可用） | BLOCKED |
| 生产库结构对照 | — | 未执行（禁止连生产库） | BLOCKED |
| SDK 方法对照 | `client/*.go` 提取 42 方法；`official.go` 16 API；golden 161/152 | 全部登记 | PASS |
| Compose 对照 | `docker-compose.yml` 4 服务逐行核对 | 服务名/镜像/端口/卷/healthcheck/restart 一致 | PASS |
| Nginx 对照 | 仓库内无 Nginx 配置 | 无对象可对 | BLOCKED（G-03） |
| 环境变量对照 | `config/*.yml` 注释中的 env 名 vs 文档 | `AIMENV_POSTGRES_*`、`AIMENV_OBJECT_STORAGE_SECRETACCESSKEY`、`RTC_LIVEKIT*`、`AIM_OA_RL_*` 一致 | PASS |
| 事件名对照 | 常量扫描（`rtc.group.*` 10 个、`group.call.*`、`group.media.*`、`account.*` 16 个、`official.*` 2 个） | 逐条登记 | PASS |
| 错误码对照 | `servererrs/*` 提取 | 0/1xxx/5xx/8xxxx/9xxxx/11xx–19xx 全表 | PASS |
| Mermaid 语法 | 人工审查（12+ 图） | 未用工具校验 | NOT_VERIFIED |
| 示例可执行性 | 人工核对语法（curl / PowerShell / bash） | 示例含假数据；未对生产实际执行（避免产生真实副作用） | PARTIAL |

## 2. 脚本输出（最终）

```
扫描 Markdown 文件：51
结果：PASS（无问题）
```

复现命令：

```powershell
pwsh -File D:\temp\im\docs\scripts\check-docs.ps1
```

## 3. API 路由对照细节

| 分组 | 注册数（实际） | 文档覆盖 |
| --- | --- | --- |
| `/user` | 22 | 全部列出 |
| `/friend` | 25 | 全部列出 |
| `/group` | 43 | 主要路径全部列出，重载变体标注"见 router.go" |
| `/auth`（含 authed 子组：qr/devices/logout/settings） | 17 | 全部列出 |
| `/qr` | 7 | 全部列出 |
| `/sticker` | 15 | 全部列出 |
| `/official` | 43 | 按 6 个子域分组，路径覆盖 40/43（`post/publish|withdraw` 等以 ABI 名给出） |
| `/msg` | 18 | 全部列出 |
| `/msg/reaction` | 3 | 全部列出 |
| `/msg/ephemeral` | 7 | 全部列出 |
| `/conversation` | 11 | 全部列出 |
| `/privacy` | 4 | 全部列出 |
| `/rtc` | 21 | 全部列出 |
| `/object` | 9 + 1 catch-all | 全部列出 |
| `/third` | 3 | 全部列出 |
| `/logs` | 3 | 全部列出 |
| `/admin/users` | 6 | 全部列出 |
| `/statistics` | 4 | 全部列出 |
| `/jssdk` | 2 | 全部列出 |

**未覆盖字段级 DTO 的接口**：本报告不声称全部字段已核对；`API_OVERVIEW` 已声明以 `third_party/aim-protocol` 为唯一权威。

## 4. 数据库文档对照细节

- 表清单：66 条 `CREATE TABLE`（含重复声明）→ 归入 9 个业务域；空库唯一表 60（历史实测）。
- 逐字段：`messages`、`devices`、`im_official_account`、`im_official_account_broadcast_delivery`、`im_message_lifecycle` 共 5 张，字段/类型/默认值/约束逐行抄录。
- 未逐字段表：其余 55 张以"速查表 + 迁移文件权威"方式给出，属已知覆盖不足（缺口 G-19 类似项）。

## 5. 未验证事项（明确列出）

| 项 | 原因 |
| --- | --- |
| 生产库 schema | 禁止连接生产库 |
| 迁移在 0036 后的空库重建 | Docker 引擎不可用；禁止为验证重启 |
| iOS 编译与 XCFramework ABI | 需 macOS + 新产物；CI 需人工触发 |
| Android 编译/单测 | 本机无 JDK 17 |
| APNs / Push 端到端 | 需真机与证书 |
| RTC 媒体连通性 | 需真实 LiveKit 与端口放行 |
| Nginx server 块 | 配置未入库 |
| OpenAPI 规范级校验 | 未安装校验器 |
| Mermaid 渲染 | 未用工具渲染 |
| 依赖漏洞 | 扫描未执行 |

## 6. 结论

- 文档**结构、链接、索引、状态标记**全部通过机器校验。
- 文档**内容准确性**在可静态核对的范围内（路由、迁移、配置、Compose、SDK 导出、事件名、错误码）已逐条对齐代码。
- 涉及**运行态/生产/跨平台编译**的验证全部如实标记 BLOCKED 或 NOT_VERIFIED，未以推测替代证据。
- 因此最终状态为 **AIM_DOCUMENTATION_PARTIAL**，不宣布 COMPLETE。

## 7. 相关文档

[DOCUMENTATION_AUDIT_REPORT.md](./documentation-audit-report) · [DOCUMENTATION_IMPLEMENTATION_REPORT.md](./documentation-implementation-report) · [DOCUMENTATION_GAP_REGISTER.md](./documentation-gap-register)

## 8. 第二轮验证（2026-12-28，表结构专项）

| 项 | 方法 | 结果 | 结论 |
| --- | --- | --- | --- |
| 服务端表覆盖 | `gen-table-dictionary.ps1` 解析 36 个迁移文件 | 66 条 `CREATE TABLE` → 去重 64 张，全部生成字段表 | PASS |
| 表名正确性 | 对 `0013`（复数→单数）、`0014`（9 张核心表加 `im_` 前缀）做重命名链解析 | 文档表名为库内最终名（`im_user`/`im_message`/`im_device`…），重命名前表名在各表小节标注 | PASS |
| 跨行约束解析 | 首次生成出现 `check (` 被截断成伪列（`im_official_account_auto_reply`） | 增加括号配对合并后复验，0 处截断 | PASS（修正后） |
| 索引覆盖 | 解析 `CREATE INDEX`（含唯一/部分索引） | 121 条索引语句，52 张表列出索引清单 | PASS |
| 客户端表覆盖 | `gen-client-schema.ps1` 解析 GORM 模型 | 21 张 `TableName()` 映射表全部生成字段表；`im_admin_group_request` 为嵌入结构体，已按 `LocalGroupRequest` 展开 | PASS |
| 客户端内联 DDL | 对照 `chat_log_model.go`/`ephemeral_model.go`/`sqlite.go` 原文 | 每会话消息表 22 字段、阅后即焚 2 表 12/8 字段、KV 表 3 字段逐行核对 | PASS |
| 文档自检 | `check-docs.ps1` | 54 篇 Markdown / PASS | PASS |
| 客户端实库结构 | `PRAGMA table_info` 核对 | 未执行（无可用设备/模拟器环境） | NOT_VERIFIED |
| IndexedDB 结构 | `wasm/indexdb` 对象存储名与索引 | 未逐项核对（仅确认模型清单同构） | NOT_VERIFIED |
| 表数一致性 | 静态 64 张 vs 空库测试历史 `tables=60` | 未复跑 `TestMigrateEmptyDatabase`（Docker 引擎不可用，禁止为此重启） | BLOCKED |

结论：表结构文档在**静态可核对范围**内完成并机器校验通过；客户端实库与 IndexedDB 结构未验证，整体状态维持 `AIM_DOCUMENTATION_PARTIAL`。