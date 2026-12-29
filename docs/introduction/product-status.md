---
title: "产品状态与版本现状"
description: "AIM 当前五端状态、能力证据分级、已知冲突与未验证事项总览"
status: PARTIAL
source:
  repository: aim-docs
  path: "五仓库只读采集 2026-12-29"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# 产品状态与版本现状

> 采集日期：2026-12-29。状态含义：`IMPLEMENTED` 需代码与相应验证证据充分；`PARTIAL` 为部分实现/部分验证；`NOT_VERIFIED` 为无法确认；`NOT_IMPLEMENTED` 为确认未做。**静态代码入口不等同于功能完成。**

## 1. 五端现状

| 端 | 仓库/分支/Commit | Dirty | 当前可确认结论 |
| --- | --- | --- | --- |
| Server | `aim-server` / `main` / `386986a1853bda210ca7b2df870a3a9503b71662` | 7 个未跟踪 `.env.bak-*` | 路由 257 条、迁移 36 个（静态最终 59 表）；本轮未重新编译/测试/部署验证 |
| SDK Core | `aim-core-sdk` / `feat/official-account` / `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` | 0 | golden 165/152；版本文件冲突（`v27.1.0-beta` vs `AIM_VERSION 27.0.0-beta`）；`p7b_compat_test` 断言 161 过期；CI 分支策略与决策冲突（未改 workflow） |
| Android | `chat` / `fix/audit-video-http-client` / `6827e24fee531ea2f6c24123ef88cf77fbe26992` | 0 | versionName `27.1.0-beta` (3)；AAR 存在且哈希已算，但来源 commit 未记录、sidecar 哈希过期；未重新构建/真机 |
| iOS | `chat-ios` / `feat/v27-quality` / `b1d6d68e4a57620615a2d345e18c027a56e7aa05` | **10** | XcodeGen `project.yml`、iOS 16.0、XCFramework 存在；官方账号/位置预览等为未提交修改，不能算已发布；未 Xcode 编译 |
| Web | `aim-web` / `fix/audit-web-seq-and-session` / `28853e3759ba357f24efd03da1acec12d54100ee` | **dirty** | package `27.1.0-beta`、Node `>=20.19.0`；WASM build-info 指向旧 commit 且 dirty；官方账号/位置等含未提交文件；未构建/部署 |

## 2. 能力状态摘要

| 能力 | 状态 | 依据/限制 |
| --- | --- | --- |
| REST 路由与响应封装 | IMPLEMENTED | 257 条路由与 `apiresp` 结构核对；OpenAPI 仅部分覆盖 |
| 错误码字典 | IMPLEMENTED | 按 `servererrs` 逐码生成并由脚本校验 |
| WebSocket/事件 | PARTIAL | 协议代码与事件名核对；Token 事件端到端未抓包 |
| 数据库 | PARTIAL | 迁移静态最终 59 表；隔离空库迁移 NOT_VERIFIED，线上 NOT_VERIFIED |
| RTC | PARTIAL / NOT_VERIFIED | 代码与端口配置核对；私网 `node_ip`、无 TURN、跨网络/ICE 未验证 |
| 官方账号 | PARTIAL | Server/代码/golden 充分；iOS/Web 含未提交修改，Android 未重新构建真机 |
| 阅后即焚 | PARTIAL | Server 表/接口存在；端到端销毁、多端/离线未验证 |
| 位置分享 | PARTIAL | 代码入口存在；iOS/Web 部分为未提交文件；真机导航未验证 |
| 登录认证/消息/会话/好友/群组/文件 | PARTIAL（客户端） | Server/SDK 契约较完整；客户端本轮未重新构建/真机验证 |
| 跨平台功能矩阵 | IMPLEMENTED（文档） | 见 [跨平台功能矩阵](/clients/compatibility-matrix) |

## 3. 已知风险与待确认

1. **SDK CI 分支策略冲突**：workflow 仍 `main/develop` 触发，与“仅 SDK 专用分支触发”决策冲突；未修改 SDK 仓库。
2. **产物不可追溯**：AAR/XCFramework 无来源 commit 记录；WASM build-info 落后；AAR sidecar 哈希过期。
3. **iOS/Web 未提交修改**：不得宣称为已发布能力，需各自维护者在原仓库提交/验证。
4. **RTC 生产网络**：私网 `node_ip`、`use_external_ip:false`、未发现 TURN；真实 IP 隐藏、TURN 回退、跨网络媒体均为 NOT_VERIFIED。
5. **PostgreSQL SSL 差异**：运行容器 `POSTGRES_SSL_MODE=disable`，与安全基线 `require` 不一致；本轮不改生产配置。
6. **文档站点自定义域名**：`https://www.alsoapp.com/docs-aim/` 与 GitHub Pages 的映射在仓库中无证据（无 CNAME/反代配置）→ NOT_VERIFIED。

## 4. 相关文档

[跨平台功能矩阵](/clients/compatibility-matrix) · [版本矩阵](/release/) · [兼容性](/release/compatibility) · [文档清单](./doc-inventory)
