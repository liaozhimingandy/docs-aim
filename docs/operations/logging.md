---
title: "日志"
description: "AIM 日志的格式、级别、必带字段与脱敏要求；如何用 operationID 串起一次请求"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "config/log.yml、pkg/common/log、internal/msggateway（connContext）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 日志

## 1. 形态

| 项 | 约定 |
| --- | --- |
| 格式 | `LOG_JSON=true` 时结构化 JSON，否则文本 |
| 级别 | `LOG_LEVEL`（debug / info / warn / error） |
| 上下文 | 请求链路带 `operationID`；长连接带连接上下文（userID、platformID、deviceID） |
| 输出 | 容器 stdout，由外部采集；不在容器内做滚动切割 |

## 2. 必带字段（排障靠它们）

| 字段 | 作用 |
| --- | --- |
| `operationID` | 串起同一次客户端操作的所有日志 |
| `userID` | 定位用户 |
| `conversationID` / `seq` | 定位消息 |
| `errCode` | 区分业务错误与系统错误 |
| `path` | API 维度聚合 |

## 3. 脱敏红线

禁止出现在日志里：完整 Token、`SHARE_SECRET`、`POSTGRES_PASSWORD`、`REDIS_PASSWORD`、`RTC_LIVEKITAPISECRET`、证书私钥、用户密码、完整手机号/身份证。

只打 key 名，不打 value；错误响应体不回传内部堆栈。

## 4. 排查姿势

```powershell
# 按 operationID 串链路（示例，按实际采集方式调整）
docker logs aim-api 2>&1 | Select-String "<operationID>"
```

| 场景 | 看什么 |
| --- | --- |
| 用户说发送失败 | `operationID` → `errCode` |
| 消息丢失 | `conversationID + seq` → 落库与消费日志 |
| 被踢下线 | `UID_PID_TOKEN_STATUS` 相关日志 + 平台标识 |
| RTC 黑屏 | `rtc` 前缀日志 + Webhook 记录 |

## 5. 客户端日志

SDK 日志默认保留 28 天，可通过 `/third/logs` 上报。上报前必须剔除 Token 与个人敏感信息。