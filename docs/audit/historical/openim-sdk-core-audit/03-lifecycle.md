---
title: "03 SDK 生命周期"
description: "登录状态常量取自 pkg/constant（Uninitialized / Logging / Logged / LogoutStatus，见 userRelated.go:275-284 的读写封装）。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/03-lifecycle.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 3.1 状态机

登录状态常量取自 `pkg/constant`（`Uninitialized / Logging / Logged / LogoutStatus`，见 `userRelated.go:275-284` 的读写封装）。

```mermaid
stateDiagram-v2
    [*] --> Uninitialized: 进程启动 UserForSDK=nil
    Uninitialized --> Inited: InitSDK() 成功<br/>仅建 ctx/channel/LongConnMgr
    Inited --> Logging: Login(userID, token)
    Logging --> Logged: 建库+建业务+run() 成功
    Logged --> Logged: 重复 Login 返回 ErrLoginRepeat
    Logged --> Logout: Logout()
    Logout --> Inited: initResources() 重建 channel 与 LongConnMgr
    Logout --> Logout: Logout(被踢/token 失效, isTokenValid=true)
    Inited --> Uninitialized: UnInitSDK()<br/>(不释放长连接)
    Logout --> Uninitialized: UnInitSDK()
```

## 3.2 四个阶段的真实流程

### 阶段一：`InitSDK`（`open_im_sdk/init_login.go:44-79` → `userRelated.go:390-399`）

```mermaid
sequenceDiagram
    participant App
    participant Facade as open_im_sdk.InitSDK
    participant Mgr as LoginMgr
    participant Log as tools/log
    participant Net as interaction.LongConnMgr
    App->>Facade: InitSDK(listener, operationID, configJSON)
    Facade->>Facade: UserForSDK != nil ? 直接 return true (复用旧配置)
    Facade->>Facade: json.Unmarshal → IMConfig
    Facade->>Facade: PlatformID==0 → false
    Facade->>Log: InitLoggerFromConfig(filePath, logLevel, rotate=1, 24h)
    Facade->>Facade: ApiAddr 必须含 "http"；WsAddr 必须含 "ws"
    Facade->>Mgr: new(LoginMgr).InitSDK(config, listener)
    Mgr->>Mgr: initResources()
    Note over Mgr: ctx,cancel = WithCancel(WithInfo(config))<br/>conversationCh=1000, msgSyncerCh=1000, loginMgrCh=1<br/>NewLongConnMgr(...)；状态=LogoutStatus
    Mgr-->>App: true
```

关键点：**InitSDK 不建数据库、不建业务对象、不连网**，只准备上下文、三条通道和长连接对象。

### 阶段二：`Login`（`userRelated.go:328-364`）

```mermaid
sequenceDiagram
    participant App
    participant Mgr as LoginMgr
    participant DB as pkg/db
    participant Biz as user/relation/group/file/third
    participant Syn as MsgSyncer
    participant Conv as Conversation
    participant WS as LongConnMgr
    App->>Mgr: Login(userID, token)
    Mgr->>Mgr: 若 Logged → ErrLoginRepeat
    Mgr->>Mgr: setLoginStatus(Logging)
    Mgr->>DB: NewDataBase(userID, DataDir, logLevel)
    Note over DB: OpenIM_v3_<userID>.db<br/>AutoMigrate + versionDataMigrate
    Mgr->>Mgr: checkSendingMessage()（遗留 sending → SendFailed）
    Mgr->>Biz: user.NewUser / file.NewFile / relation.NewFriend / group.NewGroup / third.NewThird
    Mgr->>Syn: NewMsgSyncer(loadSeq 来自本地库)
    Mgr->>Conv: NewConversation(...)
    Mgr->>Mgr: setListener()（未注册的 listener 填空实现）
    Mgr->>WS: run() → readPump / writePump / heartbeat
    Mgr->>Mgr: go msgSyncer.DoListener / go conversation.DoListener / go logoutListener
    Mgr->>Mgr: setLoginStatus(Logged)
    Note over WS: 首连在 readPump 循环内 Dial(wsAddr?sendID&token&platformID&operationID&isBackground&compression=gzip)
```

**登录不发起任何 HTTP 请求**，token 由业务方另行获取（Server `/auth/get_user_token`，见 10 章）；`Login` 的实际"鉴权"发生在 WebSocket 握手 URL 的 `token` 参数上（`long_conn_mgr.go:799-803`）。这是与多数 IM SDK 不同的设计，需在 YourIM 中保持或改进。

### 阶段三：`Logout`（`userRelated.go:436-459`）

```mermaid
sequenceDiagram
    participant App
    participant Mgr as LoginMgr
    participant WS as LongConnMgr
    participant DB as DataBase
    App->>Mgr: Logout()
    alt 正常登出 (isTokenValid=false)
        Mgr->>WS: SendReqWaitResp(DelUserPushToken, LogoutMsg) 20s 超时
        Note over Mgr: 失败仅告警，不阻断
    end
    Mgr->>Mgr: Exit() → cancel() 取消全局 ctx
    Mgr->>DB: db.Close(ctx)
    Mgr->>Mgr: initResources() 重建 ctx/channel/LongConnMgr，状态=LogoutStatus
```

