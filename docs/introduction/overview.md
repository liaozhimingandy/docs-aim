---
title: "AIM 项目总览"
description: "AIM 是一套**独立**的即时通讯产品（不再作为 OpenIM 上游项目开发），由 5 个一等工程 + 1 套基础设施组成。产品语义参考微信 / LINE / iMessage，但协议、数据模型与 UI 均为 AIM 自有实现。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "PROJECT_OVERVIEW.md"
  commit: UNKNOWN
lastVerified: 2026-12-29
---


> 文档状态：IMPLEMENTED（依据真实仓库、`go.mod`、`build.gradle.kts`、workflow、Compose 与配置）
> 适用范围：所有角色；本文是"我在哪个仓库、用什么工具链、当前版本是什么"的权威答案
> 最后更新时间：2026-12-29

## 1. 项目定位

AIM 是一套**独立**的即时通讯产品（不再作为 OpenIM 上游项目开发），由 5 个一等工程 + 1 套基础设施组成。产品语义参考微信 / LINE / iMessage，但协议、数据模型与 UI 均为 AIM 自有实现。

历史来源与许可证归属见 `workspace/aim-server/docs/UPSTREAM_PROVENANCE.md`、`workspace/aim-server/docs/LEGAL_AND_LICENSES.md`，本文不复述。

## 2. 工程清单与真实基线

| 工程 | 职责 | 语言 / 技术栈 | 路径 | 当前分支 @ HEAD |
| --- | --- | --- | --- | --- |
| AIM Server | REST API、WebSocket 网关、消息/会话/群组/好友、官方账号、RTC 信令与 LiveKit Token 签发、对象存储签名 | Go 1.27（module `aim/aim-server`） | `D:\temp\im\workspace\aim-server` | `main` @ `386986a`（dirty：7 个未跟踪 `.env.bak-*`） |
| AIM SDK Core | 跨平台能力核心，输出 Android AAR 与 iOS XCFramework | Go 1.27（module `aim/aim-sdk-core`）+ gomobile 绑定 | `D:\temp\im\workspace\aim-core-sdk` | `feat/official-account` @ `9ec1bc9`（`version/version=v27.1.0-beta`，`AIM_VERSION=27.0.0-beta` 冲突） |
| AIM Android | 客户端 | Kotlin 2.2.10、Jetpack Compose、Material 3、compileSdk 36 / minSdk 24 / targetSdk 34、Java 17 | `D:\temp\im\chat` | `fix/audit-video-http-client` @ `6827e24`（干净；AAR 来源 commit 未记录） |
| AIM iOS | 客户端 | Swift + SwiftUI，XCFramework 集成 | `D:\temp\im\chat-ios` | `feat/v27-quality` @ `b1d6d68`（dirty=10，含未提交官方账号/位置修改） |
| AIM Web | Web 客户端 | React + Vite(rolldown) + TanStack Query + oxlint + vitest | 云主机 `/home/user/aim-web`（本地 `D:\temp\im\aim-web` 为空壳，勿用） | `fix/audit-web-seq-and-session` @ `28853e3`（dirty；WASM build-info 为旧 commit） |
| AIM 基础设施 | PostgreSQL / Redis / Kafka / RustFS / LiveKit / Nginx / Logto 接入 | Docker Compose + 自签 CA | 配置在 `workspace/aim-server/config/`、`docker-compose.yml`；Nginx 与证书在服务器侧 | 不适用 |

> 版本基线（2026-12-29）：Server 最近 Tag `v27.0.3-beta`（describe `v27.0.3-beta-28-g386986a`），但 `AIM_VERSION=27.0.0-beta` 尚未同步；SDK Core Tag/`version/version` 为 `v27.1.0-beta`（`AIM_VERSION=27.0.0-beta` 冲突）；Android `versionName=27.1.0-beta` (3)；iOS `MARKETING_VERSION=27.1`（project.yml）；Web `27.1.0-beta`。**不要自行编造版本号**，完整矩阵与产物哈希见 [版本矩阵](/release/)。

## 3. 关键模块地图（AIM Server）

| 目录 | 职责 |
| --- | --- |
| `internal/api/` | HTTP 路由与 Handler（`router.go` 共 257 条路由：16 个一级业务前缀 + 2 探针；`/msg` 下含 reaction 3、ephemeral 6） |
| `internal/msggateway/` | WebSocket 网关（握手、鉴权、在线状态、多端踢线） |
| `internal/msgtransfer/` | 消息落库与投递 |
| `internal/rpc/{auth,user,friend,group,msg,conversation,third,qr,push}/` | 内部 RPC 服务 |
| `internal/push/`、`internal/officialpush/` | 离线推送与官方账号推送 |
| `pkg/officialaccount/` | 官方账号领域逻辑（审核、限流、广播投递） |
| `pkg/common/storage/database/pg/migrations/` | PostgreSQL 迁移，当前 `0001`–`0036` |
| `internal/tools/cron_task.go` | 定时任务（广播 drain、定时发布、认证过期） |
| `third_party/aim-protocol/` | 与 SDK 共享的协议 DTO |

## 4. 技术约定（必须遵守，违反即为缺陷）

1. AIM 是独立产品，不得重新引入 OpenIM 上游依赖。
2. SDK Core 用 Go；Android 只消费 AAR，iOS 只消费 XCFramework，**移动端工程不得直接依赖 SDK Core 源码或 binding 源码**。
3. `account_id` 只能由服务端校验账户中心凭证后取得，禁止信任客户端传入。
4. `user_id` 是 AIM 内部 UUIDv7 稳定标识；`user_name` 是可选的公开唯一用户名；数字 `aim_id` 已废弃。
5. 消息 seq 在数据库是 `BIGINT`，在 API / JSON / WebSocket 中一律字符串。
6. 新生成的消息/群组/业务 ID 用 UUIDv7，历史 ID 兼容。
7. Redis Key 统一 `aim:{env}:` 前缀做环境隔离。
8. 外部 HTTPS / WSS 统一经 Nginx 终止；内部服务走 HTTP；**10001 固定保留给 AIM 的 WebSocket**，其他服务必须避让。
9. LiveKit 信令与媒体传输必须分开描述；HTTP 反代不等于完整 WebRTC 媒体代理；不得向客户端泄露宿主机真实 IP。
10. 对象存储的持久化 URL 由固定配置生成，不得依赖请求 Host 拼接。
11. PostgreSQL 外部连接必须显式要求 TLS 证书校验（仓库默认 `sslMode: disable` 仅用于本机开发）。
12. local / test / staging / production 配置、数据库、Redis、数据目录不得混用。

## 5. 与其他文档的关系

- 服务边界：[architecture/SERVICE_BOUNDARIES.md](../architecture/service-boundaries)
- 架构决策：[architecture/adr/](/adr/)
- 功能状态：[PRODUCT_OVERVIEW.md](./product-status)
- 构建与 CI：[development/DEVELOPMENT_AND_BUILD.md](../development/build)