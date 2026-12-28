---
title: "消息与实时架构"
description: "发送与拉取：/msg/send_msg、/msg/batch_send_msg、/msg/pull_msg_by_seq、/msg/newest_seq、/msg/search_msg 状态：/msg/mark_msgs_as_read、/msg/mark_conversatio"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/MESSAGE_AND_REALTIME_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（send/pull/revoke/read 端点与 msggateway 行为均来自真实代码）
> 适用范围：消息链路开发、问题定位、性能优化
> 最后更新时间：2026-12-28

## 1. 消息模型核心不变量

| 不变量 | 说明 |
| --- | --- |
| seq 单调递增 | 每个会话在 `seq_conversations` 上分配，数据库 `BIGINT`，API/JSON/WS 一律字符串 |
| 幂等 | `client_msg_id` + `msg_idempotency` 表；重复提交返回首次结果 |
| 有序投递 | 客户端按 seq 排序渲染；乱序到达需缓存重排 |
| 可补拉 | 任何断线场景都靠 `/msg/pull_msg_by_seq` 恢复，禁止依赖"只推不拉" |
| 撤回保留痕迹 | `im_message_revoke` 记录撤回，客户端显示"已撤回"而非删除 |
| 删除分逻辑/物理 | `message_deletions` 记录删除位点；物理删除接口仅限管理员/内部 |

## 2. 消息类型与能力映射

| 类型 | 传输形态 | 特殊能力 |
| --- | --- | --- |
| 文本 | content JSON | @ Mention、Reaction、引用、撤回、阅后即焚 |
| 图片/视频/语音/文件 | 对象引用（对象名 + 尺寸/封面元数据） | 首次查看落本地缓存、长按保存、等比自适应 |
| 表情（Sticker） | 走普通消息链路，附 sticker 元数据 | 气泡无背景色、保持动图 |
| 位置 | 经纬度 + 名称 + 地址 | 调起系统地图导航，不依赖商业地图 SDK |
| 系统/通知 | 服务端生成（`u_aim_team`） | 不可回复；安全事件自动下发 |
| 官方账号内容 | 会话消息 + feed/post | 见官方账号架构文档 |

## 3. REST 端点（真实路径，均 POST）

发送与拉取：`/msg/send_msg`、`/msg/batch_send_msg`、`/msg/pull_msg_by_seq`、`/msg/newest_seq`、`/msg/search_msg`
状态：`/msg/mark_msgs_as_read`、`/msg/mark_conversation_as_read`、`/msg/get_conversations_has_read_and_max_seq`、`/msg/set_conversation_has_read_seq`
管理：`/msg/revoke_msg`、`/msg/delete_msgs`、`/msg/delete_msg_physical`、`/msg/delete_msg_phsical_by_seq`（历史拼写，勿改名）、`/msg/clear_conversation_msg`、`/msg/user_clear_all_msg`
其它：`/msg/send_business_notification`、`/msg/check_msg_is_send_success`、`/msg/get_server_time`

> 注意：`delete_msg_phsical_by_seq` 是历史拼写错误但**仍在生产路径上**，文档与代码保持一致，不做"纠正"。

## 4. WebSocket 实时层

| 项 | 值 | 来源 |
| --- | --- | --- |
| 端口 | 10001（AIM 固定保留） | `aim-msggateway.yml` |
| 握手鉴权 | `Sec-WebSocket-Protocol: aim.v1, aim.token.<JWT>`（token 子协议不回显） | `msggateway/ws_server.go` |
| 握手超时 | 10s | `websocketTimeout: 10` |
| 最大连接数 | 100000 | `websocketMaxConnNum` |
| 同端策略 | 同 `userID+platformID` 新连接踢旧连接；同 token 不踢 | `ws_server.go` |
| 压缩 | 支持（`compressor.go`），按协商启用 | — |
| 在线态 | Redis；离线写入 | `online.go` |

完整协议与事件字段见 [../api/WEBSOCKET_PROTOCOL.md](../api/websocket/protocol) 与 [../api/EVENT_CATALOG.md](../api/events)。

## 5. 投递与失败处理

```mermaid
flowchart LR
  A["send_msg 成功"] --> B{"对方在线?"}
  B -- 是 --> C["WS 下行"]
  B -- 否 --> D["push(FCM/APNs)"]
  C --> E{"客户端 ACK?"}
  E -- 否 --> F["重连后 pull_msg_by_seq"]
  D --> G["用户点开 → 增量拉取"]
```

- 在线下行失败不回滚消息，只影响实时性。
- 推送令牌在 `devices`；`/third/fcm_update_token` 更新。
- 消息投递并发去重依赖 `msg_idempotency`，不要新增"客户端重试次数"字段来兜底。

## 6. 多端同步

- 所有端共用同一 `user_id`，会话未读按 `hasReadSeq` 收敛。
- 新设备登录：`/conversation/get_incremental_conversations` + `/friend/get_incremental_friends` + `/group/get_incremental_join_groups` 增量对齐。
- 已读回执跨端同步通过 WS 事件 + `/msg/get_conversations_has_read_and_max_seq` 校准。

## 7. 性能与容量注意

| 项 | 现状 | 建议 |
| --- | --- | --- |
| 消息表增长 | 无分区 | 按会话/时间归档；清理任务只清对象不删消息 |
| 大群广播 | 官方账号广播按切片 drain（每分钟） | 关注者规模上万时提高租约并发度 |
| WS 连接 | 单实例 10 万上限 | 水平扩展需保证在线态在 Redis 一致 |
| 搜索 | `search_msg` + 本地 SQLite | 服务端搜索依赖索引，勿全表 like |

## 8. 相关文档

[../api/REST_API_CORE.md](../api/rest/core) · [../api/WEBSOCKET_PROTOCOL.md](../api/websocket/protocol) · [DATA_FLOW.md](./business-flows)