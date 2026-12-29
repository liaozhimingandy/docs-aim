---
title: "Android 设计系统与交互"
description: "AIM Android 视觉规范、消息渲染与当前代码能力入口（含未验证层级标注）"
status: PARTIAL
source:
  repository: chat
  path: "feature/、core/aim-sdk/；只读核对"
  commit: 6827e24fee531ea2f6c24123ef88cf77fbe26992
lastVerified: 2026-12-29
---

# Android 设计系统与交互

> 旧版本把 Logto 登录、Reaction、引用、搜索、视频等描述为缺失，已按当前仓库代码入口更新；但“代码入口存在”不等于功能已完成或已验证，因此逐项标注证据层级。采集 Commit `6827e24fee531ea2f6c24123ef88cf77fbe26992`，本轮未构建/真机。

## 1. 视觉基线

| 项 | 规范 |
| --- | --- |
| 页面背景 | `#E9EBEE` |
| 内容区/卡片 | `#FFFFFF` |
| 品牌蓝 | `#027AFF` |
| 本人气泡 | 蓝色气泡白字、靠右，头像在气泡外侧 |
| 对方气泡 | 白色气泡深色字、靠左，尖角上沿且保留圆角 |
| 未读角标 | 头像右上角；静音会话只显示红点 |
| 底栏图标 | 可改色 SVG，适配主题/选中态 |
| 深色模式 | 所有消息类型适配 |

## 2. 消息与输入交互

- 输入框弹起时消息列表上移到输入法上方；无手动刷新时不显示刷新图标，后台刷新。
- 长按菜单统一：复制、撤回、引用；表情包另有添加/收藏。发送状态显示在气泡左侧：发送中显示、失败可重发、成功后无指示。
- 图片/视频按微信观感等比自适应，视频显示封面，点击全屏播放；图片/视频/附件首次查看落本地磁盘缓存，长按可保存到公共目录。
- 位置消息点击「+」→ 位置：自动定位 → 确认界面 → 发送；可搜索/拖拽选点，跳转手机地图导航，不依赖商业地图 SDK。
- 群聊昵称层级：备注 > 群昵称 > 用户昵称；@ 输入与展示需跨端一致（当前 @ 跨端仍有待完成事项）。

## 3. 能力入口与证据层级（2026-12-29）

| 能力 | 代码入口（只读核对） | 流程实现 | 单测 | 集成/真机 | 结论 |
| --- | --- | --- | --- | --- | --- |
| Logto 登录 / Token 刷新 | `AimAuthApi.kt`（exchange/refresh 路径） | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| AAR 接入 | `core/aim-sdk/libs/aim-sdk-release.aar` | 已接入 | 不适用 | NOT_VERIFIED | PARTIAL（来源 commit 未记录） |
| 消息引用 | `MessageRepository.kt` 的 `sendQuote` 路径 | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| Reaction | `ReactionRepository.kt` | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| 消息搜索 | `MessageRepository.kt` 搜索函数、`SearchScreen.kt` | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| 视频/HTTP 客户端 | 当前分支 `fix/audit-video-http-client`；代码入口存在 | 存在修复分支 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| 群组功能 | 群相关 feature/SDK 调用存在 | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| 官方账号 | SDK/页面入口存在（历史构建与 AAR 已验证记录） | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL（本轮未重建/真机） |
| 位置地图 | 位置消息与地图界面入口 | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| 文件与媒体 | 图片/视频/附件缓存与保存实现 | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| 设置与黑名单 | 设置/黑名单界面与 API 入口 | 存在入口 | NOT_VERIFIED | NOT_VERIFIED | PARTIAL |
| Reaction / 引用 / 搜索旧“缺失”结论 | — | — | — | — | **已撤销**：当前已有代码入口，不再写为未实现 |

> 未验证层级统一标 `NOT_VERIFIED`：本轮未执行 Android Gradle 构建、单元测试、AVD 或真机。

## 4. 相关文档

[Android 集成指南](./) · [跨平台功能矩阵](/clients/compatibility-matrix) · [SDK API 参考](/sdk/api-reference)
