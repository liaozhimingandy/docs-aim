---
title: "故障排查"
description: "按症状索引的全局排查手册：从客户端到服务端、从消息到 RTC"
status: PARTIAL
source:
  repository: docs-aim
  path: "docs/operations/troubleshooting.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 故障排查

## 1. 先定位在哪一层

```mermaid
flowchart TB
  A[用户报问题] --> B{能登录吗}
  B -->|不能| L1[认证层：Logto / Token / 设备槽位]
  B -->|能| C{能收发消息吗}
  C -->|不能| L2[链路层：DNS / Nginx / 10001 / Kafka]
  C -->|能但媒体打不开| L3[存储层：RustFS / 预签名 / 保留期]
  C -->|能但通话异常| L4[RTC：信令 / UDP / node_ip]
  C -->|界面不对| L5[客户端：渲染 / 缓存 / 版本不一致]
```

## 2. 症状索引

| 症状 | 去哪 |
| --- | --- |
| 登录失败、一直要求重新登录 | [认证与鉴权](/api/authentication)、[服务端认证与安全](/server/security) |
| 连不上服务端（离开内网就断） | [网络与 RTC](/deployment/network)、[服务端故障排查](/server/troubleshooting) |
| 消息发不出 / 重复 / 不落库 | [消息链路](/server/messaging)、[服务端故障排查](/server/troubleshooting) |
| 图片视频打不开 | [RustFS](/integration/rustfs) |
| 通话黑屏无声 | [LiveKit](/integration/livekit)、[网络与 RTC](/deployment/network) |
| 收不到推送 | [推送与通知](/integration/push) |
| 表情包不同步 | [文件与表情](/sdk/files-stickers) |
| 界面/交互不一致 | [客户端总览](/clients/) |

## 3. 三个高频误判

1. **“服务端挂了”**：测试阶段域名解析到内网地址，离开内网必然连不上。
2. **“推送坏了”**：消息其实到了，只是离线推送被 ROM 拦截；上线后靠 seq 补拉即可看到。
3. **“证书过期”**：实际是客户端没加载自签根证书。

## 4. 报告问题的模板

```
时间：
账号（脱敏）：user_id 后 6 位
端与版本：Android / iOS / Web + 版本号 + SDK 版本
操作步骤：
现象：
operationID：
已尝试：
```