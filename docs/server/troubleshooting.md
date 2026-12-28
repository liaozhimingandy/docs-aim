---
title: "服务端故障排查"
description: "按症状定位：连不上、消息发不出、消息不落库、媒体 404、RTC 黑屏、Seq 报错"
status: PARTIAL
source:
  repository: aim-server
  path: "docs/OPERATIONS_GUIDE.md、internal/（实测行为）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 服务端故障排查

> 状态：PARTIAL。下列症状与判断依据来自当前代码与部署约定，具体命令需按实际环境（Compose / Helm）替换。

## 1. 客户端连不上服务端

| 检查 | 命令 / 位置 |
| --- | --- |
| DNS 是否指向内网 | `Resolve-DnsName api.aim.alsoapp.com` |
| Nginx 是否在跑、证书是否有效 | `curl -vk https://api.aim.alsoapp.com/healthz` |
| 网关是否监听 10001 | `curl -v http://<host>:10001` 应返回握手错误而不是连接拒绝 |
| App 是否内置了自签 CA | 客户端 `res/raw` / `Assets` 中的根证书 |

**测试阶段的常见误解**：域名解析到 `192.168.x.x` 是预期行为，离开内网必然连不上，不代表服务端故障。

## 2. 消息发送失败

| 现象 | 判断 |
| --- | --- |
| 返回 Seq 相关错误 | Redis 与 PG 高水位不一致，服务端主动拒绝分配；查 `MALLOC_SEQ` 与 `seq_conversation` |
| 重复消息 | 客户端重发换了 `client_msg_id`；必须复用同一个 |
| 发送成功但对端收不到 | 对端离线 → 走推送；检查 `aim-push` 与推送凭证 |
| `msg_idempotency` 长期 `RESERVED` | 超时残留，目前无自动回收，需人工清理 |

## 3. 消息没落库

1. Kafka 是否能写：看 `toPG` topic 是否有积压（`KAFKA_TO_PG_TOPIC`）。
2. `aim-msgtransfer` 是否存活、消费组 `KAFKA_TO_PG_GROUP_ID` 是否有 lag。
3. 写失败时 offset 不提交（设计如此），修复后会重放；重放可能重复写，靠唯一键收敛。

## 4. 媒体打不开

| 错误 | 原因 |
| --- | --- |
| 403 | 预签名地址过期 / 无权限 |
| 404 | 对象不存在（上传中断或已过保留期） |
| 能上传不能下载 | `file.aim.alsoapp.com` 反代未指向 RustFS，或桶策略非公开读 |

对象默认保留 15 天（`fileExpireTime`），头像分组长期保留。

## 5. RTC 能接通但黑屏 / 没声音

- Nginx 只代理信令，**媒体走 UDP**；防火墙未放行就会出现接通无媒体。
- `node_ip` 必须是客户端可达地址，不能是容器内网 IP。
- LiveKit `7880/7881` 不要向客户端暴露内部端口，媒体地址由 Token 下发。

详见 [网络与 RTC](/deployment/network)。

## 6. 登录相关

| 现象 | 原因 |
| --- | --- |
| `logto/exchange` 400 | `clientId` 不是移动端应用，或 audiences 不匹配 |
| 扫码后 Web 空白 | Web 的 `base_url` 未按 `/chat/` 部署 |
| 一直提示重新登录 | 单端在线策略把旧 Token 判失效，或账号被禁用 |

## 7. 采集信息的最小集合

报告问题请附：`/healthz` 与 `/readyz` 结果、相关服务日志片段（脱敏）、`AIM_ENV` 取值、请求的 `operationID`（服务端日志会带）。