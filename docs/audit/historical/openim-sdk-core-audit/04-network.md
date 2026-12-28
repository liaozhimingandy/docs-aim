---
title: "04 网络通信架构"
description: "**鉴权信息全部在 URL query 上**（token、platformID、sendID），非 Header。 - 失败时读取 HTTP body 的 errCode/errMsg/errDlt，若是 token 类错误（Expired/Invalid/Malformed/"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/04-network.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 4.1 组成

| 通道 | 实现 | 用途 | 证据 |
|---|---|---|---|
| WebSocket（长连接） | Native: `gorilla/websocket`；WASM: `coder/websocket` | 登录鉴权、发消息、拉 seq、拉历史、推送、在线状态订阅、登出注销 | `ws_default.go`、`ws_js.go:18-77` |
| HTTP（短连接） | `pkg/network/http_client.go` 全局 `apiClient` | 用户资料、好友、群组、会话设置、对象存储签名、日志上传 | `pkg/api/api.go`（约 80 条路由） |

```mermaid
flowchart LR
    subgraph SDK
        API["业务包"] -->|SendReqWaitResp| LQ["c.send chan (cap 10)"]
        LQ --> WP["writePump 单协程"]
        WP -->|写 + 等响应 10s| WS((WebSocket))
        WS --> RP["readPump 单协程"]
        RP -->|handleMessage(Gob)| DISP["按 ReqIdentifier 分发"]
        DISP -->|PushMsg| MB["MessageBatcher 50ms~1s 聚合"]
        MB -->|TriggerCmdPushMsg| SYNC["msgSyncerCh → seq 校验"]
        DISP -->|其他响应| NOTIFY["WsRespAsyn.notifyCh(MsgIncr)"]
        HB["heartbeat 24s"] -->|Ping 帧| WS
        HTTP["apiClient 10s"] -->|POST JSON| SAPI((Server /api))
    end
```

## 4.2 连接建立与鉴权

```go
// internal/interaction/long_conn_mgr.go:799-806
url := fmt.Sprintf("%s?sendID=%s&token=%s&platformID=%d&operationID=%s&isBackground=%t",
    WsAddr, UserID, Token, PlatformID, OperationID, IsBackground)
if c.IsCompression { url += "&compression=gzip" }
resp, err := c.conn.Dial(url, nil)
```

- **鉴权信息全部在 URL query 上**（token、platformID、sendID），非 Header。
- 失败时读取 HTTP body 的 `errCode/errMsg/errDlt`，若是 token 类错误（Expired/Invalid/Malformed/NotValidYet/Unknown/NotExist/Kicked）→ 返回 `needRecon=false` 并触发 `apiErrCallback.OnError`（`long_conn_mgr.go:807-837`），随后由 `apicb.go:31-56` 回调 `OnUserTokenExpired/OnUserTokenInvalid/OnKickedOffline` 并通过 `TriggerCmdLogOut` 触发本地登出。
- 连接成功回调顺序：`OnConnecting` →（Dial）→ `writeConnFirstSubMsg`（在线状态订阅初始化）→ `OnConnectSuccess` → `TriggerCmdConnected`（`long_conn_mgr.go:797-859`）。

## 4.3 协议格式

| 项 | 实现 |
|---|---|
| 帧类型 | 二进制（`MessageBinary`） |
| 编码 | **Gob**（`encoding/gob`），`interaction/encoder.go:34-51`；Server 侧同为 Gob（`internal/msggateway/client.go:106,159`） |
| 压缩 | gzip（`compressor.go`，`sync.Pool` 复用 writer/reader），连接级开关 |
| 单帧上限 | 1 MB（`SetReadLimit(maxMessageSize)`，`long_conn_mgr.go:241`） |
| 请求体 | `GeneralWsReq{ReqIdentifier, SendID, OperationID, MsgIncr, Data []byte(protobuf)}` |
| 响应体 | `GeneralWsResp{ReqIdentifier, OperationID, MsgIncr, ErrCode, ErrMsg, Data []byte}` |
| 请求-响应关联 | `MsgIncr`（`WsRespAsyn.AddCh/DelCh`，10s 超时，`long_conn_mgr.go:517-531`） |

