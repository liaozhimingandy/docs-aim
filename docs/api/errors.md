---
title: "错误码总表"
description: "服务端数值错误码完整清单，逐项对照 pkg/common/servererrs/ 定义"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/servererrs/{code.go,predefine.go,qr.go,relation.go}"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# 错误码总表

> 本文由阶段 B 按 **aim-server 当前代码**重新采集：`pkg/common/servererrs/code.go` 解析出 **83** 个数值错误码；`predefine.go`、`qr.go` 中的 `errs.NewCodeError` 是对这些数值的别名/预定义，不新增数值；`relation.go` 维护 `RecordNotFoundError` / `DuplicateKeyError` 与业务码的映射关系。
> 校验脚本：`node scripts/validate-consistency.mjs`（差集检查；无法自动解析的宏/别名会单独列出，不静默忽略）。
> 核验日期：2026-12-29；代码 Commit：`386986a1853bda210ca7b2df870a3a9503b71662`。

## 使用规则

1. 客户端**只按数值分支**，不解析 `errMsg` 文案；`errCode=0` 成功，其余一律失败。
2. 可重试性由错误码与业务场景决定，不由 HTTP 状态码决定（多数业务错误仍返回 HTTP 200）。
3. 表中“待确认”表示当前代码/测试不足以证明可重试语义，不应擅自重试。

## 通用（0 / 5xx / 8xxxx / 9xxxx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 0 | `NoError` | 成功 | 待确认 |
| 500 | `ServerInternalError` | 服务端内部错误 | 是（退避重试） |
| 80000 | `CallbackError` | 回调失败 | 待确认 |
| 90002 | `DatabaseError` | 数据库错误 | 是 |
| 90004 | `NetworkError` | 网络错误 | 是 |
| 90007 | `DataError` | 数据错误 | 待确认 |

## 认证/注册旧码（10000 段）与未知码

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 10001 | `FormattingError` | 格式化错误 | 待确认 |
| 10002 | `HasRegistered` | 用户已注册 | 待确认 |
| 10003 | `NotRegistered` | 用户未注册 | 待确认 |
| 10004 | `PasswordErr` | 密码错误 | 待确认 |
| 10005 | `GetIMTokenErr` | 获取 IM Token 失败 | 待确认 |
| 10006 | `RepeatSendCode` | 重复发送验证码 | 待确认 |
| 10007 | `MailSendCodeErr` | 邮件验证码发送失败 | 待确认 |
| 10008 | `SmsSendCodeErr` | 短信验证码发送失败 | 待确认 |
| 10009 | `CodeInvalidOrExpired` | 验证码无效或已过期 | 待确认 |
| 10010 | `RegisterFailed` | 注册失败 | 待确认 |
| 10011 | `ResetPasswordFailed` | 重置密码失败 | 待确认 |
| 10012 | `RegisterLimit` | 注册次数超限 | 待确认 |
| 10013 | `LoginLimit` | 登录次数超限 | 待确认 |
| 10014 | `InvitationError` | 邀请错误 | 待确认 |

## 通用参数与基础错误（1001–1004）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1001 | `ArgsError` | 入参非法 | 待确认 |
| 1002 | `NoPermissionError` | 权限不足 | 待确认 |
| 1003 | `DuplicateKeyError` | 唯一键冲突 | 待确认 |
| 1004 | `RecordNotFoundError` | 记录不存在 | 待确认 |

## 用户（11xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1101 | `UserIDNotFoundError` | 用户不存在或未注册 | 待确认 |
| 1102 | `RegisteredAlreadyError` | 用户已注册 | 待确认 |
| 1103 | `AccountDisabledError` | 账号被管理员禁用 | 待确认 |
| 1104 | `AccountDeletedError` | 账号已删除 | 待确认 |
| 1105 | `AccountProtectedError` | 目标账号受保护（禁止禁用/恢复） | 待确认 |

## 群组与好友（12xx / 13xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1201 | `GroupIDNotFoundError` | 群不存在 | 待确认 |
| 1202 | `GroupIDExisted` | 群 ID 已存在 | 待确认 |
| 1203 | `NotInGroupYetError` | 不在群内 | 待确认 |
| 1204 | `DismissedAlreadyError` | 群已解散 | 待确认 |
| 1205 | `GroupTypeNotSupport` | 群类型不支持 | 待确认 |
| 1206 | `GroupRequestHandled` | 入群申请已处理 | 待确认 |
| 1301 | `CanNotAddYourselfError` | 不能添加自己为好友 | 待确认 |
| 1302 | `BlockedByPeer` | 被对方拉黑 | 待确认 |
| 1303 | `NotPeersFriend` | 不是对方好友 | 待确认 |
| 1304 | `RelationshipAlreadyError` | 已是好友 | 待确认 |

## 消息（14xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1401 | `MessageHasReadDisable` | 消息已读回执被关闭 | 待确认 |
| 1402 | `MutedInGroup` | 成员在群内被禁言 | 待确认 |
| 1403 | `MutedGroup` | 群被禁言 | 待确认 |
| 1404 | `MsgAlreadyRevoke` | 消息已撤回 | 待确认 |
| 1405 | `StrangerMsgRequestPending` | 陌生人消息请求待处理（发送额度已用尽） | 待确认 |
| 1406 | `StrangerMsgRejected` | 接收者已拒绝或屏蔽陌生人消息请求 | 待确认 |

