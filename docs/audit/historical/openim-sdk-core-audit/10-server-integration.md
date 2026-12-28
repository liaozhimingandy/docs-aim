---
title: "10 与 OpenIM Server 的配合关系"
description: "来源：pkg/api/api.go 全表（约 80 条），与 Server internal/api/router.go 注册路径逐条对应（已抽查 /user/*、/friend/*、/group/*、/msg/* 存在）。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/10-server-integration.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 说明：Server 侧只做边界核实（路由、网关协议、服务拆分），未完整审计。Server 基线 `a101d85`（2026-11-10，浅克隆）。

## 10.1 Server 进程拓扑

| 进程 | 目录 | 职责 | 证据 |
|---|---|---|---|
| `openim-api` | `cmd/openim-api`、`internal/api` | HTTP API（gin），监听 10002 | `config/openim-api.yml:5` `ports: [10002]` |
| `openim-msggateway` | `cmd/openim-msggateway`、`internal/msggateway` | WebSocket 长连接网关，监听 10001 | `internal/msggateway/ws_server.go:193` `http.HandleFunc("/", wsHandler)` |
| `openim-msgtransfer` | `internal/msgtransfer` | 消费 Kafka 消息，写 Redis（seq/未读）、写 MongoDB（历史）、投递 push 主题 | `internal/msgtransfer/init.go:37-43` |
| `openim-push` | `internal/push` | 在线推送 / 离线推送（含 webhook、APNs/FCM） | `internal/push/offlinepush_handler.go:29-35` |
| `openim-rpc-*` | `internal/rpc/{auth,user,friend,group,conversation,msg,third}` | gRPC 业务服务 | `config/openim-rpc-*.yml` |
| `openim-crontask` | `internal/crontask` | 定时任务（消息清理、统计） | `config/openim-crontask.yml` |
| 中间件 | — | MongoDB、Redis、Kafka、MinIO | `config/mongodb.yml`、`redis.yml`、`kafka.yml`、`minio.yml` |

## 10.2 SDK ↔ Server 的完整边界图

```mermaid
flowchart LR
    subgraph 客户端
        SDK["OpenIM SDK Core"]
    end
    subgraph Server
        API["openim-api :10002<br/>gin /user /friend /group /auth /third ..."]
        GW["msggateway :10001<br/>WS(Gob) + 长连接管理"]
        MSGRPC["rpc-msg"]
        AUTHRPC["rpc-auth"]
        MSGTR["msgtransfer<br/>Kafka→Redis/Mongo/Push"]
        PUSH["push"]
        CRON["crontask"]
    end
    subgraph 存储
        MYSQL["MongoDB"]
        REDIS["Redis"]
        KAFKA["Kafka"]
        MINIO["MinIO/S3"]
    end
    SDK -->|"HTTP POST JSON（~80 条路由）"| API
    SDK -->|"WebSocket 二进制（心跳/发送/拉取/推送）"| GW
    API -->|gRPC| AUTHRPC & MSGRPC
    GW -->|gRPC| MSGRPC & AUTHRPC
    MSGRPC -->|Kafka produce| KAFKA
    KAFKA --> MSGTR
    MSGTR --> REDIS & MYSQL
    MSGTR -->|push topic| PUSH
    PUSH -->|gRPC 下发| GW
    CRON --> MYSQL & REDIS
    SDK -->|"HTTP 预签名/分片"| API
    API -->|对象存储| MINIO
```

## 10.3 SDK 依赖的 HTTP API（按域）

来源：`pkg/api/api.go` 全表（约 80 条），与 Server `internal/api/router.go` 注册路径逐条对应（已抽查 `/user/*`、`/friend/*`、`/group/*`、`/msg/*` 存在）。

