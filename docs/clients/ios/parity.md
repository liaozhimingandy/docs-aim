---
title: "与 Android 的功能对齐"
description: "iOS 与 Android 的功能/状态对照，明确未提交与未验证项"
status: PARTIAL
source:
  repository: chat-ios
  path: "project.yml、ChatIOS/；只读核对"
  commit: b1d6d68e4a57620615a2d345e18c027a56e7aa05
lastVerified: 2026-12-29
---

# 与 Android 的功能对齐

> 对照基线：Android `chat` @ `6827e24fee531ea2f6c24123ef88cf77fbe26992`（干净）与 iOS `chat-ios` @ `b1d6d68e4a57620615a2d345e18c027a56e7aa05`（dirty=10）。**iOS 未提交修改不计入已发布能力**；本轮未构建任一端。

## 1. 状态对照

| 功能 | Android 证据 | iOS 证据 | 对齐结论 |
| --- | --- | --- | --- |
| 登录认证 | `AimAuthApi.kt` 入口 | `AIMSDKBackend` 入口（有未提交修改） | PARTIAL（均未本轮真机） |
| 消息气泡/长按菜单 | Compose 实现 | `MessageRow.swift`（未提交修改） | PARTIAL（iOS 修改未提交） |
| 引用/Reaction/搜索 | `MessageRepository.kt`、`ReactionRepository.kt`、`SearchScreen.kt` | 基础实现存在；部分未核对 | PARTIAL |
| 群组/RTC | 入口存在 | 入口存在 | PARTIAL；RTC 网络端到端未验证 |
| 官方账号 | 入口存在 + 历史验证记录 | `Features/Official/`、`OfficialStore.swift` 为**未跟踪目录/文件** | iOS NOT_VERIFIED（未提交） |
| 位置/静态地图 | 位置消息入口 | `StaticMapPreview.swift` 未跟踪 | iOS NOT_VERIFIED（未提交） |
| 视觉规范 | `#E9EBEE/#FFFFFF/#027AFF`、气泡尖角 | 已对齐实现记录；本轮未构建截图核对 | PARTIAL |
| 表情 | 气泡无背景、离线缓存等实现 | 已有表情接入记录 | PARTIAL |

## 2. 结论

1. 不能再用旧文档的“iOS 官方账号 BLOCKED”描述当前工作区；应写“存在未提交代码入口，发布/验证状态 NOT_VERIFIED”。
2. 不能把 Android 已实现直接推断 iOS 已对齐；待 iOS 维护者提交代码并完成 Xcode 构建/真机后再更新状态。
