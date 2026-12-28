---
title: "错误码总表"
description: "1. 客户端**只按数值分支**，不解析 errMsg 文案。 2. errCode=0 表示成功；其余一律视为失败。 3. 可重试性由错误码决定，不由 HTTP 状态码决定（多数业务错误仍返回 HTTP 200）。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "api/ERROR_CODES.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（逐条取自 `pkg/common/servererrs/{code.go,predefine.go,qr.go,relation.go}`）
> 适用范围：客户端错误处理、联调排障、日志检索
> 最后更新时间：2026-12-28

## 1. 使用规则

1. 客户端**只按数值分支**，不解析 `errMsg` 文案。
2. `errCode=0` 表示成功；其余一律视为失败。
3. 可重试性由错误码决定，不由 HTTP 状态码决定（多数业务错误仍返回 HTTP 200）。

## 2. 通用（0 / 1xxx / 5xx / 8xxxx / 9xxxx）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 0 | NoError | 成功 | - |
| 1001 | ArgsError | 入参非法 | 否（修参数） |
| 1002 | NoPermissionError | 权限不足 | 否 |
| 1003 | DuplicateKeyError | 唯一键冲突 | 否 |
| 1004 | RecordNotFoundError | 记录不存在 | 否 |
| 500 | ServerInternalError | 服务端内部错误 | 是（退避重试） |
| 80000 | CallbackError | 回调失败 | 视场景 |
| 90002 | DatabaseError | 数据库错误 | 是 |
| 90004 | NetworkError | 网络错误 | 是 |
| 90007 | DataError | 数据错误 | 否 |

另有 10001 `FormattingError`、10006 `RepeatSendCode`、10014 `InvitationError`。

## 3. 用户（11xx）

| Code | 名称 | 含义 |
| --- | --- | --- |
| 1101 | UserIDNotFoundError | 用户不存在或未注册 |
| 1102 | RegisteredAlreadyError | 已注册 |
| 1103 | AccountDisabledError | 账号被管理员禁用 |
| 1104 | AccountDeletedError | 账号已删除 |
| 1105 | AccountProtectedError | 目标账号受保护（禁止禁用/恢复） |

## 4. 群组 / 好友（12xx / 13xx）

| Code | 名称 | 含义 |
| --- | --- | --- |
| 1201 | GroupIDNotFoundError | 群不存在 |
| 1203 | NotInGroupYetError | 不在群内 |
| 1204 | DismissedAlreadyError | 群已解散 |
| 1301 | CanNotAddYourselfError | 不能加自己 |
| 1304 | RelationshipAlreadyError | 已是好友 |

## 5. Token（15xx）

| Code | 名称 | 客户端处理 |
| --- | --- | --- |
| 1501 | TokenExpiredError | 刷新 token 后重试 |
| 1502 | TokenInvalidError | 重新登录 |
| 1503 | TokenMalformedError | 重新登录（不要重试） |
| 1504 | TokenNotValidYetError | 检查本地时钟 |
| 1505 | TokenUnknownError | 重新登录 |
| 1506 | TokenKickedError | 提示异地登录，停止重连 |
| 1507 | TokenNotExistError | 重新登录 |

## 6. 连接 / 推送 / 文件（16xx / 17xx）

| Code | 含义 |
| --- | --- |
| 1601 `ConnOverMaxNumLimit` | 连接数超限（单实例 10 万） |
| 1602 `ConnArgsErr` | WS 握手参数错误（含子协议格式） |
| 1603 `PushMsgErr` | 推送失败 |
| 1604 `IOSBackgroundPushErr` | iOS 后台推送失败 |
| 1701 `FileUploadedExpiredError` | 上传会话过期，需重新初始化 |

## 7. RTC（18xx）

| Code | 含义 | 可重试 |
| --- | --- | --- |
| 1801 | 通话不存在 | 否 |
| 1802 | 通话状态冲突 | 否（先取状态） |
| 1803 | 不是该通话参与者 | 否 |
| 1804 | 任一方已有进行中通话 | 是（稍后） |
| 1805 | 通话已结束 | 否 |
| 1806 | RTC 未启用或 LiveKit 未配置 | 否（配置问题） |
| 1807 | 参数非法（自己打自己、callType 非法） | 否 |
| 1808 | 设备未授权：不是该通话为该用户绑定的设备 | 否 |
| 1809 | 群通话不存在 | 否 |
| 1810 | 群通话人数已满（上限 9） | 否 |
| 1811 | 该群已有进行中的群通话 | 否 |
| 1812 | 非群成员 / 群不存在 / 群已解散 | 否 |
| 1813 | 群权限不足（禁言或非管理员执行管理动作） | 否 |

## 8. 邀请（19xx）

| Code | 含义 |
| --- | --- |
| 1901–1904 | 邀请码不存在 / 过期 / 已撤销 / 次数耗尽 |
| 1905 | 无权限创建或撤销该邀请 |
| 1906 | 邀请目标不存在 |
| 1907 | 已存在待处理好友申请 |
| 1908 | 已是群成员 |
| 1909 | 群成员已满 |
| 1910 | 用户被群封禁 |

## 9. 官方账号（195x）

| Code | 名称 | 含义 | 可重试 |
| --- | --- | --- | --- |
| 1951 | OfficialInvalidArgumentError | 参数非法（如 `resolve` 只接受 `im_user_id`） | 否 |
| 1952 | OfficialRateLimitedError | 触发频率限制（作用域见官方账号架构 §4） | 是（按窗口等待） |
| 1953 | OfficialModerationPendingError | 内容已提交人工审核，尚未对外可见 | 否（不是失败） |

## 10. WebSocket / SDK / RTC 错误映射

| 层 | 表现 | 对应 |
| --- | --- | --- |
| WS 握手 | HTTP 错误 + 关闭 | 1501–1507、1601、1602 |
| SDK 调用 | 返回 error，携带 `errCode` | 直通服务端码，不自造新码 |
| LiveKit 媒体 | 客户端 SDK 错误码 | 映射到 `group.media.failed` 事件，不透传业务码 |

## 11. 已知问题

| 问题 | 说明 | 状态 |
| --- | --- | --- |
| `delete_msg_phsical_by_seq` 历史拼写 | 接口名拼写错误但在用 | 保持现状 |
| 同一数值在不同层语义冲突 | 未发现（本轮仅核对 Server 定义） | NOT_VERIFIED（客户端侧未逐码核对） |
| `errMsg` 被客户端用作分支 | 反模式 | 规范已禁止 |

## 12. 相关文档

[REST_API_CORE.md](./rest/core) · [WEBSOCKET_PROTOCOL.md](./websocket/protocol) · [../sdk/SDK_API_REFERENCE.md](../sdk/api-reference)