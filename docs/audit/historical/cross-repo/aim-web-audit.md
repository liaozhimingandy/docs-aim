---
title: "AIM_WEB_AUDIT"
description: "仓库（云主机）：/home/user/aim-web 基线：main@c98e5d1 本轮**未修改代码**"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_WEB_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库（云主机）：`/home/user/aim-web`　基线：`main@c98e5d1`　本轮**未修改代码**

## 1. 发现

### WEB-01（P1，未修复）seq 用 JavaScript Number 承载

* 位置：`src/services/aim-client/AIMClient.ts:650`
  ```ts
  seq: Number(raw.seq ?? 0) || undefined,
  ```
* 问题：`seq` 在 PG 是 `bigint`，服务端语义是 int64。JS `Number` 只在 ±2^53 内精确。
* 当前影响：**低**（会话内 seq 递增，远达不到 2^53），但一旦排序/游标/去重混用会发生静默精度损失，
  典型症状是「相邻两条消息被认为同一个 seq，去重后丢一条」。
* 未修原因：`MessageData.seq` 类型贯通 SDK 绑定（aim.wasm）与所有调用方，
  改成字符串需要同步改类型 + 排序比较 + 分页游标，属于跨模块契约变更。
  按「先加测试再改实现」的规则，本轮不贸然改动。
* 修复方案：`seq` 全链路改 `string`，排序用 `BigInt(a.seq) < BigInt(b.seq)` 或按长度+字典序比较。

### WEB-02（P2，未修复）IM Token 出现在 URL query

* 位置：`src/services/aim-client/AIMClient.ts:127`
  ```ts
  const url = `${gateway}?sendID=...&token=${encodeURIComponent(this.token)}&...`;
  ```
* 影响：token 会进入 Nginx access log、浏览器历史、以及任何记录完整 URL 的代理/监控系统
* 建议：改用 `Sec-WebSocket-Protocol` 携带，或连接后首帧鉴权（服务端需同时支持）

### WEB-03（P2，未修复）Token 与用户信息明文存 localStorage

* 位置：`AIMClient.ts:171/183/222/356`（`localStorage.setItem('aim.session', {token, user})`）
* 影响：任何 XSS 都能直接读走长期 IM token；无 CSP 缓解的前提下风险放大
* 现状：**未发现 `dangerouslySetInnerHTML` / `innerHTML`**（`grep` 为空），XSS 注入面较窄，所以定为 P2 而非 P1
* 建议：会话 token 放内存 + 仅存 refresh 令牌；补 CSP

## 2. 已检查（未发现问题）

* XSS 注入面：`grep -rn "innerHTML|dangerouslySetInnerHTML"` → 无命中。
* `Number(...)` 的其它调用（`contentType`/`state`/`callType`/`width`/`height`/`latitude`）都在小整数域，安全。

## 3. 未验证

* 没有跑 `tsc --noEmit` / `vitest` / `vite build`（本轮未改代码，未触发构建）。
* 没有审计 IndexedDB schema、重连退避、消息去重实现。
* 云主机是 Linux，本轮只做 grep 级抽查，**不构成 Web 深度审计**。
