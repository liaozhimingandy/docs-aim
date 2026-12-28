---
title: "初始化与登录"
description: "SDK Core 的生命周期方法调用顺序、登录与 Token 管理、状态监听，以及三端接入时的差异点"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "client/（Initialize、Login、Logout、Close、Token、RefreshToken、LoginStatus）"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 初始化与登录

## 1. 调用顺序

```mermaid
sequenceDiagram
  participant APP as 客户端
  participant SDK as SDK Core
  participant LOGTO as Logto
  participant SRV as aim-server
  APP->>SDK: Initialize(config)
  APP->>LOGTO: OIDC 登录（平台原生）
  LOGTO-->>APP: Logto Access Token
  APP->>SRV: POST /auth/logto/exchange（也可由 SDK 的 Auth 封装）
  SRV-->>APP: AIM Access Token + Refresh Token
  APP->>SDK: Login(aimToken)
  SDK->>SRV: 校验 + 建立 WS（10001）
  SDK-->>APP: 登录成功事件
  APP->>SDK: Events() 注册业务回调
```

## 2. 生命周期方法

| 方法 | 语义 | 注意 |
| --- | --- | --- |
| `Initialize(config)` | 初始化内核：配置、本地库、transport、事件总线 | **幂等**，重复调用不重复建库 |
| `Start()` | 在初始化后启动后台任务（连接、同步、定时器） | 与 `Initialize` 分开，便于平台侧控制时机 |
| `Login(token)` | 用 AIM Token 登录并建立长连接 | Token 必须来自 `/auth/logto/exchange`，不能自造 |
| `Logout()` | 清理会话状态与本地登录态 | 不删本地消息，离线仍可读 |
| `Close()` | 释放连接、定时器、数据库句柄 | 重复 `Close` 安全 |
| `LoginStatus()` | 查询当前登录状态 | UI 冷启动时先查状态再决定跳转 |
| `Token()` / `SetToken()` / `RefreshToken()` | Token 读写与续期 | 续期成功后**必须重连**，旧连接不自动续期 |
| `UserID()` / `DeviceID()` / `DeviceInfo()` / `OperationID()` | 身份与运行信息 | `OperationID` 用于问题定位 |
| `Events()` / `IM()` / `RTC()` / `Storage()` / `Auth()` | 各域门面 | 一次拿到，长期复用 |

未初始化就调用其他方法会返回明确错误（`ensureInitialized`），不会 panic。

## 3. Token 管理

| 项 | 约定 |
| --- | --- |
| Access Token 有效期 | 默认 120 分钟（服务端 `tokenPolicy.accessTokenMinutes`） |
| Refresh Token 有效期 | 默认 30 天（`refreshTokenDays`） |
| 存放 | 由 SDK 的内部存储管理；平台层不得明文写日志或 SharedPreferences 明文 |
| 401 / Token 失效 | SDK 触发刷新；刷新失败则进入未登录态并通知 UI，**不要向用户抛 SQL 或 HTTP 细节** |
| 单端在线 | 同平台新登录会踢掉旧设备；被踢端收到断开原因，应提示“账号在其他设备登录” |

## 4. 三端差异

| 端 | 差异点 |
| --- | --- |
| Android | 通过 AAR 调用；`Initialize` 放在 `Application.onCreate` 或首个 ViewModel，不要在 Composable 里重复调 |
| iOS | XCFramework；回调线程不是主线程，UI 更新需 `@MainActor` |
| Web | wasm 内核；扫码登录后注入 Token，刷新页面需从存储恢复 |

## 5. 常见错误

| 现象 | 原因 |
| --- | --- |
| 初始化后立刻 `Login` 报未就绪 | 漏了 `Start()` |
| 登录成功但收不到消息 | 事件回调未注册，或注册在 `Login` 之前被覆盖 |
| 每次冷启动都重新登录 | 没先调 `LoginStatus()`，也没持久化 Refresh Token |
| 换 Token 后长连接静默失效 | 续期后没重连 |
| 客户端崩溃报 “database is locked” | 平台侧绕过 SDK 直连了本地库 |