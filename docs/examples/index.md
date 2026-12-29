---
title: "完整业务 Demo"
description: "AIM 登录初始化、好友聊天、群聊、消息增强、文件媒体、RTC、官方账号、表情贴纸、多端同步的端到端示例索引（真实接口与协议）"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/bindings/unified/protocol.go"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# 完整业务 Demo

本目录把 **REST API**、**SDK API** 与 **WebSocket 事件** 串成可落地的业务流程。所有路径、方法名、事件名均来自 `aim-server/internal/api/router.go` 与 `aim-core-sdk` 的 golden/统一协议；单个接口的字段表请看 [REST 手册](/api/rest/)，SDK 方法签名请看 [SDK API 参考](/sdk/api-reference)。

## Demo 完整度等级

| 等级 | 含义 |
| --- | --- |
| `VERIFIED` | 已在真实代码或测试环境验证（本轮未新增端到端运行，故本目录没有标 VERIFIED 的业务 Demo） |
| `CODE_REFERENCE` | 依据真实源码/协议编写，未独立运行；curl/协议字段可直接抄用 |
| `ILLUSTRATIVE` | 用于展示调用顺序的示意代码，方法名真实但省略了工程胶水/错误细节 |
| `NOT_VERIFIED` | 依据不足，禁止当作可运行代码 |

> 示例仓库位于文档仓库根目录 [`examples/`](https://github.com/liaozhimingandy/docs-aim/tree/main/examples)，适用 SDK 版本 `v27.1.0-beta`、aim-core-sdk Commit `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`。

## 场景导航

| 场景 | 覆盖能力 | 文档 |
| --- | --- | --- |
| 登录和初始化 | Logto 换 Token、SDK 初始化、连接状态、当前用户 | [登录与初始化](./login.md) |
| 好友聊天 | 搜索、申请、同意、会话、发消息、历史、撤回 | [好友聊天](./friend-chat.md) |
| 群聊 | 建群、邀请、群资料/成员、群消息、@、退群 | [群聊](./group-chat.md) |
| 消息增强 | 引用、Reaction、撤回、已读、阅后即焚 | [消息增强](./message-enhancements.md) |
| 文件和媒体 | 上传授权、表单上传、发送图片/语音/视频、访问地址 | [文件与媒体](./file-media.md) |
| RTC 通话 | 发起/接听、IM 信令、LiveKit Token、挂断、Token 续期、群通话 | [RTC 通话](./rtc-call.md) |
| 官方账号 | 列表、详情、关注、会话、接收消息 | [官方账号](./official-account.md) |
| 表情和贴纸 | 贴纸包、安装、素材地址、发送贴纸消息 | [表情与贴纸](./sticker.md) |
| 多端同步和重连 | 双端消息、断网重连、补拉、去重 | [多端同步与重连](./multi-device-sync.md) |

## 统一约定

- REST 响应包装：`{ "errCode": 0, "errMsg": "", "errDlt": "", "data": { ... } }`；业务错误通常仍返回 HTTP 200，须检查 `errCode`。
- 传统接口鉴权：请求头 `token: <aimToken>`；Logto 换取/刷新接口走各自请求体或 `Authorization`。
- `seq` 字段在响应中为字符串、请求绑定时为数值；发送消息 `send_msg` 的 `content` 是 `any`，文本消息为 JSON 对象/字符串，需与客户端解析约定一致。
- 除特别说明外，业务示例均标记 `CODE_REFERENCE`。

## 示例仓库

- [examples/README.md](https://github.com/liaozhimingandy/docs-aim/blob/main/examples/README.md)
- REST：登录换 Token、发消息流程
- WebSocket：连接、心跳、重连、补拉骨架
- Android / iOS / Web：登录与发送文本的最小调用