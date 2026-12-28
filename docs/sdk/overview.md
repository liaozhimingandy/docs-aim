---
title: "SDK Core 概览"
description: "AIM SDK Core 是什么、导出什么、支持哪些平台、三端如何消费产物，以及本章阅读顺序"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "README.md、docs/ARCHITECTURE.md、docs/PLATFORM_SUPPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# SDK Core 概览

`aim-sdk-core` 是 AIM 的**唯一业务客户端内核**：Go 实现，通过 gomobile / wasm 导出给 Android、iOS、Web。三端只做 UI 与平台能力，业务逻辑、协议、本地库都在核心里。

## 1. 能力范围

| 能力 | 说明 |
| --- | --- |
| 生命周期 | `Initialize` / `Login` / `Logout` / `Close`，幂等 |
| 消息 | 发送（REST `POST /msg/send_msg`）、拉取、撤回、已读、本地检索 `im.search` |
| 会话 | 列表、未读聚合、置顶、免打扰、草稿 |
| 好友 / 群 | 申请、列表、成员、角色、群公告 |
| 文件 / 表情 | 上传下载、表情包目录与状态同步、离线素材缓存 |
| Reaction / @ | 消息表情回应、结构化 Mention |
| RTC | 信令与事件桥接（媒体由平台原生 LiveKit SDK 承担） |
| 官方账号 | 主体、关注、内容、广播事件 |
| 阅后即焚 | 生命周期事件、读取回执、本地销毁 |
| 本地存储 | SQLite，表名与服务端 `im_*` 对齐 |

## 2. 分层（详见 [SDK 架构](./architecture)）

```
bindings/unified（gomobile 导出层）
client（Go 侧对外 Client）
aim_sdk（导出 API + invoke 注册表）
manager / pkg/api（REST）
transport（WebSocket）
pkg/db + storage/sqlite（本地持久化）
```

## 3. 平台产物

| 平台 | 产物 | 怎么消费 |
| --- | --- | --- |
| Android | **AAR**（GitHub Actions 构建） | `core/aim-sdk` 依赖 AAR，**禁止本地打包** |
| iOS | **XCFramework** | `ChatIOS/SDK/` 引入 |
| Web | **wasm** 内核 + JS 胶水 | `src/services/aim-wasm/` |

产物版本必须三端一致；SDK 改动后先出 CI 产物再集成，见 [构建与产物](./build)。

## 4. 本章阅读顺序

1. [SDK 架构](./architecture) —— 分层、边界、并发与重连
2. [初始化与登录](./initialization)
3. [事件监听](./event-listeners)
4. [消息与会话](./message) / [好友与群组](./friends-groups)
5. [文件与表情](./files-stickers) / [RTC 与官方账号](./rtc-official-account)
6. [本地存储](./local-storage) / [错误处理与并发](./error-handling)
7. [API 参考](./api-reference)（导出方法清单）/ [构建与产物](./build)

## 5. 原始文档

`docs/sdk/reference/` 是 SDK Core 仓库 `README.md` 与 `docs/**` 的原样同步结果，包括 `BINDINGS.md`、`BUILD.md`、`PLATFORM_SUPPORT.md`、`SDK_EVENT_LISTENER_REFERENCE.md`、`architecture/AIM_CLIENT_IM_RTC_ARCHITECTURE.md`、`architecture/AIM_LOCAL_STORAGE_ARCHITECTURE.md`、`platform/AIM_SDK_API_REFERENCE.md`、`rtc/AIM_GROUP_CALL.md`、`reports/**` 等。