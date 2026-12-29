---
title: "SDK Core 架构"
description: "Go SDK Core 分层、统一协议事件、各端适配边界与安全通知/官方账号能力"
status: IMPLEMENTED
source:
  repository: aim-core-sdk
  path: "aim_sdk/、rtc/、bindings/unified/、api/"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# SDK Core 架构

## 1. 定位

AIM SDK Core 用 **Go** 实现，统一核心业务（认证、消息、会话、好友、群组、文件、RTC 信令、官方账号、阅后即焚、位置等协议）与事件协议；各端只做平台适配（UI、原生媒体、存储权限、推送）。

```mermaid
graph TD
  App[Android / iOS / Web / Go] --> Bindings[bindings: JNI/Swift/WASM/Go]
  Bindings --> Core[SDK Core: api / message / conversation / friend / group / official / lifecycle]
  Core --> Store[本地 SQLite / 内存态]
  Core --> RPC[REST / WebSocket]
  Core --> Unified[bindings/unified 事件协议]
  Unified --> Native[平台原生 RTC / 推送 / 媒体]
```

## 2. 模块边界

| 模块 | 职责 |
| --- | --- |
| `api/` | REST 调用、认证与 Token 刷新 |
| `message/`、`conversation/` | 消息收发、seq 排序去重、会话增量同步、本地持久化 |
| `friend/`、`group/` | 好友、群、成员与申请 |
| `rtc/` | 通话信令状态机、Token 续期事件（本地 `group.token.expiring` → 统一 `rtc.group.token.expiring`）、媒体控制抽象 |
| `bindings/unified/` | 统一事件协议（`aim.v1`）、事件白名单与审计测试 |
| 官方账号 / 生命周期 | 官方账号、广播、阅后即焚（生命周期）能力 |

## 3. 公开 API 契约

| 项 | 当前值（2026-12-29） |
| --- | --- |
| SDK Core Commit | `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1` |
| Public API golden | 165 行 |
| Invoke registry golden | 152 行 |
| 兼容测试断言 | 仍为 161（已知冲突，未修改源码） |
| 事件协议 | `aim.v1`；群通话 `rtc.group.call.*` / `rtc.group.media.*` / `rtc.group.token.expiring` |

## 4. 各端适配边界（不得混淆）

- **SDK Core 提供**：统一数据模型、业务状态机、事件解析、鉴权刷新、离线/同步契约。
- **平台层提供**：LiveKit 原生媒体采集渲染、系统推送、图片/视频编解码与缓存、位置权限与地图 UI、文件系统/Keystore。
- **当前证据边界**：SDK Core 代码与 golden 已静态核对；Android/iOS/Web 的 UI 与适配代码不等于 SDK Core 已自动具备统一 API，且本轮未做跨端构建/真机验证。

## 5. 相关文档

[API 参考](./api-reference) · [构建与发布](./build) · [跨平台功能矩阵](/clients/compatibility-matrix) · [事件目录](/api/events)
