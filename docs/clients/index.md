---
title: "客户端总览"
description: "AIM 三端（Android / iOS / Web）的定位、共同约束、各自差异与集成入口"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/clients/index.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 客户端总览

| 端 | 仓库 | 技术栈 | 定位 |
| --- | --- | --- | --- |
| Android | `liaozhimingandy/chat` | Kotlin、Jetpack Compose、Material 3 | 功能最全，视觉基准端 |
| iOS | `liaozhimingandy/chat-ios` | Swift、SwiftUI | 与 Android 功能对齐 |
| Web | `liaozhimingandy/aim-web-demo` | React、Vite、TanStack Query | 只保留消息/通讯录/设置，语音视频通话为核心 |

## 三端共同约束

1. **业务逻辑只在 SDK Core**：客户端不直连后端、不解析 WS 帧、不写协议。
2. **视觉以 Android 为唯一参照**：iOS 与 Web 做逐点移植，不各自设计近似效果。
3. **产物版本一致**：AAR / XCFramework / wasm 必须同一版本，SDK 改动先出 CI 产物再集成。
4. **验证要分层**：编码 / 编译 / 自动化测试 / 真机 / 跨账号验证，不得把编译当成功能可用。

## 视觉基线（Android 定，全端对齐）

| 项 | 规格 |
| --- | --- |
| 页面背景 | `#E9EBEE` |
| 内容区 | `#FFFFFF` |
| 品牌蓝 | `#027AFF` |
| 本人消息 | 蓝色气泡白字，靠右 |
| 对方消息 | 白色气泡深色字，靠左 |
| 头像 | 在气泡外侧；尖角在气泡上沿，圆角完整、尾巴从圆角末端长出 |
| 未读角标 | 头像**右上角**；静音会话只显示红点 |
| 发送状态 | 气泡左侧：发送中显示、失败可重发、成功无指示 |
| 输入法 | 弹出时消息列表整体上移，不遮挡 |
| 长按菜单 | 复制 / 撤回 / 引用；表情消息额外「添加 / 收藏」 |
| 位置消息 | 瓦片地图卡片即气泡，宽度不超气泡，不显示经纬度文本 |

## 各端入口

- [Android 集成](./android/) · [设计系统](./android/design-system)
- [iOS 集成](./ios/) · [与 Android 对齐](./ios/parity)
- [Web 集成](./web/)

## 平台差异（必须知道）

| 能力 | Android | iOS | Web |
| --- | --- | --- | --- |
| 表情市场 / 管理 | 完整 | 完整 | **不开放**，只同步安装状态 |
| 扫码登录 | 移动端扫码 | 移动端扫码 | 被扫码方 |
| 保存到本地 | MediaStore | 相册 | 浏览器下载 |
| RTC | LiveKit Android SDK | LiveKit iOS SDK | LiveKit Web SDK |
| 构建 | Gradle + AAR | Xcode + XCFramework（需 macOS） | Vite + wasm |