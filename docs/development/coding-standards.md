---
title: "AIM 文档编写标准与治理规则"
description: "正文默认简体中文；API 路径、类名、方法名、字段名、配置项保留英文原名。 - 不造词：使用代码里真实存在的名词（如 \"官方账号\"、\"一次性查看\"、\"投递台账\"），不要引入代码中没有的产品名。 - 术语首次出现给英文对照，例如\"投递台账（broadcast delivery le"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "DOCUMENTATION_STANDARDS.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED
> 适用范围：所有为 AIM 提交文档的人（含 Agent）
> 最后更新时间：2026-12-28

## 1. 语言与命名

- 正文默认简体中文；API 路径、类名、方法名、字段名、配置项保留英文原名。
- 不造词：使用代码里真实存在的名词（如 "官方账号"、"一次性查看"、"投递台账"），不要引入代码中没有的产品名。
- 术语首次出现给英文对照，例如"投递台账（broadcast delivery ledger）"。

## 2. 每份重要文档的必备结构

1. 文档目的 2. 适用范围 3. 当前状态 4. 前置条件 5. 具体内容 6. 操作步骤或示例 7. 注意事项 8. 常见问题 9. 相关文档 10. 最后更新时间

短文档（ADR、单表说明）可省略 6、8。

## 3. 实现状态标记（强制）

| 标记 | 含义 | 允许的证据 |
| --- | --- | --- |
| IMPLEMENTED | 代码已实现且有验证证据 | 测试通过记录、构建成功、真实调用 |
| PARTIAL | 部分实现 | 说明"哪部分有、哪部分没有" |
| PLANNED | 已规划未实现 | 只能出现在规划章节 |
| BLOCKED | 因外部条件无法完成 | 写明阻塞原因（如 Docker 引擎不可用） |
| NOT_VERIFIED | 代码可能存在但无证据 | 写明缺哪项验证 |
| DEPRECATED | 已废弃但仍存在 | 给出替代方案 |
| REMOVED | 已移除 | 给出移除版本 |

红线：**不得把 PLANNED / PARTIAL / BLOCKED 写成 IMPLEMENTED**；不得用"应该""理论"这类模糊表述替代验证结论。

## 4. 示例与凭证

- 所有示例使用显式假数据：`u_00000000-0000-7000-8000-000000000001`、`<ACCESS_TOKEN>`、`https://file.aim.alsoapp.com/aim/demo/1.png`。
- 禁止写入真实密钥、Token、证书私钥、生产库连接串、真实用户 ID。
- Shell 示例区分 Windows PowerShell 与 Linux Bash；PowerShell 不用 `export`、`&&`（PS 5.1）。

## 5. 版本与兼容性

每份涉及接口/协议的文档标注：对应 AIM 版本（当前 `v27.1.0-beta`）、SDK Core 版本、Server 版本、适用客户端版本、变更日期。版本号以仓库 Tag 与 `pkg/version` 为准，不自行编造。

## 6. 文档责任归属

| 文档类型 | 责任模块 |
| --- | --- |
| 系统架构 / ADR | 架构 |
| REST API / OpenAPI | Server |
| WebSocket 协议 / 事件目录 | SDK Core + Server（双签） |
| SDK API / 事件监听 | SDK Core |
| Android / iOS / Web 集成 | 对应客户端 |
| 数据库 Schema / 数据字典 | Server |
| 部署 / 网络 / TLS | 基础设施 / 运维 |
| 安全 | 架构 + Server |
| 第三方集成 | 对应集成模块 |
| 业务功能流程 | 产品 + 对应端 |

## 7. 文档更新触发规则（PR 检查项）

| 变更 | 必须同步 |
| --- | --- |
| 新增 / 修改路由或 DTO | `api/REST_API_*.md` + `api/openapi/aim-openapi.yaml` |
| 新增 WebSocket 事件 | `api/EVENT_CATALOG.md` |
| 新增数据库迁移 | `database/DATABASE_SCHEMA.md`（表清单）+ `database/DATA_DICTIONARY.md`（新表字段） |
| SDK 新增导出方法 / ABI | `sdk/SDK_API_REFERENCE.md`（并核对 161/152 计数） |
| 构建方式或产物变化 | `sdk/SDK_BUILD_ARTIFACTS.md`、`development/DEVELOPMENT_AND_BUILD.md` |
| 新增配置项 / 环境变量 | `deployment/CONFIGURATION_REFERENCE.md` |
| 端口、域名、证书变化 | `deployment/PORTS_DOMAINS_TLS.md` |
| 重大架构变化 | 新增 ADR（`architecture/adr/`） |

## 8. 文档验证（自动化）

`docs/scripts/check-docs.ps1`（只读）检查：内部链接可达性、索引覆盖、状态标记合法性、禁用词（"应已…""理论…"等模糊表述）。

运行：

```powershell
pwsh -File D:\temp\im\docs\scripts\check-docs.ps1
```

CI 门禁建议：仅在 AIM 文档相关分支（如 `docs/*`）与 SDK/Server 专用分支增加该检查，**不改变 main 发布规则**。

## 9. 模板

统一的 API / ADR / 部署 / 故障排查 / SDK 集成 / 第三方集成 / 数据表模板见 [templates/DOCUMENT_TEMPLATES.md](./doc-templates)。

## 10. 禁止事项

- 不为凑数量创建空文档或只有标题的文件。
- 不复制粘贴易失内容（如完整 `docker-compose.yml`），改为引用路径 + 差异说明。
- 不承诺未实现能力；不在文档中出现生产凭证。