---
title: "跨平台功能矩阵"
description: "Server/SDK Core/Android/iOS/Web 功能状态与单测/集成/真机验证证据矩阵"
status: PARTIAL
source:
  repository: aim-docs
  path: "clients/compatibility-matrix.md；五仓库只读核对 2026-12-29"
  commit: ca4ccc66846389b9fe570bc0bf9d12ac533a1be2
lastVerified: 2026-12-29
---

# 跨平台功能矩阵

> 采集日期：2026-12-29。状态只允许：`IMPLEMENTED`（代码与相应验证证据充分）、`PARTIAL`（部分实现/部分验证）、`NOT_IMPLEMENTED`、`NOT_VERIFIED`。**代码入口存在但未构建/未真机/未集成验证的，统一不标 IMPLEMENTED。**
>
> 说明：`单测` 列指本轮是否有可核对且复跑的测试结果；因本轮仅只读采集、未执行各仓库测试，除文档校验外大多为 `NOT_VERIFIED`，不把历史测试报告当作当前通过。

| 功能 | Server | SDK Core | Android | iOS | Web | 单测 | 集成测试 | 真机验证 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 登录认证（Logto/Token/刷新/设备） | IMPLEMENTED（路由/代码） | IMPLEMENTED（API/golden；未复跑） | PARTIAL（Logto 入口/AAR） | PARTIAL（dirty，未编译） | PARTIAL（dirty，未构建） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 消息收发（发送/幂等/补拉/撤回） | IMPLEMENTED（路由/表） | IMPLEMENTED（契约/golden） | PARTIAL（入口存在） | PARTIAL（未编译） | PARTIAL（有修改） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 会话同步（增量/已读/置顶） | IMPLEMENTED | IMPLEMENTED（契约） | PARTIAL | PARTIAL | PARTIAL | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 好友（申请/列表/黑名单） | IMPLEMENTED（22 路由） | IMPLEMENTED（契约） | PARTIAL | PARTIAL | PARTIAL | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 群组（成员/角色/禁言/申请） | IMPLEMENTED（32 路由） | IMPLEMENTED（契约） | PARTIAL | PARTIAL | PARTIAL | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 文件（对象/上传/下载/缓存） | IMPLEMENTED（10 路由） | IMPLEMENTED（契约） | PARTIAL（缓存入口） | PARTIAL | PARTIAL | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| Reaction | IMPLEMENTED（3 路由） | PARTIAL（接口存在，验证未复跑） | PARTIAL（`ReactionRepository` 入口） | PARTIAL（入口待核对） | PARTIAL（有修改） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| @ 提及 | PARTIAL（结构化字段/校验仍有待完成事项） | PARTIAL（Mention 仍在推进） | PARTIAL（输入/展示待完成） | PARTIAL（输入/展示待完成） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| RTC（单聊/群聊/Token 续期） | PARTIAL（路由/配置；网络未验证） | PARTIAL（信令/事件；未端到端） | PARTIAL（入口） | PARTIAL（入口，dirty） | PARTIAL（入口） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 官方账号 | IMPLEMENTED（43 路由/迁移） | IMPLEMENTED（代码/golden；未复跑） | PARTIAL（入口/AAR 未重建） | PARTIAL（`Features/Official/` **未提交**） | PARTIAL（`features/official/` **未跟踪**） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 阅后即焚 | PARTIAL（6 路由/5 表；端到端未验证） | PARTIAL（生命周期仍有推进项） | PARTIAL（入口） | PARTIAL（入口） | PARTIAL（入口） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 位置 | NOT_VERIFIED（依赖消息内容，无独立位置服务证据） | PARTIAL（位置消息/地图回调入口） | PARTIAL（位置界面入口） | PARTIAL（`StaticMapPreview.swift` **未跟踪**） | PARTIAL（`LocationMap.tsx` **未跟踪**） | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |
| 多端同步 | IMPLEMENTED（WS/增量/离线补拉代码） | PARTIAL（契约与实现入口；未复跑） | PARTIAL | PARTIAL | PARTIAL | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED |

## 证据说明

- **Server**：以 `internal/api/router.go`（257 条）、迁移（36 文件/静态 59 表）、`apiresp` 与 handler 代码为证据；本轮未重新编译/测试。
- **SDK Core**：`aim-core-sdk` @ `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`，golden 165/152；`p7b_compat_test.go` 仍断言 161（已知冲突）；部分能力（Mention/生命周期）代码仍在推进。
- **Android**：`chat` @ `6827e24fee531ea2f6c24123ef88cf77fbe26992` 干净；有 AAR 与关键代码入口；未重新构建/单测/AVD/真机。
- **iOS**：`chat-ios` @ `b1d6d68e4a57620615a2d345e18c027a56e7aa05` **dirty=10**；官方账号与位置预览为未提交修改；未 Xcode 编译。
- **Web**：`aim-web` @ `28853e3759ba357f24efd03da1acec12d54100ee` **dirty**；官方账号/位置/测试等含未提交文件；WASM build-info 指向旧 commit 且 dirty。
- **RTC**：当前 LiveKit 配置为私网 `node_ip`、`use_external_ip:false`、未发现 TURN；真实 IP 隐藏、TURN 回退与跨网络媒体均为 `NOT_VERIFIED`。
