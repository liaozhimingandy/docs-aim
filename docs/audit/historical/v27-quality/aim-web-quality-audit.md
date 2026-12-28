---
title: "AIM Web 前端质量审计报告（v27.1.0-beta）"
description: "仓库（真实位置）：**Linux 云主机** /home/user/aim-web（本机 D:\\temp\\im\\aim-web 目录为空且 git 引用损坏，无法使用） - 分支 / HEAD：fix/audit-web-seq-and-session / 09dc1e4（提交信"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_WEB_QUALITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 仓库（真实位置）：**Linux 云主机** `/home/user/aim-web`（本机 `D:\temp\im\aim-web` 目录为空且 git 引用损坏，无法使用）
- 分支 / HEAD：`fix/audit-web-seq-and-session` / `09dc1e4`（提交信息：`fix(web): Gateway 握手改用 WebSocket 子协议携带 token`）
- 未跟踪文件（用户既有，已保护）：`tmp-web-e2e.mjs`
- 技术栈：React 19 + TypeScript 7 + Vite 8（rolldown）+ MUI 9 + zustand + react-query + axios + LiveKit client + protobufjs；IM 业务走 **aim-core-sdk 编译的 wasm 内核**
- 运行环境：Node v22.24.0，`node_modules` 已安装
- 审计日期：2026-12-27

## 1. 基线

| 项目 | 结果 |
| --- | --- |
| TS/TSX 文件 | 59（`src/` 13749 行） |
| 脚本 | `build`=`tsc -b && vite build`、`lint`=`oxlint`、`test`=`vitest run` |
| `strict` 相关 | `tsconfig.app.json` 开启 `noUnusedLocals`/`noUnusedParameters` |
| `any` 使用 | **0** 处（`: any` / `as any` 全仓库 0 命中） |
| `console.log` | 0 处 |
| `TODO`/`FIXME` | 0 处 |
| Mock/假数据 | 0 处（`mockData|MOCK_|fakeData` 无命中） |

## 2. 执行结果

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 静态检查 | `npm run lint`（oxlint，131 文件 / 116 规则） | PASS：**0 errors / 71 warnings**（修复前 72） |
| 单元测试 | `npm test`（vitest） | PASS：**11 files / 51 tests** 全通过（660.92s） |
| 生产构建 | `npm run build`（`tsc -b` + `vite build`） | PASS：built in 32.46s，`pages fallback written: dist/404.html` |
| 类型检查 | 构建内 `tsc -b` | PASS（无类型错误） |
| 版本 | `package.json` / `src/config.ts` | 已统一为 `27.1.0-beta` |

构建主要产物体积：`index-*.js` 847.89 kB（gzip 263.10）、`CallProvider-*.js` 648.56 kB（gzip 177.37）、`ConversationsPage-*.js` 438.01 kB（gzip 138.58）。

## 3. 已确认并已修复的问题

### P1-03 版本号与产品版本脱节（已修复本端）

- 位置：`package.json`（`version: 0.1.0`）、`src/config.ts`（`APP_VERSION = '0.1.0'`）、`src/features/devtools/DevToolsPage.tsx`（硬编码字符串 `aim-web 0.1.0`）
- 影响：扫码登录会把这些信息作为 `app_version` 上报；设置页/诊断页向用户展示错误版本，封版无法核对。
- 修复：`package.json` → `27.1.0-beta`；`config.ts` → `27.1.0-beta`；DevTools 改为引用 `APP_VERSION`（消除第二处硬编码，新增 import）。

### P3-01 `no-unused-expressions`（已修复）

- 位置：`src/features/chat/ChatPanel.tsx:833`
- 原码：`try { recorderRef.current?.state !== 'inactive' && recorderRef.current?.stop(); } catch { /* ignore */ }`
- 修复：`try { if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop(); } catch { /* ignore */ }`
- 验证：lint 告警 72 → 71，构建与测试仍通过。

## 4. 未修复但已确认的问题

### P2-04 第二套 TS IM 客户端实现仅作为类型契约（未删除，登记重构）

