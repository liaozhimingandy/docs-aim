---
title: "SDK API 参考"
description: "**生命周期/配置**：Initialize、Start、Close、Config、State、OperationID、Logger、SetConnListener **认证**：Auth、Login、LoginStatus、Logout、RefreshToken、SetToke"
status: PARTIAL
source:
  repository: aim-docs-legacy
  path: "sdk/SDK_API_REFERENCE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（方法名逐条取自 `client/*.go` 与 `bindings/unified/`、`aim_sdk/official.go`）
> 适用范围：客户端接入、SDK 开发
> 当前版本：与 Server `v27.1.0-beta` 对应的 SDK 快照（161 导出 API / 152 invoke）
> 最后更新时间：2026-12-28

## 1. 契约快照

| 指标 | 值 | 真源 |
| --- | --- | --- |
| 导出 API 总数 | 161 | `aim_sdk/testdata/p7b_public_api.golden.txt` |
| invoke 注册项 | 152 | `aim_sdk/testdata/p7b_invoke_registry.golden.txt` |
| Go 侧 Client 方法 | 42 | `client/*.go` |
| 官方账号导出 API | 16 | `aim_sdk/official.go` |

## 2. Client 方法（42）

**生命周期/配置**：`Initialize`、`Start`、`Close`、`Config`、`State`、`OperationID`、`Logger`、`SetConnListener`
**认证**：`Auth`、`Login`、`LoginStatus`、`Logout`、`RefreshToken`、`SetToken`、`Token`、`UserID`、`DeviceID`、`DeviceInfo`
**能力入口**：`IM`、`RTC`、`Storage`、`Events`、`Transport`
**内部（非导出使用）**：`attachBusinessRouter`、`detachBusinessRouter`、`bridgeGroupEvents`、`bridgeRTCEvents`、`buildGroupManager`、`buildManager`、`emitLoginFailed`、`ensureInitialized`、`groupOf`、`installBusinessBridge`、`installDefaultBridges`、`invoke`、`isInitialized`、`logoutInternal`、`managerOf`、`newRTCSignaling`、`startRTC`、`stopRTC`、`watchIncoming`

> 上表中后半部分为包内函数（小写开头），仅列在此说明其存在，**不属于对外契约**。

## 3. 官方账号 API（16）与 ABI 名

| Go API | ABI 方法名 | 说明 |
| --- | --- | --- |
| ListOfficialAccounts | `official.accounts` | 列表（推荐/热门/最新） |
| GetOfficialAccount | `official.account.get` | 详情 |
| ResolveOfficialIdentity | `official.account.resolve` | 身份解析（**仅 `im_user_id`**） |
| FollowOfficialAccount | `official.follow` | 关注 |
| UnfollowOfficialAccount | `official.unfollow` | 取关（服务端跳过待投递） |
| SetOfficialNotifyPolicy | `official.notify` | 通知策略 |
| ListFollowedOfficialAccounts | `official.following` | 我的关注 |
| OpenOfficialConversation | `official.chat.open` | 打开会话 |
| SendOfficialMessage | `official.message.send` | 发消息 |
| GetOfficialFeed | `official.feed` | 信息流 |
| ListOfficialPosts | `official.posts` | 内容列表 |
| GetOfficialPost | `official.post.get` | 内容详情 |
| CreateOfficialPost | `official.post.create` | 创建内容 |
| — | `official.post.publish` / `official.post.withdraw` | 发布/撤回（ABI 直通） |
| CreateOfficialBroadcast | `official.broadcast.create` | 创建广播 |
| PreviewOfficialBroadcast | `official.broadcast.preview` | 预览目标数 |
| StartOfficialBroadcast | `official.broadcast.start` | 启动广播 |

## 4. 调用形态与双命名约定（高频踩坑）

```go
// 单值结果：camelCase 包装
type CreatePostResult struct{ PostID string `json:"postID"` }
type CreateBroadcastResult struct{ BroadcastID string `json:"broadcastID"` }

// 入参：camelCase
// {"officialAccountID":"oa_aim_team","postID":"p_01J..."}

// 协议结构：snake_case 透出
// {"official_account_id":"oa_aim_team","total_targets":1280,"conversation_id":"si_..."}
```

规则：**包装层用 camelCase，协议层用 snake_case**。写客户端解析时以 DTO 结构体 tag 为准，不要按"看起来统一"去推测。

## 5. 典型调用序列

```go
c := aim.NewClient(cfg)
_ = c.Initialize(ctx)                 // 幂等
_ = c.Login(ctx, logtoToken)          // 内部走 /auth/logto/exchange
feed, _ := c.GetOfficialFeed(ctx, aim.OfficialFeedReq{OfficialAccountID: "oa_aim_team"})
_ = c.FollowOfficialAccount(ctx, "oa_aim_security")
_ = c.Close()
```

错误处理：统一返回 error，底层携带服务端 `errCode`（见 [../api/ERROR_CODES.md](../api/errors)）。`1501/1506` 需刷新或重新登录，`1952` 需等待限流窗口。

## 6. 事件监听

| 能力 | 方法 | 说明 |
| --- | --- | --- |
| 注册 | `Events()` + 平台层监听器（Kotlin/Swift/JS） | 多监听器支持 |
| 移除 | 平台层反注册 | 移除后不再回调 |
| 连接状态 | `SetConnListener` | 连接/断开/重连 |
| 业务事件 | 桥接层分发 | 见 [../api/EVENT_CATALOG.md](../api/events) |

线程要求：回调在 SDK goroutine 中执行；UI 更新必须切主线程（iOS `@MainActor`，Android `Dispatchers.Main`）。

## 7. 兼容性

| 项 | 规则 |
| --- | --- |
| 新增 API | 必须同时更新 `zz_invoke_registry.go` 与两份 golden |
| 字段变更 | 只增不减；删字段走子协议大版本 |
| 客户端升级 | AAR/XCFramework 与 Server 同版本线升级，跨版本需查 [../release/VERSIONING_AND_RELEASE.md](../release/index) |
| 已废弃 | `aim_id` 相关能力已废弃，不得新增使用 |

## 8. 未验证项（诚实标注）

| 项 | 状态 |
| --- | --- |
| cgo 相关包（`pkg/db`、`storage/sqlite`）构建与测试 | BLOCKED（MinGW 32 位，无法产 64 位 cgo） |
| `-race` 数据竞争检测 | BLOCKED（同上） |
| iOS 侧 16 个官方账号 ABI 的实际调用 | NOT_VERIFIED（XCFramework 仍为旧产物） |

## 9. 相关文档

[SDK_ARCHITECTURE.md](./architecture) · [SDK_BUILD_ARTIFACTS.md](./build) · [../clients/android/ANDROID_GUIDE.md](../clients/android/index)