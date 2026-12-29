---
title: "SDK Core API 参考（契约与边界）"
description: "SDK Core 能力边界、165 个公开 API/152 个 invoke registry 口径、认证/消息/文件/RTC/官方账号/生命周期说明"
status: PARTIAL
source:
  repository: aim-core-sdk
  path: "aim_sdk/testdata/p7b_public_api.golden.txt、p7b_invoke_registry.golden.txt"
  commit: 9ec1bc947a408ab4bcb35f92c3b75757c5763aa1
lastVerified: 2026-12-29
---

# SDK Core API 参考（契约与边界）

> 口径：`aim-core-sdk` 当前 Commit `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`；public API golden **165** 行，invoke registry golden **152** 行；兼容测试中的 161 为已知过期断言。完整签名以 golden 与 Go 包导出为准，本页不逐条复制 165 个签名。

## 1. 导出契约总览

| 项 | 数量/值 | 说明 |
| --- | --- | --- |
| Public API golden | 165 | 对外稳定 API 集合；变更需评审并更新 golden |
| Invoke registry golden | 152 | 桥接层可调用注册表 |
| 兼容测试断言 | 161 | `p7b_compat_test.go` 仍为旧值，可能失败；不在文档中掩盖 |
| 事件协议 | `aim.v1` | 统一协议事件名；SDK 本地常量可能无 `rtc.` 前缀 |

## 2. 能力域

| 域 | 代表能力 | 说明 |
| --- | --- | --- |
| 认证 | Logto exchange、token refresh、设备/会话、登出 | token 不落日志；刷新失败回登录 |
| 消息 | 发送（clientMsgID 幂等）、补拉（seq 字符串）、搜索、引用、撤回、已读 | 本地 SQLite 持久化；离线和多端同步按 seq |
| 会话 | 列表、置顶/免打扰、未读、增量同步 | 排序由服务端语义 + 本地缓存一致化 |
| 好友/群 | 申请、列表、成员、禁言、申请处理 | 变更通过事件驱动刷新 |
| 文件 | 对象上传/下载、头像、媒体缓存 | 预签名 URL + 稳定对象地址作缓存键 |
| Reaction / Mention | 消息表情回应、@ 结构 | Reaction 范围以服务端/Android 实现为准；@ 跨端未全验证 |
| RTC | 单聊/群聊信令、Token 续期事件、媒体控制抽象 | 媒体由平台原生 LiveKit SDK 完成；网络未全验证 |
| 官方账号 | 列表/详情/关注/内容/广播/成员/审核 | 代码与 golden 已核对；客户端接线未全验证 |
| 阅后即焚 | 策略、已读、一次性查看、状态 | Server 表/接口存在；端到端销毁未验证 |
| 位置 | 位置消息内容与地图回调 | 不依赖商业地图授权；各端仅代码入口/部分未提交 |

## 3. 事件映射（易错）

| SDK 本地常量 | 统一协议/线缆事件名 | 说明 |
| --- | --- | --- |
| `group.token.expiring` | `rtc.group.token.expiring` | 群通话 Token 即将过期；换 Token 并重连媒体 |
| `group.call.*` | `rtc.group.call.*` | 群通话业务事件 |
| `media.*` | `rtc.group.media.*` | 群通话媒体事件 |
| `call.*` / `media.*` / `token.expiring` | `rtc.call.*` / `rtc.media.*` / `rtc.token.expiring` | 单聊通话 |

事件触发、字段与验证程度见 [事件目录](/api/events)。

## 4. 各端消费方式

| 端 | 产物 | 约束 |
| --- | --- | --- |
| Android | AAR | 禁止直接引用 SDK Core 源码；禁止本地打包 AAR 做集成验证 |
| iOS | XCFramework | 通过 XcodeGen 工程链接；Cell/XCFramework 版本需可追溯 |
| Web | WASM + build-info | 当前 build-info 旧 commit，需重新构建同步 |
| RTC | 平台原生 LiveKit SDK | 不在 SDK Core 内实现编解码 |

## 5. 相关文档

[SDK 架构](./architecture) · [构建](./build) · [RTC 与官方账号](./rtc-official-account) · [错误码](/api/errors)
