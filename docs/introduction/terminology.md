---
title: "术语表"
description: "AIM 文档与代码里反复出现的标识、协议与业务术语，按当前实现定义"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/introduction/terminology.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 术语表

本页只解释 AIM **自身实现**里的术语。协议细节见 [REST 接口](/api/rest/core) 与 [WebSocket 协议](/api/websocket/protocol)。

## 标识（ID 体系）

| 术语 | 含义 | 约束 |
| --- | --- | --- |
| `user_id` | 用户内部主键，UUIDv7，带 `u_` 前缀 | 永久稳定，不作为对外展示的账号 |
| `user_name` | 公开用户名，可空；设置后全局唯一 | 取代已废弃的数字 `aim_id` |
| `account_id` | 账户中心（OIDC / Logto）侧的稳定标识 | 只能由服务端用账户中心凭证换取，**不接受客户端传入** |
| `group_id` | 群组主键，UUIDv7，带 `g_` 前缀 | |
| 单聊会话 ID | `si_<a>$<b>` 确定性复合键 | 两端可本地推导，不需要先请求服务端 |
| `client_msg_id` | 客户端生成的消息幂等键 | 用于重发去重与本地状态对齐 |
| `conversation_seq` | 会话内自增序号 | 数据库 `BIGINT`，API / JSON / WebSocket 内一律字符串 |
| `device_id` | 设备标识 | 与登录管控、单端在线策略绑定 |

## 协议与链路

| 术语 | 含义 |
| --- | --- |
| `seq` / `serverMsgID` | 服务端消息序号与全局消息 ID，消息去重与增量拉取的依据 |
| 消息内容类型（ContentType） | 文本、图片、视频、语音、文件、位置、引用、合并、名片、表情、@ 消息、自定义等；数值见 `api/rest/core` |
| WebSocket 网关 | `aim-server` 的 `internal/msggateway`，固定使用 **10001** 端口，负责握手鉴权、在线状态、多端踢线 |
| 事件（Event） | 服务端通过长连接下发的通知，目录见 [事件目录](/api/events) |
| 阅后即焚（Ephemeral） | 消息在读取后按 TTL 自动销毁的能力，覆盖服务端、SDK、三端与本地库 |
| 官方账号（Official Account） | 独立的业务主体（团队 / 企业 / 媒体等），与好友关系分离，广播走投递台账 |

## 存储与运维

| 术语 | 含义 |
| --- | --- |
| 对象存储（RustFS） | S3 兼容存储；桶名固定绑定项目名 `aim`，域名由代理层消化 |
| 对象分组（group_name） | 头像、表情、聊天媒体等按分组做保留期与清理策略 |
| `aim:{env}:` 前缀 | Redis Key 的环境隔离约定，禁止跨环境共用 |
| 自签 CA | 内网 HTTPS 方案：服务端用自签 CA 签发，各端 App 内置根证书 |
| 统一入口 | 所有客户端只经 Nginx 访问 api / ws / file / rtc 四个域名 |

## 状态词（文档层面）

`IMPLEMENTED` 已实现且有代码或测试证据；`PARTIAL` 部分实现；`PLANNED` 已规划未实现；`BLOCKED` 受环境或依赖阻塞；`NOT_VERIFIED` 尚未充分验证；`DEPRECATED` 已废弃（保留历史原因）；`REMOVED` 已移除。