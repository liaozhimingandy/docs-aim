---
title: "对象存储与文件架构"
description: "对象存储（RustFS/S3）、桶与域名解耦、对象保留分组与 URL 生成规则"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/STORAGE_ARCHITECTURE.md"
  commit: UNKNOWN
lastVerified: 2026-12-29
---


> 文档状态：IMPLEMENTED（配置来自 `config/object-storage.yml`，端点来自 `/object`、`/sticker/file/*path`）
> 适用范围：上传下载开发、存储容量规划、迁移对象存储
> 最后更新时间：2026-12-28

## 1. 设计原则

1. 唯一对象存储实现走**标准 S3 协议**，当前部署为 RustFS；更换实现只改配置。
2. bucket 固定为 `aim`，**不随入口域名变化**；域名由代理层消化。
3. 持久化 URL 由 `object-storage.publicEndpoint` 生成，**不得用请求 Host 拼接**。
4. 服务端二进制只内嵌素材元数据（清单），图片一律走对象存储。
5. 历史相对路径链接保留 302 兼容；对象确实缺失返回 410，而不是 500。

## 2. 配置（真实值）

```yaml
provider: s3
endpoint: http://localhost:10005          # 服务端访问（内部）
publicEndpoint: http://localhost:10005    # 客户端预签名 URL 使用（生产为 https://file.aim.alsoapp.com）
region: us-east-1
bucket: aim
accessKeyID: root
secretAccessKey: ""                       # 只从 AIMENV_OBJECT_STORAGE_SECRETACCESSKEY 注入，缺失启动失败
forcePathStyle: true                      # RustFS/Ceph 类需 path-style
publicRead: false
```

## 3. 端点清单

| 端点 | 用途 |
| --- | --- |
| `POST /object/part_limit`、`/part_size` | 分片上限与分片大小 |
| `POST /object/initiate_multipart_upload`、`/complete_multipart_upload` | 分片上传（大文件） |
| `POST /object/initiate_form_data`、`/complete_form_data` | 表单直传（小文件/图片） |
| `POST /object/auth_sign` | 取签名凭证 |
| `POST /object/access_url` | 取对象访问 URL（预签名） |
| `POST /object/avatar_upload` | 头像上传（独立分组） |
| `GET /object/*name` | 对象读取（catch-all；**不能带尾斜杠**，否则 500） |
| `GET /sticker/file/*path` | 表情素材读取（catch-all，同上） |

> REST 路径风格约定：**不加尾斜杠**，保持 gin 默认 `RedirectTrailingSlash` 行为。这是已定决策，不要推动改为 Django 风格。

## 4. 分组与保留策略

| 分组 | 内容 | 保留 |
| --- | --- | --- |
| 头像分组 | 用户头像 / 官方账号头像 | **永久**（清理任务在分组层面排除） |
| 聊天媒体分组 | 图片、视频、语音、普通文件 | 默认 **15 天** |
| Sticker 分组 | 表情包素材 | **永久** |
| 日志分组 | SDK 日志 | **28 天** |

清理任务在**分组层**排除长期保留资源，不依赖 `face_url` 引用反查兜底；空分组也要纳入清理，避免残留目录。

## 5. 上传下载流程

见 [DATA_FLOW.md](./business-flows) 第 4 节。关键点：

- 客户端只拿**预签名 URL**，不经服务端中转大流量。
- 视频需上传封面并携带宽高，客户端等比自适应；图片同理。
- 首次查看后客户端**必须落本地磁盘缓存**（缓存键用稳定对象地址，不用预签名 URL），支持断网查看与长按保存。
- 表情包需**预下载已安装包素材**并保持动图动效，离线可用。

## 6. 兼容与迁移

| 场景 | 做法 |
| --- | --- |
| 历史本地文件路径 | 302 重定向到对象地址 |
| 对象已删除/过期 | 返回 410，客户端显示占位图 |
| 切换对象存储厂商 | 改 `endpoint`/`publicEndpoint`/AK/SK；对象名不变 |
| 数据库中的本地字段 | `file_path`、`thumbnail_path`、`im_sticker_object_migration` 属历史残留，审计后清理（未在本轮执行） |

## 7. 容量与成本注意

- 15 天保留意味着媒体容量 ≈ 峰值日上传量 × 15，需按此规划 RustFS 磁盘。
- 头像与表情不参与过期清理，增长为净增长，需单独监控。
- `publicRead: false`：任何直链都必须带签名，禁止开放匿名读桶。

## 8. 相关文档

[../deployment/COMPOSE_AND_INFRA.md](../deployment/docker) · [../api/REST_API_CORE.md](../api/rest/core) · [adr/ADR-0004-rustfs-object-storage.md](../adr/decisions/ADR-0004-rustfs-object-storage)
