---
title: "Demo：登录与初始化"
description: "AIM 从 Logto 登录到换取 AIM Token、初始化 SDK、建立 WebSocket、监听连接状态并读取当前用户资料的完整流程"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/bindings/unified/protocol.go"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：登录与初始化（CODE_REFERENCE）

业务流程：Logto 授权 → `POST /auth/logto/exchange` 换取 AIM Token → 初始化 SDK/持久化登录态 → 建连 → 监听连接状态 → 获取当前用户资料。

## 1. Logto 换取 AIM Token

`POST https://api.aim.alsoapp.com/auth/logto/exchange`，请求头携带 Logto Access Token（非 AIM Token）：

```bash
curl -X POST 'https://api.aim.alsoapp.com/auth/logto/exchange' \
  -H "Authorization: Bearer $LOGTO_ACCESS_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "device_id": "android-8f3a1c2b",
    "device_type": "android",
    "device_name": "Pixel 8",
    "platform": "android",
    "os_version": "15",
    "app_version": "27.1.0"
  }'
```

响应 `data` 关键字段：`user_id`、`device_id`、`access_token`、`refresh_token`、`token_type`、`expires_in`、`refresh_expires_in`、`platform`、`nickname`、`face_url`（完整字段见 [认证 API](/api/rest/auth)）。

Token 续期：`POST /auth/token/refresh`，Body `{ "refresh_token": "...", "device_id": "..." }`。

## 2. 初始化 SDK 并登录

Go SDK Core 真实签名：

- `InitSDK(listener OnConnListener, operationID, config string) bool`
- `Login(callback Base, operationID, userID, token string)`
- `GetLoginStatus(operationID string) int`

```go
// ILLUSTRATIVE：Go SDK Core 调用顺序
import (
  "encoding/json"
  "fmt"
  aim "github.com/aim/aim-core-sdk/aim_sdk"
)

type connListener struct{}
func (connListener) OnConnectSuccess() { fmt.Println("ws connected") }
func (connListener) OnConnectFailed(code int32, msg string) { fmt.Println("ws failed", code, msg) }
func (connListener) OnKickedOffline() { fmt.Println("kicked offline, stop reconnect") }
func (connListener) OnUserTokenExpired() { fmt.Println("token expired, refresh then reconnect") }

cfg, _ := json.Marshal(map[string]any{
  "apiUrl":  "https://api.aim.alsoapp.com",
  "wsUrl":   "wss://ws.aim.alsoapp.com:10001",
  "platformID": 2,
})
if !aim.InitSDK(connListener{}, "op-init", string(cfg)) { panic("InitSDK failed") }
aim.Login(cb, "op-login", "u_xxx", "<ACCESS_TOKEN>")
```

各平台真实封装：

| 平台 | 初始化/登录真实方法 | 说明 |
| --- | --- | --- |
| Android | `AIMClient.create(config: AIMConfig)`；`client.login(userID, token)`；`client.logout()` | `AIMConfig` 为平台真实配置类 |
| iOS | `AIMClient(config: AIMConfig)`（async throws）；`client.auth.login(userID:token:)`；`client.auth.setToken(_:expiresAt:)` | 见 `AIMClient.swift` |
| Web | `new AIMClient({ apiUrl, wsUrl, platformID: 5 })`；`await client.initialize()`；`await client.login({ userID, token })` | 见 `packages/web/src/client.ts` |

## 3. 建立 WebSocket 并监听连接状态

- 移动端/Go 连接地址：`wss://ws.aim.alsoapp.com:10001?sendID=<userID>&token=<aimToken>&platformID=2&operationID=op-init&isBackground=false&sdkType=go`
- 浏览器：`Sec-WebSocket-Protocol: aim.v1, aim.token.<JWT>`，并使用同一 query 参数。
- 服务端 Ping 周期约 27s（pongWait 30s），SDK 客户端 Ping 周期约 24s；事件协议见 [WebSocket 协议详解](/api/websocket/protocol)。

连接状态事件/回调：`OnConnectSuccess`、`OnConnectFailed`、`OnKickedOffline`、`OnUserTokenExpired`；统一事件 `im.conn.connected`、`im.conn.disconnected`、`im.conn.kicked_offline`、`im.conn.reconnecting`、`im.conn.reconnected`。

## 4. 获取当前用户资料

- SDK Go：`GetUsersInfo(callback Base, operationID, userIDs string)`（按当前 `userID` 查询）或本地 `GetLoginUser`（如平台未导出则用 REST）。
- Android：`client.user.self()`；iOS：`client.user.self()`；Web：`client.user` 命名空间按实际导出方法。
- REST 兜底：`POST /user/get_users_info`，Body `{ "userIDs": ["u_xxx"] }`，请求头 `token: <aimToken>`。

## 5. 关联接口与文档

- [认证 API 手册](/api/rest/auth) · [用户 API 手册](/api/rest/user) · [SDK API 参考](/sdk/api-reference) · [跨平台对照](/sdk/platforms)
- 下一步：[好友聊天 Demo](./friend-chat.md)

## 注意事项

- Logto Access Token 不是 AIM Token；换取后持久化 `access_token`/`refresh_token`/`user_id`，后续 REST 使用 `token` 请求头。
- 移动端、电脑端、Web 端各只允许一个在线实例，新登录会踢掉同类端旧连接。
- 被踢下线/Token 过期不要盲目重连：被踢停止自动重连，Token 过期先刷新再重连。