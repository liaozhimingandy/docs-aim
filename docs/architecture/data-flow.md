---
title: "核心数据流（时序）"
description: "失败分支：Logto 校验失败 → 业务错误码 1503/1501 类鉴权错误；requireAudience=false 表示不强制 aud 校验。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/DATA_FLOW.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（依据真实路由、配置与 SDK 调用链；图只画代码中存在的步骤）
> 适用范围：联调、性能分析、故障定位
> 最后更新时间：2026-12-28

## 1. 登录（Logto → AIM Token）

```mermaid
sequenceDiagram
  participant C as 客户端
  participant L as Logto(account.alsoapp.com/oidc)
  participant A as aim-api
  participant P as PostgreSQL
  C->>L: 授权码 + PKCE（clientId=tgepy9wjp0tufuwnkl4o7）
  L-->>C: access token（本部署为 opaque，非 JWT）
  C->>A: POST /auth/logto/exchange {logtoToken}
  A->>L: userinfo 校验（allowOpaqueToken=true）
  L-->>A: sub(account_id) + profile
  A->>P: 查 account 映射；autoProvision=true 时创建 AIM 用户
  A-->>C: accessToken(120min) + refreshToken(30d) + user_id
  C->>A: POST /auth/token/refresh（到期前）
  A-->>C: 新 accessToken
```

失败分支：Logto 校验失败 → 业务错误码 `1503/1501` 类鉴权错误；`requireAudience=false` 表示不强制 aud 校验。

## 2. WebSocket 建连与在线状态

```mermaid
sequenceDiagram
  participant C as 客户端(SDK)
  participant G as aim-msggateway(:10001)
  participant R as Redis
  participant P as PostgreSQL
  C->>G: WS 握手，Sec-WebSocket-Protocol: aim.v1, aim.token.<JWT>
  G->>G: 校验 token、platformID、deviceID（握手超时 10s）
  G->>R: 写入在线态（userID+platformID）
  G->>P: 记录会话/设备活跃
  G-->>C: 连接就绪
  C->>G: 心跳
  G-->>C: 心跳响应 + 增量事件
  Note over G,C: 同端再次登录 → 踢旧连接（multiLogin.policy=1）
```

## 3. 消息发送与接收

```mermaid
sequenceDiagram
  participant S as 发送方SDK
  participant A as aim-api
  participant M as rpc-msg
  participant T as msgtransfer
  participant P as PostgreSQL
  participant G as msggateway
  participant R as 接收方SDK
  S->>A: POST /msg/send_msg（含 client_msg_id）
  A->>M: 会话权限/黑名单/禁言校验
  M->>P: msg_idempotency 去重（client_msg_id）
  M->>P: seq_conversations 取下一 seq（BIGINT）
  M->>P: 写 messages
  M->>T: 投递编排（Kafka）
  T->>G: 在线下行
  G-->>R: WS 事件（seq 以字符串传输）
  T->>T: 离线 → push（FCM/APNs）
  R->>A: POST /msg/mark_conversation_as_read
  S->>A: 断线重连后 POST /msg/pull_msg_by_seq 补拉
```

## 4. 文件上传下载

```mermaid
sequenceDiagram
  participant C as 客户端
  participant A as aim-api
  participant F as RustFS(S3, bucket=aim)
  participant U as 接收方
  C->>A: POST /object/initiate_multipart_upload（或 initiate_form_data）
  A->>F: 发起分片/直传
  A-->>C: 上传凭证（预签名 URL，按 publicEndpoint 生成）
  C->>F: PUT 分片（HTTPS 经 file.aim.alsoapp.com）
  C->>A: POST /object/complete_multipart_upload
  A-->>C: 对象名/访问地址
  C->>A: POST /msg/send_msg（消息体携带对象引用）
  U->>A: POST /object/access_url（取下载地址）
  A-->>U: 预签名 URL
  U->>F: GET 对象（客户端落本地磁盘缓存）
```

持久化 URL 由固定配置（`object-storage.publicEndpoint`）生成，**不得**用请求 Host 拼接。

## 5. 音视频通话（单聊）

```mermaid
sequenceDiagram
  participant A1 as 主叫
  participant A as aim-api
  participant L as LiveKit
  participant A2 as 被叫
  A1->>A: POST /rtc/start_call（room=aim-<call_id>）
  A->>L: 创建 Room（RoomService）
  A->>A1: LiveKit Token（TTL 600s）
  A->>A2: WS 来电事件（rtc.call）
  A2->>A: POST /rtc/accept_call
  A-->>A2: LiveKit Token
  A1->>L: 连接信令 + 媒体（UDP 7881/TURN）
  A2->>L: 连接
  L-->>A: Webhook（POST /rtc/webhook/livekit，JWT HS256 校验）
  A->>A: 业务状态推进 + 对账（15s 周期，租约选主）
  A2->>A: POST /rtc/end_call
```

振铃超时 45s 由后台 sweeper 置 `Failed`；群通话上限 9 人（audio/video 各自配置，超上限拒绝启动）。

## 6. 多端消息同步

```mermaid
sequenceDiagram
  participant D1 as 设备A
  participant A as aim-api
  participant P as PostgreSQL
  participant D2 as 设备B
  D1->>A: /msg/send_msg
  A->>P: 写消息 + seq
  A->>D2: 在线下行（同 user 另一 platformID）
  D2->>A: /msg/mark_conversation_as_read（hasReadSeq）
  A->>P: 写已读回执
  A->>D1: 已读事件同步
  Note over D1,D2: 新设备登录 → /devices 列表 + 增量会话 /conversation/get_incremental_conversations
```

单端登录策略下，同端重复登录会踢掉旧连接并触发 `account.new_device_login` 安全通知。

## 7. 官方账号关注与广播

```mermaid
sequenceDiagram
  participant U as 用户
  participant A as aim-api
  participant P as PostgreSQL
  participant C as crontask
  participant M as rpc-msg
  U->>A: POST /official/account/follow
  A->>P: 写 im_official_account_follower（+ 审计）
  U->>A: POST /official/broadcast/preview
  A-->>U: total_targets（按关注者分页统计）
  U->>A: POST /official/broadcast/start
  A->>P: 生成投递台账（PENDING，按关注者切片）
  loop 每分钟
    C->>P: drain：claim PENDING → SENDING（+10min 租约）
    C->>M: 逐条发送
    C->>P: 置 DELIVERED / FAILED / SKIPPED
  end
  U->>A: POST /official/account/unfollow
  A->>P: 该用户所有 PENDING → SKIPPED(last_error='unfollowed')
```

## 8. 阅后即焚 / 一次性查看

```mermaid
sequenceDiagram
  participant S as 发送方
  participant A as aim-api
  participant P as PostgreSQL
  participant R as 接收方
  S->>A: /msg/send_msg（携带生命周期策略）
  A->>P: im_message_lifecycle（策略）+ messages
  R->>A: POST /msg/ephemeral/read
  A->>P: 写 im_message_lifecycle_receipt（已读即开始计时）
  A->>P: 到期或达次数 → 逻辑销毁（内容清空/标记）
  R->>A: POST /msg/ephemeral/open_view_once
  A->>P: im_view_once_payload 一次性读取（仅一次成功）
```

## 9. 相关文档

[api/WEBSOCKET_PROTOCOL.md](../api/websocket/protocol) · [business/BUSINESS_FLOWS.md](/architecture/business-flows) · [architecture/RTC_ARCHITECTURE.md](./rtc-architecture)