- 位置：`src/services/aim-client/AIMClient.ts`（788 行）+ `src/services/aim/client.ts`
- 现状：`client.ts` 明确 `export const aimClient = new WasmAIMClient() as unknown as AIMClient`，运行时**永远**是 wasm 内核；`AIMClient` 类的实现（axios 请求、gateway 连帧、protobuf 编解码）在生产路径**完全不被执行**，且其中大量方法是 stub（`return []`、`throw new AIMError('当前运行内核不支持黑名单操作')`、空函数体 `/* runtime wasm */`）。
- 影响：存在一份与 wasm 内核并行的"看起来能用"的实现，后续维护者极易改错文件；同时它让类型契约与实现耦合在一个类里。
- 建议（下轮执行，本轮不做）：把 `AIMClient` 类改写为 `interface AIMClientApi`（成员签名不变），删除实现体与相关 import，`client.ts` 改 `as unknown as AIMClientApi`；页面只依赖接口。这样可删除约 600–700 行死代码，且 `tsc -b` 能保护改造。
- 未改原因：接口化需逐条搬运 80+ 成员签名，属结构性重构；本轮重点是封版质量，且该文件当前不参与运行时，改动收益/风险比不适合在无完整回归的情况下做。

### P2-05 生产包体积与分包（未改，登记）

- 现象：`index` 847 kB、`CallProvider` 649 kB，超过 Vite 500 kB 告警线；同时构建提示
  `[INEFFECTIVE_DYNAMIC_IMPORT] livekit-client is dynamically imported by useRtcCall.ts but also statically imported by useRtcCall.ts`。
- 影响：首屏与通话模块加载偏重；动态导入未生效（等于白写）。
- 建议：修正 `useRtcCall.ts` 的动态导入（去掉同文件静态 import，用 `import type` 保留类型），把 LiveKit 真正拆成按需 chunk；对 MUI 图标与 emotion 做更细的 manualChunks。
- 未改原因：分包策略会影响首屏行为与缓存命中，需配合真实网络回归，本轮不改。

### P3-02 71 条 lint warning（未逐条修改，登记）

- 主要类别：`react-hooks/exhaustive-deps`（如 `ChatPanel.tsx:315` 的依赖数组缺口）、MUI 用法提示、可读性建议。
- 处理原则：`exhaustive-deps` 的补依赖会改变副作用触发时机，**不能机械修改**；需按用例逐条评估。本轮未改，登记为下一轮专项。
- 已核对：`tests/unit/messageOrder.test.ts:12` 的 `9007199254740993` 字面量告警是**测试故意验证的精度边界**（`normalizeSeq` 负责把超 2^53 的 seq 归一化为字符串），非缺陷；亦证明 Web 侧 seq 已按字符串处理，符合"BIGINT 序列号按字符串传输"的跨端约定。

## 5. 安全抽查

| 项 | 结果 |
| --- | --- |
| Token 存储 | 走 `utils/authSession`（localStorage 封装），未在日志打印 |
| WebSocket 握手 | 使用子协议携带 token（HEAD 提交即为此修复），不把 token 放 URL |
| TLS | 遵守浏览器信任模型，无 pinning / 无跳过校验代码 |
| 生产构建环境判定 | `IS_PRODUCTION = env.MODE === 'production'`，不依赖 `.env` 默认值；开发工具页仅非生产可见 |

## 6. 未执行项（诚实标注）

| 项目 | 状态 | 原因 |
| --- | --- | --- |
| Playwright E2E | 未执行 | 需可用的本地全栈与浏览器环境，本轮窗口不足 |
| 跨端联调（Web ↔ Android/iOS） | 未执行 | 无真机/测试账号授权 |
| `npm audit` 依赖漏洞扫描 | 未执行 | 需联网审计数据库；见依赖治理报告 |
| 长列表渲染性能基线 | 未执行 | 无真实大数据集 |

## 7. 结论

Web 端在类型检查、lint（0 错误）、单测（51/51）、生产构建四项全部通过，版本号已统一，并与 SDK 保持 wasm 单内核架构。遗留问题是**死代码契约（AIMClient 实现体）**、**分包体积**与**E2E 未执行**。状态：**PARTIAL（构建与测试 COMPLETE，E2E 未执行）**。