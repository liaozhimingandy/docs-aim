---
title: "11 YourIM 架构适配建议"
description: "**关键约束（源码决定）**：OpenIM 是进程级单例（var UserForSDK *LoginMgr，userRelated.go:64-65），因此 YourIM 的 Client 第一轮只能是\"逻辑实例\"，内部仍指向唯一 OpenIM 实例。**多账号/多环境并行必须改"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/11-yourim-adaptation.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 目标：在"不重写引擎"的前提下，把 OpenIM SDK Core 变成 YourIM Core SDK 的可维护底座。原则是 **边界隔离优先于内部重构**，第一轮只做 Adapter/Facade 与三处硬改造。

## 11.1 总体形态

```mermaid
flowchart TB
    subgraph App["YourIM 业务层（闭源）"]
        UI["UI / 业务逻辑"]
    end
    subgraph YIM["YourIM Core SDK（新代码，薄）"]
        F["Client Facade<br/>实例化、非单例"]
        M["Model Mapper<br/>OpenIM ↔ YourIM DTO"]
        ER["Error Mapper<br/>→ YimError 码表"]
        EV["Event Hub<br/>线程契约 / 订阅管理"]
        AD["Adapter<br/>对 OpenIM 的唯一依赖点"]
    end
    subgraph OIM["OpenIM SDK Core（尽量不改）"]
        O1["open_im_sdk 包级函数 + 全局单例"]
        O2["internal/* 业务与网络"]
        O3["pkg/db + pkg/syncer"]
    end
    UI --> F --> AD --> O1
    AD --> M & ER & EV
    O1 --> O2 --> O3
```

**关键约束（源码决定）**：OpenIM 是进程级单例（`var UserForSDK *LoginMgr`，`userRelated.go:64-65`），因此 YourIM 的 `Client` 第一轮只能是"逻辑实例"，内部仍指向唯一 OpenIM 实例。**多账号/多环境并行必须改造 OpenIM 的单例模型**（列为第二轮）。

## 11.2 建议的公共 API（结合现有接口的实际能力）

现有 OpenIM 接口（150 个包级函数）语义完整但形态不适合业务层直接使用（字符串 JSON、回调穿参）。建议 YourIM 对外 API：

| YourIM API | 语义 | 底层映射（OpenIM 现有能力） | 形态变化 |
|---|---|---|---|
| `NewClient(cfg Config) *Client` | 创建客户端 | 无（新概念） | 从"包级单例"改为"实例" |
| `(*Client) Initialize(ctx, Listener) error` | 初始化 | `InitSDK` + `SetXxxListener`（9 个 setter） | 合并为 1 个调用 |
| `(*Client) Login(ctx, userID, token) error` | 登录 | `Login` | 同步返回 error，去掉 callback 参数 |
| `(*Client) Logout(ctx) error` | 登出 | `Logout` | 同上 |
| `(*Client) Connect(ctx)` / `Disconnect(ctx)` | 网络开关 | `NetworkStatusChanged`（仅能模拟断网） | **新增能力**：需要 OpenIM 暴露主动断开/重连 |
| `(*Client) SendMessage(ctx, msg Message) (Message, error)` | 发消息 | `CreateXxxMessage` + `SendMessage` | 由"回调 + JSON"改为"返回结果 + ctx" |
| `(*Client) GetMessageList(ctx, req) ([]Message, error)` | 历史 | `GetAdvancedHistoryMessageList` | 去掉 JSON 字符串 |
| `(*Client) GetConversationList(ctx) ([]Conversation, error)` | 会话 | `GetAllConversationList` / `GetConversationListSplit` | 同上 |
| `(*Client) GetFriendList(ctx) ([]Friend, error)` | 好友 | `GetFriendList` | 同上 |
| `(*Client) CreateGroup(ctx, req) (GroupInfo, error)` | 建群 | `CreateGroup` | 同上 |
| `(*Client) GetGroupInfo(ctx, groupID) (GroupInfo, error)` | 群资料 | `GetSpecifiedGroupsInfo` | 同上 |
| `(*Client) RegisterListener(l Listener)` | 注册事件 | `SetXxxListener` | 统一为一个 Listener 接口 + 事件类型 |
| `(*Client) Destroy(ctx)` | 销毁 | `Logout` + `UnInitSDK`（**并补上资源释放缺口**） | 新增强制销毁语义 |

