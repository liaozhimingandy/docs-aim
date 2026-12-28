---
title: "常见问题"
description: "接入 AIM 时最常遇到的判断类问题：为什么连不上、为什么消息重复、为什么黑屏、为什么网页端没有某些功能"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/faq/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 常见问题

## 为什么离开公司网络就连不上？

测试阶段四个域名解析到内网地址，这是预期行为。正式上线切到真实地址后才会公网可达。见 [网络与 RTC](/deployment/network)。

## 为什么用 `Authorization: Bearer` 调不通？

AIM 用请求头 `token: <AIM Access Token>`，不是 Bearer。见 [REST 接口](/api/rest/)。

## 为什么消息会重复？

客户端重发时换了 `client_msg_id`。重试必须复用同一个键，服务端才会幂等收敛。见 [消息链路](/server/messaging)。

## 为什么发消息返回 Seq 相关错误？

Redis 与 PostgreSQL 的 Seq 水位不一致时服务端**主动拒绝分配**，避免复用已持久化序号。需要人工核对后从数据库侧恢复。

## 为什么上传成功但对方打不开？

消息里存了预签名地址而不是对象键；或者对象已过保留期（媒体默认 15 天）。见 [RustFS](/integration/rustfs)。

## 为什么通话能接通但黑屏/没声音？

信令走 443 反代，媒体走 UDP。媒体端口没放行、或 `node_ip` 写成容器内网 IP，都会出现这个现象。见 [LiveKit](/integration/livekit)。

## 为什么网页端没有表情市场？

范围约定：Web 只同步安装状态，不开放市场与管理。见 [客户端总览](/clients/)。

## 为什么不能本地打包 AAR / XCFramework？

产物必须来自 GitHub Actions，保证三端同一版本。本地打包会绕过版本一致性约束。见 [构建与产物](/sdk/build)。

## 为什么 Android 7+ 装了证书还是校验失败？

系统默认不信任用户安装的 CA，必须在 App 里显式配置信任。见 [TLS 与证书](/integration/tls)。

## 文档和代码不一致怎么办？

以代码为准，改文档，并在文末写明依据的 commit。见 [文档维护与来源追踪](/introduction/doc-maintenance)。