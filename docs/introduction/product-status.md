---
title: "AIM 产品总览"
description: "AIM 是一套可自部署的即时通讯产品：移动端（Android / iOS）+ Web 端 + 跨平台 Go SDK + 统一 IM 服务端，支持单聊、群聊、音视频通话、表情包、Reaction、@、位置、阅后即焚、官方账号与系统安全通知。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "PRODUCT_OVERVIEW.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：IMPLEMENTED（功能状态依据代码与既有验收报告；未验证项已显式标注）
> 适用范围：产品、测试、新入职工程师
> 最后更新时间：2026-12-28

## 1. 产品一句话

AIM 是一套可自部署的即时通讯产品：移动端（Android / iOS）+ Web 端 + 跨平台 Go SDK + 统一 IM 服务端，支持单聊、群聊、音视频通话、表情包、Reaction、@、位置、阅后即焚、官方账号与系统安全通知。

## 2. 端与能力边界

| 端 | 定位 | 核心能力 | 明确不做 |
| --- | --- | --- | --- |
| Android | 主客户端（功能最全） | 消息、通讯录、聊天、表情市场/管理、官方账号、群语音视频、二维码、设备管理、隐私设置 | 不使用 Web 端旧图标；不直接依赖 SDK Core 源码 |
| iOS | 主客户端 | 与 Android 对齐的消息/会话/通话/表情/官方账号 | iOS 群聊 @ 输入提醒、官方账号 SwiftUI 仍为 PARTIAL |
| Web | 轻量客户端 | 消息、通讯录、设置（最简）、语音与视频通话、扫码登录 | **不开放**表情市场/管理，只做安装状态同步；不承载 @ 输入提醒等移动端专有能力 |
| SDK Core | 能力中心 | 161 个导出 API、152 项 invoke 注册、事件监听、SQLite 本地持久化 | 不承载平台 UI，不做语言层业务事件重复实现 |

## 3. 功能状态总表

标记含义见 [DOCUMENTATION_STANDARDS.md](../development/coding-standards) 第 3 节。

| 模块 | 状态 | 证据 / 备注 |
| --- | --- | --- |
| Logto 登录 + AIM Token 交换 | IMPLEMENTED | `/auth/logto/exchange`、`/auth/token/refresh`；服务端 `authn.logto` 实测配置 |
| 二维码登录（Web 扫码） | IMPLEMENTED | `/auth/qr/create|poll|cancel`、`/qr/scan|confirm`；有效期 120s，轮询 2000ms |
| 设备管理（单端登录、踢线） | IMPLEMENTED | `/devices*`、`/logout-all`；`multiLogin.policy=1` |
| 好友 / 黑名单 / 申请 | IMPLEMENTED | `/friend/*` 25 个接口 |
| 群组 / 成员 / 禁言 / 申请 | IMPLEMENTED | `/group/*` 43 个接口 |
| 消息收发 / 撤回 / 已读 / 补拉 | IMPLEMENTED | `/msg/*` 18 个接口；seq 为 BIGINT 存储、字符串传输 |
| 会话列表 / 置顶 / 免打扰 | IMPLEMENTED | `/conversation/*` 11 个接口 |
| 文件与对象存储（RustFS/S3） | IMPLEMENTED | `/object/*`；直传与分片上传、预签名 URL |
| 表情包（市场/管理/收藏/最近） | IMPLEMENTED | `/sticker/*` 15 个接口 + `/sticker/file/*path`；素材走对象存储 |
| Reaction | IMPLEMENTED | `/msg/reaction/{add,remove,list}`；本轮仅 Android 侧 UI 调整 |
| @ Mention | PARTIAL | Server 校验/权限/推送与 SDK 结构化 Mention 仍在推进；Web 不做输入提醒 |
| 位置分享 | PARTIAL | 已审计，端到端待验收；不采购商业地图 SDK |
| 单聊 / 群聊音视频（LiveKit） | IMPLEMENTED | `/rtc/*` 21 个接口 + LiveKit webhook + 对账任务；群上限 9 人 |
| 阅后即焚 / 一次性查看 | IMPLEMENTED | `/msg/ephemeral/*` 7 个接口；`im_message_lifecycle*`、`im_view_once_payload` 表 |
| 官方账号平台 | IMPLEMENTED（iOS UI PARTIAL） | `/official/*` 43 个接口；Server/Android/Web 已接入，iOS 页面未编译验证 |
| 内置官方账号（4 个） | IMPLEMENTED | 迁移 `0033`（`oa_aim_team`）、`0035`（security/product/help）；`TestOfficialBuiltinAccounts` PASS |
| AIM 团队系统通知 | IMPLEMENTED | `share.aimTeamUserID=u_aim_team`；`account.*` 16 类事件 |
| 管理员封禁 / 强制下线 | IMPLEMENTED | `/admin/users/*` 6 个接口 |
| 运营统计接口 | IMPLEMENTED（含本轮安全修复） | `/statistics/*` 已挂 `ginAdminAuth` + `ginRequireAdmin` |
| 消息搜索 | IMPLEMENTED（本地 + 服务端） | `/msg/search_msg`；SDK `im.search` |
| 推送（FCM / APNs） | PARTIAL | `/third/fcm_update_token` 已存在；iOS APNs 链路未端到端验证 |
| Web Push | PLANNED | 无实现 |
| 多环境（staging） | PLANNED | 目前只有 local / 生产两套实际运行配置 |

## 4. 非功能现状

| 维度 | 现状 |
| --- | --- |
| 多端一致 | Android 为视觉基准；iOS/Web 逐点移植（见 `docs/business/BUSINESS_FLOWS.md` 附注） |
| 数据保留 | 表情永久；聊天图片/视频/语音/文件默认 15 天；SDK 日志 28 天；头像独立分组保护 |
| 安全 | 全链路 HTTPS/WSS + 自签 CA 内置；管理员接口二次校验；敏感配置只走环境变量 |
| 可观测 | Prometheus（api 12002、grafana 13000）+ 日志上传接口 `/logs/upload` |
| 测试 | Server：8/8 官方账号测试 PASS；Web：vitest 63/63 PASS；Android/iOS 本轮无编译证据（环境阻塞） |

## 5. 相关文档

[PROJECT_OVERVIEW.md](./overview) · [architecture/SYSTEM_ARCHITECTURE.md](../architecture/system-overview) · [business/BUSINESS_FLOWS.md](/architecture/business-flows) · [audit/DOCUMENTATION_GAP_REGISTER.md](../audit/quality/documentation-gap-register)