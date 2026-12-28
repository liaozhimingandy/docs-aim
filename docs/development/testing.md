---
title: "测试"
description: "AIM 四层验证体系：编译、单测、集成/e2e、真机与跨账号；如何如实标注结论"
status: IMPLEMENTED
source:
  repository: docs-aim
  path: "docs/development/testing.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---

# 测试

## 1. 四层验证

```mermaid
flowchart LR
  A[编译通过] --> B[单元测试]
  B --> C[集成 / e2e]
  C --> D[真机 + 跨账号]
```

| 层 | 判据 | 能说明什么 |
| --- | --- | --- |
| 编译 | `go build ./...`、`gradlew assemble`、`xcodebuild`、`npm run build` | 只说明语法与依赖没问题 |
| 单元测试 | `go test`、vitest、XCTest | 局部逻辑正确 |
| 集成 / e2e | 真实 PG/Redis/Kafka、真实 HTTP/WS | 链路打通 |
| 真机 + 跨账号 | 两台设备两个账号互发 | 功能可用 |

**编译成功 ≠ 功能可用；静态检查更不等于通过。**

## 2. 各仓库入口

| 仓库 | 命令 |
| --- | --- |
| `aim-server` | `go test ./pkg/... ./internal/...`、`go test ./test/e2e/...` |
| `chat`（Android） | `.\gradlew test`、`.\gradlew connectedAndroidTest`（需设备/AVD） |
| `chat-ios` | `xcodebuild test`（需 macOS） |
| `aim-web-demo` | `npm test`（vitest）、Playwright 截图回归 |
| `docs-aim` | `npm run validate && npm run build` |

## 3. 必测清单（改动相关时）

| 改动 | 必测 |
| --- | --- |
| 消息链路 | 发送成功/失败重发/重复 client_msg_id/离线补发 |
| 认证 | 新设备登录、被踢、Token 过期刷新、禁用账号 |
| 媒体 | 上传中断、下载 404、缓存断网可读、长按保存 |
| 表情 | 安装、离线可用、动效、气泡无背景 |
| RTC | 单人/群通话、弱网、Token 过期续期 |
| 数据库迁移 | 空库重建 + 存量库升级 |
| 文档站点 | 构建通过、内部链接无死链 |

## 4. 结论标注纪律

交付报告必须区分：已编码 / 已编译 / 自动化测试 / 真机运行 / 跨账号验证，并标 COMPLETE、PARTIAL 或 BLOCKED。不允许把未跑过的测试写成通过。