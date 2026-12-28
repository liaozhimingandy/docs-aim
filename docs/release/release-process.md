---
title: "发布流程"
description: "从自检到产物分发再到上线的完整发布路径，以及不可回滚点的处理"
status: PARTIAL
source:
  repository: docs-aim
  path: "docs/release/release-process.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 发布流程

## 1. 总览

```mermaid
flowchart LR
  A[本地自检] --> B[推送分支]
  B --> C[GitHub Actions 构建]
  C --> D[产物：AAR / XCFramework / wasm / 镜像]
  D --> E[集成到客户端 / 部署服务端]
  E --> F[验证：登录 / 消息 / 媒体 / 通话]
  F --> G[打标签]
```

## 2. 分仓发布

| 仓库 | 产物 | 消费方 |
| --- | --- | --- |
| `aim-sdk-core` | AAR、XCFramework、wasm | Android / iOS / Web |
| `aim-server` | 容器镜像 | 部署环境 |
| `chat` | APK | 测试 / 内测分发 |
| `chat-ios` | IPA / TestFlight | 测试 |
| `aim-web-demo` | 静态资源 | Web 站点（`base_url=/chat/`） |
| `docs-aim` | 静态站点 | 内部文档站点 |

## 3. 顺序要求

1. **先服务端、后客户端**：新协议必须服务端先兼容旧客户端。
2. **SDK 先出产物**：三端集成必须用同一版本产物。
3. **迁移先跑通**：破坏性迁移按「新列 → 双写 → 切读 → 删旧列」分步，不要一步到位。

## 4. 不可回滚点

| 操作 | 可否回滚 |
| --- | --- |
| 镜像回退 | 可以 |
| 新增迁移 | 不可以（只能前向修复） |
| Token 密钥变更 | 不可以（所有已签发 Token 失效） |
| 删除旧列 / 旧表 | 不可以（先确认无读依赖） |

## 5. 发布后验证

| 项 | 判据 |
| --- | --- |
| 探针 | `/healthz`、`/readyz` 正常 |
| 登录 | 新设备可登录，旧设备被正确踢下线 |
| 消息 | 跨账号互发，seq 连续 |
| 媒体 | 上传下载、断网后可看缓存 |
| 通话 | 单呼 + 群呼，退出后状态收敛 |