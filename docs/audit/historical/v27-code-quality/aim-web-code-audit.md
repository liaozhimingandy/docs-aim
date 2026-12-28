---
title: "AIM Web 代码质量审计"
description: "仓库：云主机 /home/user/aim-web ｜ 分支 fix/audit-web-seq-and-session @ b50ffc4 技术栈：TypeScript、React、Vite（rolldown）、TanStack Query、oxlint、vitest"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_WEB_CODE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：云主机 `/home/user/aim-web` ｜ 分支 `fix/audit-web-seq-and-session` @ `b50ffc4`
技术栈：TypeScript、React、Vite（rolldown）、TanStack Query、oxlint、vitest

> 注意：本机 `D:\temp\im\aim-web` 是空壳目录（无 `package.json`），真实工程在云主机，本轮已在云主机执行检查。

---

## 1. 检查结果（全部实测）

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | ✅ exit 0 |
| 静态检查 | `npx oxlint` | ✅ **0 error / 75 warning**（141 文件、116 规则、3.3s） |
| 单元测试 | `npx vitest run` | ✅ **14 文件 / 63 用例全通过** |
| 生产构建 | `npm run build`（`tsc -b && vite build`） | ✅ 成功，产出 `dist/` 与 `dist/404.html` |
| 依赖审计 | 未执行 `npm audit` | ⚠️ 未做（见 §4） |

构建耗时参考：vite 构建 36s，其中 JS 插件回调 1.9s（`vite:prepare-out-dir` 1.4s）。

---

## 2. 75 条 warning 的分类（质量债清单）

| 类别 | 典型内容 | 风险 |
| --- | --- | --- |
| `react-hooks/exhaustive-deps` | 例如聊天页录音/草稿清理 `useEffect` 依赖数组缺少 `notification` 等回调依赖 | **中**：可能形成陈旧闭包（stale closure），表现为「切换会话后仍按旧会话清理」「录音状态不清」 |
| 未使用变量/导入 | 拆包后的残留 | 低 |
| 显式 any / 非空断言 | API 层类型收口不彻底 | 低-中 |

**为什么没有批量修改**：`exhaustive-deps` 的修复必须逐个确认「补依赖是否会引起重复请求/重复订阅」，批量自动补会把 1 个 warning 换成 1 个运行时 bug。这类改动需要配合手动回归，不能在质量治理轮里盲改。

---

## 3. 结构与一致性

- API 层：`src/utils/officialApi.ts` 等服务层统一走 REST，DTO 与 SDK Core 协议结构同名（`official_account_id`、`post_id` 等），错误码沿用服务端 `errCode`，**没有自造第二套语义**。
- 测试：`tests/unit/officialAccount.test.ts`（4 例）、`messageRecall.test.ts`（2 例）等覆盖了官方账号与撤回；整体 63 例覆盖到 store / api / 工具层。
- WASM：当前 Web 走 REST，未引入 WASM 内核。这是**已评审过的既定选择**（重建 WASM 收益低于维护成本），本轮复核 REST 与 SDK 契约一致，未推动改造。
- 单测耗时异常：`vitest` 整体 853s，其中 jsdom 环境创建 434s（14 次）。这是**可优化项**：改 `pool: 'vmThreads'` 或 `isolate: false` 可显著降低 CI 时间。

---

## 4. 依赖与安全

| 项 | 状态 |
| --- | --- |
| 锁文件 | 存在（npm lock），构建可复现 |
| `npm audit` | **未执行** —— 需要外网访问 npm registry，本轮未验证漏洞面，不标通过 |
| Token 存储 | 沿用既有方案（未在本轮改动），未做专项渗透 |

---

## 5. 结论

Web 是**本轮四端里验证最完整的一端**：类型检查、lint、单测、生产构建全部实测通过；质量债集中在 75 条 lint warning（以 hooks 依赖为主）与 vitest 的 jsdom 启动开销，均已定位到具体文件和原因，未做盲改。