### 三点设计说明
1. **`Connect/Disconnect` 目前没有对应能力**：OpenIM 只有 `NetworkStatusChanged(status)` 用来"告知网络变化"（`init_login.go:101-103`），无法主动断开或抑制重连。若 YourIM 需要"手动离线/在线切换"，必须在 Adapter 层增加（或改 OpenIM 长连接的 Run 生命周期）。
2. **`SendMessage` 必须改成异步**：现有 `SendMessage` 在调用线程同步阻塞（`caller.go:360-366`），YourIM 应包装为 `SendMessageAsync` 返回 `Future`/`chan Result`，内部 `go` 调用，避免把 OpenIM 的阻塞模型泄漏到业务层。
3. **回调改成 Listener 接口 + 线程契约**：明确"回调在 SDK 后台线程派发"，并可选提供 `DispatchToMainThread` 开关（iOS/Android 接入时必需）。

## 11.3 模块边界建议

| 模块 | 建议 | 说明 |
|---|---|---|
| **Core Client** | 新建 | YourIM Client 实例、配置、生命周期编排（唯一持有 OpenIM 入口的地方） |
| **Lifecycle** | 新建（薄） | Initialize/Login/Logout/Destroy 状态机；**补上 OpenIM 缺失的"强制销毁"** |
| **Auth** | 新建 | token 获取/刷新（OpenIM 不管理刷新，宿主必须自建） |
| **Message** | **封装复用** | 模型转换 + 发送异步化 + 状态映射；不重写发送链路 |
| **Conversation** | **封装复用** | 直接用 OpenIM 会话接口 + 未读逻辑 |
| **Contact** | **封装复用** | 好友/黑名单直接映射 |
| **Group** | **封装复用** | 群/群成员/群申请直接映射 |
| **Sync** | **原样复用** | `pkg/syncer` + seq 同步是资产，不建议重写 |
| **Storage** | **原样复用（Native）+ 替换（WASM）** | Native 直接用 SQLite；WASM 必须补齐 JS DAO 或替换为纯 Go KV |
| **Network** | **改造** | 优先解决请求串行（见 11.4） |
| **Event** | **改造** | 统一事件总线 + 线程契约 + 可注销 |
| **Platform Binding** | 新建 | Android/iOS gomobile 包装层、Web 的 JS 入口、桌面导出层（尽量不复用 `open_im_sdk` 的 gomobile 直接绑定，避免 YourIM API 被 gomobile 类型限制） |

## 11.4 第一轮必须改造的三处（按收益排序）

| 优先级 | 改造点 | 现状问题 | 最小改造方案 | 风险 |
|---|---|---|---|---|
| **1** | **网络请求串行** | `writePump` 一次一条并同步等响应（`long_conn_mgr.go:304-320, 396-417`） | 把"写"与"等响应"解耦：写协程只负责落帧，响应由 `WsRespAsyn` 按 `MsgIncr` 异步回调；或按请求类型分多条 lane | 改动集中在 `interaction`，业务无感；但顺序发送语义需重新设计 |
| **2** | **发送同步阻塞** | `messageCall_` 在调用线程执行（`caller.go:360-366`） | Adapter 层异步包装，不动内部 | 低 |
| **3** | **事件单队列 + 同步回调** | `DoListener` 串行执行宿主回调（`cmd.go:79-84`） | 事件分两类：内部状态更新留队列，UI 回调投递到独立 goroutine 池/主线程 | 中：需定义顺序与去重语义 |

**第二轮的改造候选**：单例→多实例；WASM DAO 替换；DB 库级锁拆分；schema 迁移框架。

## 11.5 模型与错误映射