| 域 | 路由（节选，均为 POST） | 用途 |
|---|---|---|
| auth | `/auth/get_user_token`、`/auth/parse_token`、`/auth/get_admin_token` | 获取/解析 token（**由宿主 App 调用，SDK 登录时只用 token**） |
| user | `/user/get_users_info`、`/user/update_user_info`、`/user/update_user_info_ex`、`/user/process_user_command_add|delete|update|get|get_all`、`/user/user_register` | 资料、用户命令 |
| friend | `/friend/get_friend_list`、`/friend/get_incremental_friends`、`/friend/add_friend`、`/friend/add_friend_response`、`/friend/delete_friend`、`/friend/set_friend_remark`、`/friend/add_black`、`/friend/remove_black`、`/friend/get_black_list`、`/friend/get_full_friend_user_ids` | 好友/黑名单 |
| group | `/group/create_group`、`/group/join_group`、`/group/quit_group`、`/group/dismiss_group`、`/group/invite_user_to_group`、`/group/kick_group`、`/group/get_group_member_list`、`/group/get_incremental_group_members_batch`、`/group/get_incremental_join_groups`、`/group/mute_group`、`/group/mute_group_member`、`/group/transfer_group`、`/group/set_group_info_ex`、`/group/get_group_application_unhandled_count` 等 | 群组 |
| conversation | `/conversation/get_all_conversations`、`/conversation/get_conversations`、`/conversation/set_conversations`、`/conversation/get_incremental_conversations`、`/conversation/get_full_conversation_ids` | 会话同步 |
| msg | `/msg/send_msg`、`/msg/revoke_msg`、`/msg/delete_msgs`、`/msg/mark_conversation_as_read`、`/msg/mark_msgs_as_read`、`/msg/set_conversation_has_read_seq`、`/msg/get_conversations_has_read_and_max_seq`、`/msg/get_server_time`、`/msg/clear_conversation_msg`、`/msg/user_clear_all_msg` | 消息辅助（**主链路走 WS**） |
| object | `/object/initiate_multipart_upload`、`/object/complete_multipart_upload`、`/object/auth_sign`、`/object/part_limit`、`/object/access_url` | 对象存储分片上传 |
| third | `/third/fcm_update_token`、`/third/logs/upload`、`/third/set_app_badge` | 推送令牌、日志、角标 |

> 注意：**发消息主路径是 WebSocket `SendMsg(1003)`，不是 `/msg/send_msg`**（`internal/conversation_msg/api.go:671`）。HTTP 的 `/msg/*` 主要用于已读、撤回、删除、清空等管理操作。

## 10.4 SDK 使用的长连接请求标识

`pkg/constant/constant.go:181-191` 与 Server `internal/msggateway/client.go:183` 的 switch 一一对应：

| 常量 | 值 | 方向 | 用途 |
|---|---:|---|---|
| `GetNewestSeq` | 1001 | C→S | 取每会话最大 seq（重连补齐） |
| `SendMsg` | 1003 | C→S | 发送消息（**主链路**） |
| `PullMsgBySeqList` | 1005 | C→S | 按 seq 拉取离线/缺口消息 |
| `PushMsg` | 2001 | S→C | 推送新消息（批量） |
| `KickOnlineMsg` | 2002 | S→C | 被踢下线 |
| `LogoutMsg` | 2003 | C→S | 注销推送 token |
| `SetBackgroundStatus` | 2004 | C→S | 前后台状态 |
| `WsSubUserOnlineStatus` | — | C↔S | 在线状态订阅 |
| `GetConvMaxReadSeq` / `PullConvLastMessage` / `SendSignalMsg` / `PullMsgByRange` | — | C→S | 会话已读、末条消息、信令、范围拉取 |

## 10.5 登录时序（含"SDK 不调登录接口"这一关键事实）

```mermaid
sequenceDiagram
    autonumber
    participant App
    participant API as openim-api
    participant SDK as SDK Core
    participant GW as msggateway
    participant Auth as rpc-auth
    App->>API: POST /auth/get_user_token（携带 secret/userID）
    API->>Auth: gRPC 签发 token
    API-->>App: {token, expire}
    App->>SDK: InitSDK(config: ApiAddr/WsAddr/PlatformID/DataDir)
    App->>SDK: Login(userID, token)
    SDK->>SDK: 建本地库、建业务对象
    SDK->>GW: WS Dial(ws://host:10001?sendID&token&platformID&operationID&isBackground&compression=gzip)
    GW->>Auth: 校验 token（parse）
    alt token 有效
        GW-->>SDK: 连接建立（首帧订阅在线状态）
        SDK-->>App: OnConnectSuccess
        SDK->>GW: GetNewestSeq(1001)
        SDK->>SDK: 与本地 seq 比对，按需 PullMsgBySeqList(1005)
    else token 失效/被踢
        GW-->>SDK: HTTP body errCode（401 类）
        SDK-->>App: OnUserTokenExpired / OnKickedOffline
    end
```

