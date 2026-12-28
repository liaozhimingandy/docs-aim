---
title: "文件、媒体与表情"
description: "SDK 侧上传下载、媒体缓存策略、表情包的目录与状态同步、离线可用性约束"
status: IMPLEMENTED
source:
  repository: aim-sdk-core
  path: "aim_sdk/（file、sticker）、storage/"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 文件、媒体与表情

## 1. 上传

```mermaid
sequenceDiagram
  participant SDK as SDK Core
  participant SRV as aim-server
  participant S3 as RustFS
  SDK->>SRV: /third/* 取上传凭证或预签名地址
  SRV-->>SDK: 凭证 + 对象键
  SDK->>S3: 直传对象（不经服务端中转）
  SDK->>SRV: /msg/send_msg 携带对象地址、大小、哈希
```

- 上传中断、对象不存在（404）、无权限（403）都必须返回**明确错误码**，不允许产出半成品消息。
- 头像、表情、聊天媒体分属不同**对象分组**：头像长期保留，聊天媒体默认 15 天。

## 2. 下载与本地缓存

| 规则 | 说明 |
| --- | --- |
| 首次查看落盘 | 图片 / 视频 / 语音 / 附件首次打开后写入本地磁盘缓存，断网可再看 |
| 缓存键 | 用**稳定对象地址**，不要用预签名 URL（会过期导致缓存失效） |
| 长按保存 | 保存到系统相册/下载目录，走平台权限 |
| 视频 | 展示封面（等比自适应），点击全屏播放，不做弹窗播放 |

## 3. 表情包（Sticker）

| 规则 | 说明 |
| --- | --- |
| 存储 | 素材**只在对象存储**，服务端二进制不内嵌图片 |
| 服务端职责 | 只做业务管理（目录、安装、收藏、最近使用） |
| 安装包 | 安装时预下载全部素材 + 目录元数据一起落盘 |
| 淘汰 | 已安装表情的素材不参与常规缓存淘汰 |
| 动效 | 保持原始动图动效，不降级为静态首帧 |
| 消息气泡 | 表情消息气泡**无背景色**，按原图比例展示 |
| 跨端 | Android / iOS 同步安装状态；Web 只同步状态，不开放表情市场与管理 |

## 4. 接口与能力入口

| 能力 | 位置 |
| --- | --- |
| 目录/分页/搜索 | `/sticker/packs`、`/sticker/pack/detail`、`/sticker/updates` |
| 用户状态 | 安装、卸载、收藏、最近使用（`im_sticker_user_pack`、`im_sticker_favorite`、`im_sticker_recent`） |
| 素材地址 | 服务端签名后的对象地址，禁止客户端自行拼 URL |

## 5. 注意

1. 不要用文件系统时间戳判断缓存新旧，用对象地址 + 元数据。
2. 表情动图较大，预下载要限并发并给进度。
3. 清理任务按分组执行，客户端不要假设"永远不会被删"——头像除外。