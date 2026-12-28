---
title: "SDK Core 架构"
description: "SQLite 表名**与服务端对齐**（含 im_ 前缀），便于排查与迁移；本地库逐表字段见 ../database/CLIENT_SQLITE_SCHEMA.md。 - 离线可读：会话列表、聊天记录、已安装表情（含目录元数据与素材）、设备与账户注册表。 - 缓存键使用**稳定对"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "sdk/SDK_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（分层与模块取自 `aim-core-sdk` 真实目录与方法）
> 适用范围：SDK 开发、客户端接入、协议演进
> 最后更新时间：2026-12-28

## 1. 分层

```
┌──────────────────────────────────────────┐
│ bindings/unified（gomobile 导出层）        │  ABI 方法名：official.accounts、im.search…
├──────────────────────────────────────────┤
│ client（Go 侧对外 Client，42 个导出方法）   │  Initialize/Login/IM/Events/RTC/Storage
├──────────────────────────────────────────┤
│ aim_sdk（160+ 导出 API + invoke 注册表）    │  业务封装、错误映射、事件桥接
├──────────────────────────────────────────┤
│ manager / pkg/api（REST 客户端）            │  HTTP + JSON，DTO 与 Server 共享
├──────────────────────────────────────────┤
│ transport（WebSocket）                      │  子协议鉴权、心跳、重连、增量
├──────────────────────────────────────────┤
│ pkg/db + storage/sqlite（本地持久化，cgo）   │  会话/消息/表情/设备/账户注册表
└──────────────────────────────────────────┘
```

## 2. 关键边界

| 边界 | 规则 |
| --- | --- |
| SDK ↔ Server | 只用 REST + WS，不直连数据库、不读服务端配置文件 |
| SDK ↔ 客户端 | 客户端只能通过 SDK 的导出方法访问数据；Android/iOS 不得绕过 SDK 直连后端（Web 例外场景另行评审） |
| SDK ↔ 平台 | 平台层只做语言适配（Kotlin/Swift/JS），**不重复实现业务事件逻辑** |
| SDK ↔ RTC | RTC 媒体由平台原生 LiveKit SDK 承担；SDK 负责信令与事件桥接（`rtc.group.*` → `group.call.*`） |

## 3. 线程与并发

| 项 | 约定 |
| --- | --- |
| 回调线程 | 事件回调在 SDK 内部 goroutine 触发；平台层必须切到主线程再更新 UI（iOS `@MainActor`、Android `Dispatchers.Main`） |
| 并发安全 | `Client` 方法可并发调用；本地 SQLite 由 SDK 串行化写入 |
| 初始化 | `Initialize` 幂等；未初始化调用其他方法返回明确错误（`ensureInitialized`） |
| 生命周期 | `Close` 释放连接与定时器；重复 Close 安全 |

## 4. 本地持久化

- SQLite 表名**与服务端对齐**（含 `im_` 前缀），便于排查与迁移；本地库逐表字段见 [../database/CLIENT_SQLITE_SCHEMA.md](../database/client-sqlite)。
- 离线可读：会话列表、聊天记录、已安装表情（含目录元数据与素材）、设备与账户注册表。
- 缓存键使用**稳定对象地址**（不用预签名 URL），保证断网可读。
- 已安装表情包素材预下载且不被淘汰；动图保持原动效。

## 5. 网络与重连

| 项 | 行为 |
| --- | --- |
| 连接建立 | WS 子协议 `aim.v1, aim.token.<JWT>` |
| Token 刷新 | 到期前刷新；刷新失败触发 `emitLoginFailed` |
| 断线重连 | 指数退避；重连后按 seq 补拉 |
| 离线队列 | 未发送消息本地存储，重连后按 `clientMsgID` 幂等重发 |
| 错误映射 | 服务端 `errCode` 直通，不新增语义 |

## 6. 事件模型

- `Events()` 注册监听；`SetConnListener` 监听连接状态；业务事件由 `aim_sdk` 桥接层分发。
- 事件族与客户端契约见 [../api/EVENT_CATALOG.md](../api/events)。
- 多监听器由 SDK 管理；监听器移除后不再回调；退出时统一释放。

## 7. 契约稳定性

| 机制 | 说明 |
| --- | --- |
| `aim_sdk/zz_invoke_registry.go` | **手写**注册表（无 `tools/geninvoke` 生成器），注释明确"手写追加，避免漏注册" |
| golden 快照 | `aim_sdk/testdata/p7b_public_api.golden.txt`（161）、`p7b_invoke_registry.golden.txt`（152） |
| 重建 | `go test ./aim_sdk/... -run TestP7B -args -p7b-update-golden` |
| 断链防护 | 新增导出 API 必须同时更新注册表与 golden，否则 CI 失败 |

> 历史教训：曾把计数写死在测试里导致频繁误报；现在以 golden 文件为唯一真源，**不要把数字再写死到其他文档或脚本**（本仓库文档中的 161/152 仅作当前快照说明）。

## 8. 已知限制

| 项 | 状态 |
| --- | --- |
| `pkg/db`、`storage/sqlite` 需 cgo | 本机 MinGW 为 32 位，无法构建 64 位 cgo → 相关包与 `-race` 测试 BLOCKED |
| iOS 产物必须由 macOS runner 构建 | 本地 Windows 不能产出 XCFramework |
| 双命名约定 | 单值结果 camelCase（`postID`/`broadcastID`），协议结构 snake_case（`official_account_id`），接入时必须区分 |

## 9. 相关文档

[SDK_API_REFERENCE.md](./api-reference) · [SDK_BUILD_ARTIFACTS.md](./build) · [../architecture/adr/ADR-0001-go-sdk-core-artifacts.md](../adr/decisions/ADR-0001-go-sdk-core-artifacts)