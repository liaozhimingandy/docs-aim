# AIM API 示例

适用版本：
- AIM Server：main @ `386986a1853bda210ca7b2df870a3a9503b71662`（路由以 `internal/api/router.go` 为准）
- AIM Core SDK：`v27.1.0-beta` @ `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`
- 文档仓库：`D:\temp\im\docs-aim`（远端 `git@github.com:liaozhimingandy/docs-aim.git`）

完整业务说明见 `docs/examples/`。所有示例均标注完整度：

| 等级 | 文件 |
| --- | --- |
| CODE_REFERENCE | `rest/login-and-send.mjs`、`websocket/connect.mjs` |
| ILLUSTRATIVE | `android/LoginExample.kt`、`ios/LoginExample.swift`、`web/login-example.ts` |

## 前置环境

- Node.js >= 20（REST/WebSocket 示例使用内置 `fetch` 与 `WebSocket`；Node 20 需全局 `WebSocket`，Node 22 原生可用）
- 环境变量：
  - `AIM_API_BASE`，默认 `https://api.aim.alsoapp.com`
  - `AIM_WS_URL`，默认 `wss://ws.aim.alsoapp.com:10001`
  - `LOGTO_ACCESS_TOKEN`（换取 AIM Token 用）
  - `AIM_TOKEN`、`AIM_USER_ID`（已有 Token 时可跳过 exchange）
  - `AIM_PEER_ID`（发送目标用户 ID）
  - `DEVICE_ID`、`DEVICE_TYPE`、`DEVICE_NAME`、`PLATFORM`、`OS_VERSION`、`APP_VERSION`

> 测试阶段域名解析到局域网地址；正式发布后切换真实地址。自签 CA 已内嵌在各客户端，自签 CA 场景请使用 App 内置信任链，勿在生产关闭 TLS 校验。

## 运行

```bash
node examples/rest/login-and-send.mjs
node examples/websocket/connect.mjs
```

## 目录

- `rest/`：REST 登录换 Token、发送单聊消息
- `websocket/`：WebSocket 建连、文本心跳、事件接收与重连骨架
- `android/`：Android Kotlin SDK 登录与发送文本（需接入项目真实 AAR）
- `ios/`：iOS Swift SDK 登录与发送文本（需接入项目真实 XCFramework）
- `web/`：Web TypeScript WASM SDK 登录与发送文本（需项目 WASM 产物与打包环境）