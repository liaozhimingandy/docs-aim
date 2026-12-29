---
title: "Web 客户端集成"
description: "aim-web 工程基线、构建脚本、生产域名、WASM build-info 与工作区脏状态"
status: PARTIAL
source:
  repository: aim-web
  path: "package.json、src/config.ts、public/sdk/build-info.json"
  commit: 28853e3759ba357f24efd03da1acec12d54100ee
lastVerified: 2026-12-29
---

# Web 客户端集成

> 采集日期：2026-12-29。Linux 环境只读采集仓库 `/home/user/aim-web`：分支 `fix/audit-web-seq-and-session`，Commit `28853e3759ba357f24efd03da1acec12d54100ee`，无 Tag，**工作区 dirty**（修改 router/AppShell/MessageBubble/messageContent/messagePreview；未跟踪 `src/features/official/`、`src/components/message/LocationMap.tsx`、`src/utils/officialApi.ts`、测试与临时脚本等）。未提交修改不代表已发布。

## 1. 工程基线

| 项 | 值 |
| --- | --- |
| package | `aim-web-demo`，version `27.1.0-beta` |
| Node engines | `>=20.19.0` |
| 构建 | `tsc -b && vite build`；`postbuild` 执行 `node scripts/pages-fallback.mjs` |
| 其他脚本 | `dev`、`broker`、`lint`（oxlint）、`test`（vitest）、`preview` |
| 版本常量 | `APP_VERSION='27.1.0-beta'`、`PLATFORM_ID=5` |
| 登录 | `ALLOW_QR_LOGIN=true`；Logto + 扫码登录；生产禁用本地端点 |

## 2. 生产端点

| 用途 | 地址 |
| --- | --- |
| API | `https://api.aim.alsoapp.com` |
| Gateway | `wss://ws.aim.alsoapp.com` |
| 文件 | `https://file.aim.alsoapp.com`（由 SDK 对象地址获取） |
| RTC 信令 | `wss://rtc.aim.alsoapp.com` |

## 3. WASM SDK 与构建信息

| 项 | 值 |
| --- | --- |
| 目录 | `public/sdk/`（`aim.wasm`、`build-info.json`、`SHA256SUMS`） |
| build-info | project `aim-core-sdk`；version `v27.1.0-beta-id1.1`；commit `a0f2242`；branch `feat/ephemeral-lifecycle`；build_time `2026-12-27T03:55:00Z`；platform `js/wasm` |
| `git_dirty` | **true** |
| 与当前 SDK Core 对比 | 当前 `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`（`feat/official-account`），build-info 明显落后 → **STALE** |
| SHA-256 | `public/sdk/SHA256SUMS` 存在；本轮未重新核对所有文件哈希 |

结论：当前 Web 产物不能声称来自最新 SDK Core，也不能当作正式发布产物。

## 4. 能力状态

| 能力 | 证据 | 状态 |
| --- | --- | --- |
| 登录/扫码/会话/消息/设置 | 代码与历史功能存在；工作区有修改 | PARTIAL（未构建/部署） |
| RTC 语音/视频 | 保留核心通话功能；代码存在 | PARTIAL（网络/真机未验证） |
| 官方账号 | `src/features/official/`、`officialApi.ts` 为**未跟踪** | NOT_VERIFIED（未提交） |
| 位置地图 | `LocationMap.tsx` 未跟踪 | NOT_VERIFIED（未提交） |
| 表情 | Web 仅同步已安装状态，不开放市场/管理（项目既定范围） | IMPLEMENTED（范围约束），本轮未构建 |
| 多端同步/离线 | 依赖 SDK 本地存储/事件；代码有修改未提交 | PARTIAL |

## 5. 构建

```bash
cd /home/user/aim-web
npm ci
npm run build   # tsc -b && vite build，postbuild 生成 GitHub Pages fallback
npm run test
```

部署与站点映射：若发布到 GitHub Pages，`postbuild` 生成回退页；`base_url=/chat/` 为应用路径约定；文档站点 `base` 与本项目不同，不要混用。

## 6. 相关文档

[SDK 构建](/sdk/build) · [跨平台功能矩阵](/clients/compatibility-matrix) · [版本矩阵](/release/)