### 模型映射
| OpenIM 模型 | YourIM 模型 | 转换要点 |
|---|---|---|
| `sdk_struct.MsgStruct` | `yim.Message` | 去掉 `Content` 的嵌套 JSON 歧义，按 contentType 拆为强类型 Payload |
| `model_struct.LocalConversation` | `yim.Conversation` | 未读、置顶、草稿直接映射 |
| `LocalFriend` / `LocalGroup` / `LocalGroupMember` | `yim.Friend` / `Group` / `GroupMember` | 保留 `Ex` 扩展字段 |
| `errs.CodeError` | `yim.Error{Code, Message, Cause}` | 见下 |

### 错误映射（示例，基于实际错误码）
| OpenIM 错误 | 场景 | YourIM 建议码 |
|---|---|---|
| `ErrLoginRepeat` | 重复登录 | `ErrAlreadyLoggedIn` |
| `ErrMsgRepeated` | 重复发送 | `ErrDuplicateMessage` |
| `ErrNetworkTimeOut` | 请求超时 | `ErrNetworkTimeout`（可重试） |
| `TokenExpired/Invalid/Kicked` | 鉴权失效 | `ErrAuthFailed` / `ErrKicked` |
| `sdkerrs.NetworkError` | 连接失败 | `ErrNetworkUnavailable`（可重试） |
| 其他 `errs.CodeError` | 服务端业务错误 | `ErrServer{Code}`（透传原始码，便于排障） |

原则：**保留原始 code 与 operationID**，否则线上排障会失去唯一线索（OpenIM 全链路用 operationID，`long_conn_mgr.go:730-733`）。

### 事件映射
| OpenIM 回调 | YourIM 事件 | 备注 |
|---|---|---|
| `OnConnecting/OnConnectSuccess/OnConnectFailed` | `ConnectionStateChanged` | 统一成枚举 |
| `OnRecvNewMessage/OnRecvNewMessages` | `MessageReceived` | 单条/批量合并 |
| `OnNewConversation/OnConversationChanged` | `ConversationChanged` | 需合并去重 |
| `OnFriendAdded/Deleted/...` | `FriendChanged` | 带 `ChangeType` |
| `OnGroupMemberAdded/...` | `GroupChanged` | 同上 |
| `OnKickedOffline/OnUserTokenExpired` | `SessionInvalidated` | 触发 YourIM 自己的登出流程 |
| `OnConversationRead/OnRecvC2CReadReceipt` | `ReadReceipt` | — |

## 11.6 隔离粒度：哪些必须隔离，哪些可直接用

```mermaid
flowchart LR
    subgraph 必须隔离（Adapter 包裹）
        A1["Auth/token 生命周期"]
        A2["错误码与日志"]
        A3["事件与线程"]
        A4["模型 DTO"]
        A5["平台绑定"]
    end
    subgraph 可直接复用（不改代码）
        B1["消息落库/去重/占位"]
        B2["seq 增量同步"]
        B3["泛型 Syncer"]
        B4["会话未读算法"]
        B5["撤回/已读/历史拉取"]
    end
    subgraph 复用但需改造
        C1["网络层（串行→并发）"]
        C2["WASM 存储"]
        C3["单例模型"]
        C4["事件队列"]
    end
```

## 11.7 不建议做的事

1. **不要为了"架构整洁"重写消息链路**：这套链路（先落库、发送中状态、超时查库、占位去重）踩过真实的坑，重写等于重新踩。
2. **不要照搬 `open_im_sdk` 的 gomobile 绑定作为 YourIM 的移动端 API**：YourIM 需要更干净的 API，直接在 YourIM 包上做绑定，避免被 OpenIM 的字符串 JSON 签名绑死。
3. **不要在 Adapter 层做"全量模型镜像"**：转换按需进行，避免两套模型双写不一致。
4. **不要现在就 fork 内部代码**：先 Adapter，等 YourIM API 稳定、许可证路线确定后再决定哪些模块下沉为自有实现。
