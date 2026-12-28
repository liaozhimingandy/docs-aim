---
title: "Git 工作流"
description: "AIM 各仓库的分支约定、提交前自检、推送触发 CI 的顺序与版本优先级"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/development/git-workflow.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# Git 工作流

## 1. 分支

| 分支 | 用途 |
| --- | --- |
| `main` | 稳定线；推送会触发构建 |
| `develop` | 集成分支（存在时优先走这里） |
| `feat/*` | 功能 |
| `fix/*` | 缺陷修复 |
| `v*` | 版本分支 / 标签线 |

**触发优先级**：`v*` > `main` > `develop`。

## 2. 提交前自检（硬要求）

1. 本地能编译 / 能构建通过；
2. 单测或相关校验通过；
3. 改动涉及的文档同步更新（协议、表结构、配置项、接口清单）；
4. 不把未验证的功能写成“已完成”。

自检没过不推远端——CI 只用来验证，不用来当编译器。

## 3. 推送与构建

```powershell
git status
git add -A
git commit -m "fix(chat): 位置消息瓦片卡片宽度对齐气泡"
git push origin <branch>
```

推送后 GitHub Actions 自动构建；构建产物（AAR / XCFramework / wasm）需下载并换入客户端才能算集成完成。

## 4. 改动范围纪律

- 只改与当前任务相关的文件，不顺手重构无关代码。
- 不擅自修改其他仓库的发布流程；需要时先记录改动与权限要求再确认。
- 涉及多仓库时，逐个仓库自检 → 推送 → 等产物 → 集成 → 再验证。

## 5. 提交信息

`type(scope): 说明`，type 用 `feat` / `fix` / `docs` / `refactor` / `test` / `chore`；scope 用仓库或模块名（`chat`、`chat-ios`、`server`、`sdk`、`web`、`docs`）。

## 6. 文档仓库自身

本站点的提交同样遵守：`npm run build` 本地通过再推，PR 只构建不部署。