## Token（15xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1501 | `TokenExpiredError` | Token 过期 | 刷新 Token 后重试 |
| 1502 | `TokenInvalidError` | Token 无效 | 待确认 |
| 1503 | `TokenMalformedError` | Token 格式错误 | 待确认 |
| 1504 | `TokenNotValidYetError` | Token 尚未生效 | 待确认 |
| 1505 | `TokenUnknownError` | Token 未知错误 | 待确认 |
| 1506 | `TokenKickedError` | Token 已被踢下线 | 否（停止重连） |
| 1507 | `TokenNotExistError` | Token 不存在 | 待确认 |

## 长连接/推送/文件（16xx / 17xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1601 | `ConnOverMaxNumLimit` | 连接数超过上限 | 否（先排查连接数） |
| 1602 | `ConnArgsErr` | WS 握手参数错误 | 待确认 |
| 1603 | `PushMsgErr` | 推送失败 | 待确认 |
| 1604 | `IOSBackgroundPushErr` | iOS 后台推送失败 | 待确认 |
| 1701 | `FileUploadedExpiredError` | 上传会话已过期 | 待确认 |

## RTC（18xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1801 | `RTCCallNotFoundError` | 通话不存在 | 待确认 |
| 1802 | `RTCStateConflictError` | 通话状态冲突 | 待确认 |
| 1803 | `RTCNoPermissionError` | 不是该通话参与者 | 待确认 |
| 1804 | `RTCCallBusyError` | 任一方已有进行中通话 | 待确认 |
| 1805 | `RTCCallTerminatedError` | 通话已结束 | 待确认 |
| 1806 | `RTCDisabledError` | RTC 未启用或 LiveKit 未配置 | 待确认 |
| 1807 | `RTCInvalidArgsError` | 通话参数非法 | 待确认 |
| 1808 | `RTCDeviceUnauthorized` | 设备未获授权 | 待确认 |
| 1809 | `RTCGroupCallNotFoundError` | 群通话不存在 | 待确认 |
| 1810 | `RTCGroupCallFullError` | 群通话人数已满 | 待确认 |
| 1811 | `RTCGroupCallActiveError` | 该群已有进行中的群通话 | 待确认 |
| 1812 | `RTCNotGroupMemberError` | 非群成员/群不存在/群已解散 | 待确认 |
| 1813 | `RTCGroupCallForbiddenError` | 群通话权限不足 | 待确认 |

## 邀请（19xx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1901 | `InviteNotFoundError` | 邀请码不存在 | 待确认 |
| 1902 | `InviteExpiredError` | 邀请码已过期 | 待确认 |
| 1903 | `InviteRevokedError` | 邀请码已撤销 | 待确认 |
| 1904 | `InviteExhaustedError` | 邀请码次数已耗尽 | 待确认 |
| 1905 | `InviteNoPermissionError` | 无权限创建或撤销该邀请 | 待确认 |
| 1906 | `InviteTargetNotFoundError` | 邀请目标不存在 | 待确认 |
| 1907 | `InviteFriendRequestExistsError` | 已存在待处理好友申请 | 待确认 |
| 1908 | `InviteGroupMemberExistsError` | 已经是群成员 | 待确认 |
| 1909 | `InviteGroupFullError` | 群成员已满 | 待确认 |
| 1910 | `InviteGroupMemberBannedError` | 用户被群封禁 | 待确认 |

## 官方账号（195x）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1951 | `OfficialInvalidArgumentError` | 官方账号参数非法 | 待确认 |
| 1952 | `OfficialRateLimitedError` | 官方账号操作触发频率限制 | 是（按窗口等待） |
| 1953 | `OfficialModerationPendingError` | 内容已提交人工审核、尚未对外可见 | 待确认 |

## 错误映射

| 层 | 表现 | 对应 |
| --- | --- | --- |
| WS 握手 | HTTP 错误 + 关闭 | 1501–1507、1601、1602 |
| SDK 调用 | 返回 error，携带 `errCode` | 直通服务端码，不自造新码 |
| LiveKit 媒体 | 客户端原生 SDK 错误码 | 映射为 `rtc.group.media.failed` / `rtc.media.failed`，不透传业务码 |

## 已知问题

| 问题 | 说明 | 状态 |
| --- | --- | --- |
| `delete_msg_phsical_by_seq` 历史拼写 | 接口名拼写错误但在用 | 保持现状 |
| `GroupTypeNotSupport` 的预定义名称为空 | `predefine.go` 使用 `""`，以 `code.go` 常量名为准 | 已记录 |
| 不同端错误码逐码对照 | 本轮只核对 Server 定义，未逐码核对 Android/iOS/Web 分支 | NOT_VERIFIED |

## 相关文档

[REST 接口总览](./rest/) · [WebSocket 协议详解](./websocket/protocol) · [SDK API 参考](../sdk/api-reference)
