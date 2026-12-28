---
title: "RustFS 对象存储"
description: "AIM 的媒体与表情只存在对象存储：桶名固定、分组决定保留期、客户端直传、域名与桶解耦"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "pkg/common/storage/object/、config/object-storage.yml、docs/OBJECT_STORAGE.md"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# RustFS 对象存储

## 1. 硬约束

| 约束 | 说明 |
| --- | --- |
| 桶名固定 | 绑定项目名 `aim`，**不随入口域名变化** |
| 域名解耦 | 对外域名（`file.aim.alsoapp.com`）由代理层消化，桶名不动 |
| 客户端直传 | 服务端只签凭证，不中转文件字节 |
| 不落本地盘 | 服务端二进制不内嵌图片，不使用服务器本地文件目录 |
| 分组决定保留期 | 头像长期保留；聊天媒体默认 15 天；表情永久 |

## 2. 对象分组

| 分组 | 保留策略 |
| --- | --- |
| 头像 | 长期保留，清理任务在分组层面排除 |
| 表情（sticker） | 永久 |
| 聊天图片 / 视频 / 语音 / 文件 / 封面 | `fileExpireTime` 默认 15 天 |
| SDK 日志 | 默认 28 天（`retainChatRecords` 相关配置） |

## 3. 访问方式

```mermaid
sequenceDiagram
  participant C as 客户端
  participant SRV as aim-server
  participant S3 as RustFS
  C->>SRV: /third/* 取上传凭证
  SRV-->>C: 预签名地址 + 对象键
  C->>S3: PUT 直传
  C->>SRV: 发送消息（携带对象键/地址/大小/哈希）
  C->>SRV: 取下载地址
  SRV-->>C: 预签名 GET（非公开读时）
  C->>S3: GET
```

- 客户端**不要自己拼对象 URL**，用服务端签发的地址。
- 缓存键用稳定对象地址，不用预签名 URL（会过期）。

## 4. 兼容与迁移

| 场景 | 处理 |
| --- | --- |
| 历史相对路径 | 服务端返回 302 跳到对象真实地址 |
| 对象已删除 | 返回 410，客户端显示"文件已过期" |
| 表情本地路径字段 | `im_sticker_object_migration` 记录迁移，审计后清理本地路径字段 |
| 换存储实现 | 只要 S3 兼容，改端点即可，业务不感知 |

## 5. 常见故障

| 现象 | 原因 |
| --- | --- |
| 上传 403 | 凭证过期 / Key 无权限 |
| 下载 404 | 对象不存在或已过保留期 |
| 上传成功但消息打不开 | 消息里存了预签名地址而非对象键 |
| 头像被清理 | 清理任务未按分组排除，属配置错误 |