> **重要判断**：WS 载荷是 **Gob + protobuf 混合**（Gob 包外层结构、`Data` 是 protobuf 字节）。Gob 是 Go 私有格式，**非 Go 客户端无法直接对接**；YourIM 若要做多语言 Core，这是必须替换的点（改用 protobuf/JSON 外层）。

## 4.4 请求发送管线（关键架构，含缺陷）

```mermaid
sequenceDiagram
    participant Biz as 业务协程（发消息/拉历史）
    participant Q as c.send(cap=10)
    participant WP as writePump
    participant Sock as WebSocket
    participant Srv as Server
    Biz->>Q: SendReqWaitResp 入队（无超时保护）
    Q->>WP: 取出 Message（带 Order lane/seq）
    WP->>WP: processIncomingMessage 按 lane 排序/补洞(3s)
    WP->>Sock: writeBinaryMsg（connWrite 互斥）
    WP->>WP: sendAndWaitResp 阻塞等待
    Sock->>Srv: 二进制帧
    Srv->>Sock: 响应帧
    Sock->>WP: readPump.handleMessage → notifyCh(MsgIncr)
    WP->>Biz: 唤醒 msg.Resp
    WP->>WP: 处理下一条
```

**结构性事实**：`writePump` 取出消息后就地 `dispatchMessage → sendAndWaitResp`，**同步等待响应后才处理下一条**。因此整条连接上的所有请求严格串行（`long_conn_mgr.go:304-320, 396-417, 517-531`）。

推论（源码确认）：
- 并发请求数实际为 1（在途）+ 10（排队）。
- 一次慢请求（最长 10s）会让后续所有请求排队，包括心跳之外的业务请求。
- 发消息与拉历史互相阻塞，UI 层会表现为"发送后消息延迟到达"。

### 顺序 lane 机制
- 两个 lane：`text` / `media`（`ccontext.SendOrderLaneText/Media`）。
- 若消息带 `Order.Seq` 且乱序，进入 `pending` 等待前序；等待超过 `sendChainMaxWait=3s` 则跳过缺口继续发送（`long_conn_mgr.go:324-383`）。
- 注意：`RegisterSendOrder` 已是空实现（注释 "no-op after simplification"，`long_conn_mgr.go:156-158`）——**顺序发送能力目前不完整**。

## 4.5 心跳与断线重连

| 机制 | 值 | 证据 |
|---|---|---|
| 心跳周期 | `pingPeriod = pongWait*0.8 = 24s` | `long_conn_mgr.go:52-55` |
| 读超时 | `pongWait = 30s`（每次读前 `SetReadDeadline`） | `long_conn_mgr.go:52, 242` |
| 写超时 | `writeWait = 10s` | `long_conn_mgr.go:49` |
| 心跳实现 | 客户端每 24s 发 WebSocket **Ping** 帧；服务端 Pong 帧重置读超时 | `heartbeat:419-462`、`client_conn.go:198-212`（Server） |
| 断线检测 | `ReadMessage` 返回 error → `close()` + `sub.onConnClosed` → 回到 reConn 循环 | `long_conn_mgr.go:243-249` |
| 重连退避 | `1s → 2s → 4s → 8s → 16s → 1s …` 循环（无抖动、无上限） | `reconnect.go:17-28`，`long_conn_mgr.go:236-240` |
| 最大请求重试 | `maxReconnectAttempts = 300`（每次 sleep 1s） | `long_conn_mgr.go:539-550` |
| 重连后补消息 | `TriggerCmdConnected` → `MsgSyncer.doConnected` → `GetNewestSeq` → 与本地 seq 比对 → 批量拉取 | `long_conn_mgr.go:859`、`msg_sync.go:371-392` |

WASM 差异：浏览器 WebSocket 不支持 Ping 帧，`ws_js.go` 用文本 `"ping"`/`"pong"` 并自定义状态码 `3001` 表示网络变化（`ws_js.go:35-45`）。

## 4.6 HTTP 层

```go
// pkg/network/http_client.go:37-38
var apiClient = &http.Client{ Timeout: 10 * time.Second }
reqUrl := ctxInfo.ApiAddr() + api   // :88
```