`Exit()` 仅 `u.cancel()`（`userRelated.go:168-170`）。取消 ctx 后：`readPump/writePump/heartbeat` 通过 `<-ctx.Done()` 退出（`long_conn_mgr.go:300-303, 436-438`），`DoListener` 同理由 `ctx.Done()` 退出（`pkg/common/cmd.go:85-87`），`logoutListener` 同理。

### 阶段四：`UnInitSDK`（`init_login.go:80-88` → `userRelated.go:426-433`）

```go
func (u *LoginMgr) UnInitSDK() {
    if u.getLoginStatus(context.Background()) == Logged {
        fmt.Println("sdk not logout, please logout first")
        return                      // ← 已登录直接拒绝
    }
    u.info = nil
    u.setLoginStatus(0)             // ← 只清配置和状态
}
```

## 3.3 逐条回答

| 问题 | 结论 | 依据 |
|---|---|---|
| 是否单例？ | **是，强单例**。全局 `var UserForSDK *LoginMgr`，所有 API 都是包级函数直接引用它 | `userRelated.go:64-65`；`init_login.go:91-103` |
| 一个进程能否多实例？ | **不能**。没有实例句柄，没有 per-instance 上下文；换账号 = Logout + Login | 同上 |
| 初始化是否有先后顺序？ | **有**：InitSDK（必须）→ Login（必须）→ 业务 API。业务 API 前 `CheckResourceLoad` 校验 `Logged`，否则返回 "SDK not logged in" | `userRelated.go:84-86` |
| 是否支持重复初始化？ | **支持但语义是"静默忽略"**：第二次 InitSDK 打印日志并返回 `true`，配置仍是旧的 | `init_login.go:45-48` |
| 登出是否彻底释放？ | **部分**。DB 关闭、ctx 取消、通道重建；但 `u.db` 字段不清空、旧 `LongConnMgr` 对象无显式 Close（依赖 ctx 退出），未回收的 listener 仍持有 App 对象引用 | `userRelated.go:450-456` |
| 销毁是否彻底？ | **不彻底**。`UnInitSDK` 只清 `info` 和状态；长连接在 Logout 时已由 ctx 取消，但若跳过 Logout 直接 UnInitSDK 会被拒绝。**没有"强制销毁"入口** | `userRelated.go:426-433` |
| Goroutine 如何管理？ | 固定 6 条常驻：readPump / writePump / heartbeat / msgSyncer.DoListener / conversation.DoListener / logoutListener；另每次 API 调用 `call()` 起 1 条临时协程；发送成功后的清理也用 `go func()` | `long_conn_mgr.go:160-164`、`userRelated.go:383-388`、`caller.go:221`、`api.go:696` |
| Timer 如何管理？ | 心跳 `time.NewTicker(pingPeriod)` 有 `defer ticker.Stop()`；lane 定时器 `time.NewTimer` 有 Stop/Reset；`sendCmd` 每次新建 `time.NewTimer` 并 `defer Stop`；**`writeBinaryMsgAndRetry` 使用 `time.Sleep(1s)` 循环**（不可取消） | `long_conn_mgr.go:429-433, 477-494, 539-550`；`pkg/common/cmd.go:42-51` |
| Channel 如何管理？ | 三条业务通道由 `initResources` 创建、由 ctx 取消驱动退出；`c.send` 由 `writePump` 的 `defer close(c.send)` 关闭（cap 10） | `userRelated.go:405-420`；`long_conn_mgr.go:284-287` |

## 3.4 生命周期层面的风险（详见 12 章）

| 编号 | 问题 | 级别 | 证据 |
|---|---|---|---|
| L-01 | `UnInitSDK` 不释放网络与数据库资源；已登录时直接拒绝。宿主若只想"关闭 SDK"而无 Logout，会残留协程与连接 | P1 | `userRelated.go:426-433` |
| L-02 | 重复 `InitSDK` 静默复用旧配置并返回 true，调用方无法感知配置未生效 | P2 | `init_login.go:45-48` |
| L-03 | `Logout` 后 `u.db` 未置空；若后续误调用业务 API（`CheckResourceLoad` 已拦截）或内部定时任务仍持有旧 db，可能对已关闭句柄操作 | P2【推断】 | `userRelated.go:451` |
| L-04 | 单例设计使"多账号同时在线""同一 App 多环境切换"无法实现，YourIM 若需要必须重构实例化模型 | P1 | `userRelated.go:64-65` |
| L-05 | 退出顺序依赖 ctx：`DoListener` 的 `select` 在 `ctx.Done()` 与待处理 cmd 同时就绪时可能仍执行一条 cmd，此时数据库已关闭 | P2【推断】 | `pkg/common/cmd.go:79-88`；`userRelated.go:450-456` |
| L-06 | `logout()` 中 `SendReqWaitResp` 使用 20s 超时，但底层 `writeBinaryMsgAndRetry` 可能 sleep 300 次（见 04 章 N-02），实际等待可能远超 20s（ctx 超时会中断等待，但协程已在 sleep 中，需 1s 才感知） | P2 | `userRelated.go:441-443`；`long_conn_mgr.go:539-550` |