证据：`long_conn_mgr.go:791-859`（连接与错误处理）、`userRelated.go:328-364`（Login 不调 HTTP）、`internal/msggateway/ws_server.go:491`（握手校验入口）。

## 10.6 消息发送时序（跨进程）

```mermaid
sequenceDiagram
    autonumber
    participant SDK
    participant GW as msggateway
    participant Msg as rpc-msg
    participant MQ as Kafka
    participant TR as msgtransfer
    participant Redis
    participant Mongo
    participant Push
    SDK->>GW: SendMsg(1003) + sdkws.MsgData(protobuf)
    GW->>Msg: gRPC SendMsg
    Msg->>Msg: 校验会话/禁言/黑名单/内容审核
    Msg->>MQ: 生产（toRedis / toMongo / toPush）
    Msg-->>GW: {ServerMsgID, SendTime}
    GW-->>SDK: 响应帧（Gob）→ 客户端标记发送成功
    MQ->>TR: 消费
    TR->>Redis: INCR 会话 seq / 未读
    TR->>Mongo: 写消息历史
    TR->>Push: 投递推送主题
    Push->>GW: gRPC 下发 PushMsg(2001) 给在线端
```

【源码结构确认】：`internal/msgtransfer/init.go:37-43` 注释与消费者定义、`internal/push/offlinepush_handler.go`；未逐行验证 rpc-msg 内部校验顺序。

## 10.7 数据归属

| 数据 | 归属 | SDK 本地副本 | 同步方式 |
|---|---|---|---|
| 用户资料 | Server（Mongo） | `local_users` | HTTP 拉 + 通知 |
| 好友关系 | Server（Mongo） | `local_friends` | 增量/全量 Syncer |
| 群与群成员 | Server（Mongo） | `local_groups`/`local_group_members` | 版本号增量 + 全量兜底 |
| 会话（置顶/免打扰/草稿） | **双写**：SDK 本地 + Server | `local_conversations` | `/conversation/set_conversations` |
| 消息历史 | Server（Mongo）+ 客户端 SQLite | `chat_logs_*` | seq 增量拉取 |
| 消息 seq / 未读 | Server（Redis） | `seq` 字段、`unread_count` | `GetNewestSeq` / 已读上报 |
| 文件对象 | MinIO/S3 | 仅 URL + 本地临时文件 | 分片上传 + 预签名 |
| 在线状态 | Server（Redis）+ 网关内存 | 无 | WS 订阅 |

## 10.8 Server 边界问题（对 YourIM 的影响）

| 编号 | 问题 | 影响 |
|---|---|---|
| SV-01 | WS 协议是 **Gob**，只有 Go 能解；YourIM 若做多语言客户端或自研网关，必须替换为 protobuf/JSON 外层 | 高 |
| SV-02 | SDK 的 API 路径与 Server 路由**硬编码耦合**（约 80 条），Server 升级改路径会直接破坏 SDK | 中 |
| SV-03 | 登录 token 由宿主调用 `/auth/get_user_token` 获取，**SDK 不管理刷新**；token 过期后 SDK 只会回调 `OnUserTokenExpired` 并本地登出，需宿主重新取 token 再 Login | 中 |
| SV-04 | 会话数据"双写"：本地先写、服务端异步写，失败不回滚（见 12 章 C-03） | 中 |
| SV-05 | Server 依赖 Kafka/Redis/Mongo/MinIO 四件套，最小部署成本高（第一阶段可接受，长期需评估） | 中 |