- 统一 POST JSON；请求头带 `token`、`operationID`；响应统一 `errCode/errMsg/errDlt/data`。
- `ApiAddr` 由宿主配置。SDK 直接在其后拼接业务路径（如 `/user/get_users_info`），**没有 `/api` 前缀**（`pkg/api/api.go` 全表无 `/api`；Server `internal/api/router.go:126` 也是从根注册 `/user`）；参考配置 `msgtest/config.go`：`http://127.0.0.1:10002`、`ws://127.0.0.1:10001`。若部署时在网关加了 `/api`，需把前缀写进 `ApiAddr`。
- 分页拉取封装在 `network.FetchAndInsertPagedData`（供 `Syncer.FullSync` 使用，`pkg/syncer/syncer.go:347-379`）。
- 无重试、无熔断、无降级；失败直接向上返回 `errs.CodeError`。

## 4.7 逐条回答

| 问题 | 结论 |
|---|---|
| 如何建立连接？ | `Login` 后由 `readPump` 首轮 `reConn` 发起；URL 携带 sendID/token/platformID/operationID；Gob 二进制协议 |
| WS 与 HTTP 分工？ | WS：消息收发、seq 同步、历史拉取、推送、在线状态、登出注销、背景状态；HTTP：资料/好友/群/会话设置/对象存储/日志上传 |
| 断线如何恢复？ | 读错误 → 关闭连接 → 退避 1~16s 重连 → 成功后回调 `OnConnectSuccess` 并触发补齐 |
| 重连如何补齐？ | `GetNewestSeq` 拿服务端每会话最大 seq，与本地 `syncedMaxSeqs` 比较，缺口按 100 条分批 `PullMsgBySeqList`（`msg_sync.go:222-289, 421-539`） |
| 是否可能丢消息？ | **正常路径低风险**：推送断号会触发拉取；但若推送 seq 连续而内容被本地去重改写（见 05 章），该条会被标记删除占位而非还原 |
| 是否可能重复？ | **有可能**：客户端重试/服务端重投同一 ClientMsgID 会产生 `[CLIENT_DUP]` 占位消息（`message_check.go:571-619`），表现为"多一条已删除消息"，不会重复显示正文 |
| 网络层与业务是否耦合？ | **低耦合**：`LongConnMgr` 只依赖 `db_interface` 与 `common` 通道，不认识消息语义。但 `constant.ReqIdentifier` 与 Server 强绑定，替换 Server 需同步改 |

## 4.8 网络层问题清单（详见 12 章）

| 编号 | 问题 | 级别 | 证据 | 置信度 |
|---|---|---|---|---|
| N-01 | 所有请求在单连接上严格串行，一次慢请求阻塞全链路 | **P0** | `long_conn_mgr.go:304-320, 396-417` | 源码确认 |
| N-02 | 单次请求写失败时循环重试 300 次、每次 sleep 1s（该循环运行在 writePump 内），最坏阻塞约 5 分钟 | **P1** | `long_conn_mgr.go:539-550` | 源码确认 |
| N-03 | `c.send <- msg` 无超时、不可取消；队列满（10）时调用方协程无限阻塞，即使 ctx 已取消也无法退出 | **P1** | `long_conn_mgr.go:182-199` | 源码确认 |
| N-04 | `writePump` 退出时 `close(c.send)`，其他协程并发写入会 panic（send on closed channel） | P1 | `long_conn_mgr.go:284-287` + `182` | 源码确认（触发条件需运行时确认） |
| N-05 | 心跳 Ping 写失败仅记日志，不主动关闭连接，依赖 30s 读超时兜底 | P2 | `long_conn_mgr.go:447-461` | 源码确认 |
| N-06 | 无系统网络状态监听；切网/飞行模式需宿主手动调 `NetworkStatusChanged` 才快速重连 | P1 | `init_login.go:101-103`（仅 `longConnMgr.Close`） | 源码确认 |
| N-07 | 重连退避无抖动、无上限，服务端故障恢复时存在集中重连 | P3 | `reconnect.go:17-28` | 源码确认 |
| N-08 | 请求 10s 超时后仅返回错误，不区分"服务端未收到"与"响应丢失"（发消息在业务层做了二次查库补偿，见 05 章） | P2 | `long_conn_mgr.go:517-531`、`api.go:672-692` | 源码确认 |
| N-09 | `RegisterSendOrder` 空实现，消息顺序保障不完整 | P2 | `long_conn_mgr.go:156-158` | 源码确认 |
