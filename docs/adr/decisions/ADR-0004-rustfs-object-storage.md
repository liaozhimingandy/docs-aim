---
title: "ADR-0004：RustFS / S3 对象存储与 URL 生成"
description: "状态：已接受 - 日期：2026-12-28 - 决策归属：Server / 基础设施"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/adr/ADR-0004-rustfs-object-storage.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：已接受
- 日期：2026-12-28
- 决策归属：Server / 基础设施

## 背景与问题

聊天媒体（图片、视频、语音、文件）与表情素材体量大，不能存服务器本地磁盘：不利于扩容、备份与换机；同时历史实现把本地路径写进了数据库，迁移困难。

## 决策

1. 唯一对象存储走**标准 S3 协议**，当前部署 RustFS；换服务只改配置。
2. bucket 固定 `aim`，**不随入口域名变化**；域名由代理层消化。
3. 服务端二进制**只内嵌素材清单**，图片一律走对象存储。
4. 客户端只拿**预签名 URL**，不经过服务端中转大流量；持久化 URL 由 `object-storage.publicEndpoint` 生成，**不得用请求 Host 拼接**。
5. `forcePathStyle: true`（RustFS/Ceph 类不支持 virtual-host 风格）；`publicRead: false`（禁止匿名读桶）。
6. 保留策略：聊天媒体 15 天、SDK 日志 28 天、表情与头像永久（分组层面排除清理）。
7. 历史相对路径链接 302 兼容；对象缺失返回 410。

## 选择原因

- 自建可控（不绑商业云），协议标准可替换。
- 预签名直传避免服务端带宽瓶颈。
- 固定 publicEndpoint 保证"换域名不改历史数据"。

## 考虑过的替代方案

| 方案 | 否决原因 |
| --- | --- |
| 本地磁盘存储 | 无法水平扩展，备份/迁移痛苦 |
| 云厂商专有 SDK | 锁定厂商，自建环境不可用 |
| 用请求 Host 拼 URL | 反代/多域名下产生不可用链接（已踩坑） |

## 优缺点

- 优点：可替换、可扩容、URL 稳定、客户端带宽直连。
- 缺点：依赖对象存储可用性；需自行管理签名与清理任务；历史 DB 字段（`file_path`、`thumbnail_path`、`im_sticker_object_migration`）尚未清理。

## 实施状态

IMPLEMENTED。证据：`config/object-storage.yml`、`/object/*`（含 `avatar_upload`、`access_url`）、`/sticker/file/*path`、自签 CA 下客户端信任 `file.aim.alsoapp.com`。

## 后续调整条件

需要 CDN 或多区域分发时新增 ADR；清理历史本地字段需单独立项（涉及迁移与兼容，不在文档轮次内做）。