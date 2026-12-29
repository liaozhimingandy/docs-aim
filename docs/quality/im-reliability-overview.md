---
title: AIM 即时通讯可靠性审计总览
---

# AIM 即时通讯核心可靠性、代码质量与用户体验深度审计

> 审计日期：2026-12-29（Asia/Shanghai）  
> 最终状态：**AIM_IM_RELIABILITY_AUDIT_PARTIAL**  
> 结论口径：只把实际执行的命令、真实返回码、实际阅读的源码和可复现的单测结果作为证据；未接入隔离环境完成的端到端、负载、弱网、故障注入、多设备与长稳测试全部标记 `NOT_EXECUTED` / `NOT_MEASURED` / `NOT_VERIFIED`。

## 执行摘要

### 最终结论

本轮完成了对 `aim-server`、`aim-core-sdk`、Android `chat`、iOS `chat-ios`、Web `aim-web` 的基线盘点、核心消息链路静态审计、服务端与 SDK 的 8 项代码修复，以及可执行的单元/静态回归检查。

**不能判定为 COMPLETE**：当前机器没有可确认隔离的 AIM Server 运行环境（PostgreSQL/Redis/Kafka/对象存储/LiveKit），Docker 不可用，移动端缺少可运行构建/测试环境（Android Gradle 受 C 盘空间与依赖状态限制未运行；iOS 无 Xcode）。因此基础双账号聊天、弱网、进程/服务故障、多设备同步、长时间稳定性与跨端端到端一致性尚未进行真实执行，不能以单测或静态检查替代。

### 当前成熟度判断

| 维度 | 判断 | 说明 |
| --- | --- | --- |
| 服务端核心消息与权限代码 | 已做静态审计 + 修复 + 单测回归 | `go test -count=1 ./...` 通过（43 个包 `ok`，无 `FAIL`）；定向 `go vet` 通过 |
| SDK Core 消息核心 | 已做静态审计 + 修复 + 单测回归 | 消息/网络/事件/核心包定向单测与 `go vet` 通过；受 32 位 MinGW 阻塞，CGO 包全量测试与 `-race` NOT_VERIFIED |
| Android 客户端 | 仅静态审计 | 未运行 Gradle/单测/Compose 测试，NOT_VERIFIED |
| iOS 客户端 | 仅静态审计 | 无 Xcode，未运行 Swift 编译/单测，NOT_VERIFIED；工作区原有 10 项未提交改动全程未触碰 |
| Web 客户端 | 已运行类型检查、单测、lint | `tsc -b` 通过；14 个测试文件 62 个单测通过；oxlint 0 errors / 78 warnings；未运行浏览器 E2E/WASM 真实链路 |
| 端到端可靠性与故障注入 | 未执行 | 无隔离服务器测试环境，全部 NOT_EXECUTED |

### 最严重的风险

1. **已修复（P0）** 服务端消息读取/已读接口曾直接信任请求体 `userID`，已登录用户可伪造他人身份拉取消息或改写已读位；网关同步补齐连接身份覆盖。
2. **已修复（P0）** 服务端 `SuperGroup` 发送校验分支提前 `return nil`，绕过群成员、禁言与 @ 校验，非成员/被禁言者可能向超级群写入消息。
3. **已修复（P1）** 服务端已读接口未校验 `hasReadSeq` 上界，单聊已读路径按超大区间构造切片可触发 OOM/CPU 打满；`MarkMsgsAsRead` 盲信列表最后一个元素。
4. **已修复（P1）** 服务端推送与已读持久化失败被忽略，存在“数据库成功但推送失败静默丢通知”“已读位置丢失”隐患。
5. **已修复（P1）** SDK 缺失 Seq 列表先展开整个区间后裁剪，大间隙可将 SDK 内存打满；Quote 消息未找到时存在 nil 解引用 panic；网络超时回查本地消息忽略 DB 错误存在 nil 解引用。
6. **仍存在（P1）** 网关 `SendSignalMessage` 仍向 `SendMsg` 传 `nil` 请求；SDK `SendMessage` 入队成功返回 `nil, nil`；本地历史排序以 `send_time` 优先可能造成乱序展示；`MarkConversationAsRead` 对合法但巨大的未读区间仍按区间枚举。

### 已修复的问题（本轮）

| 编号 | 概要 | 仓库 | 修复 Commit | 回归状态 |
| --- | --- | --- | --- | --- |
| AIM-IM-001 | 消息拉取/已读接口身份越权（P0） | aim-server | `9f9e510` | 单测 + 全量 `go test ./...` 通过；真实 WS 端到端 NOT_EXECUTED |
| AIM-IM-002 | SuperGroup 发送校验绕过（P0） | aim-server | `9f9e510` | 编译/全量单测通过；超级群业务链路专项测试 NOT_EXECUTED |
| AIM-IM-003 | 已读 Seq 上界缺失 / 乱序取最大错误（P1） | aim-server | `9f9e510` | 单测通过 |
| AIM-IM-004 | 推送与已读持久化错误被吞（P1） | aim-server | `9f9e510` | 编译/全量单测通过；Kafka 重试链路专项测试 NOT_EXECUTED |
| AIM-IM-005 | Redis 已读缓存写 DB 后未失效（P1） | aim-server | `9f9e510` | 全量单测通过；缓存一致性端到端 NOT_EXECUTED |
| AIM-IM-006 | SDK 缺失 Seq 列表内存放大（P1） | aim-core-sdk | `527b3e0` | 新增边界单测 + 定向包单测通过 |
| AIM-IM-007 | SDK Quote/超时回查 nil 解引用（P1） | aim-core-sdk | `527b3e0` | 编译 + 定向包单测通过 |
| AIM-IM-008 | SDK 补拉新会话不触发 UI 变更事件（P1） | aim-core-sdk | `527b3e0` | 编译 + 定向包单测通过；事件端到端 NOT_EXECUTED |

### 尚未修复的问题

- P1：`SendSignalMessage` 使用 `MsgClient.SendMsg(ctx, nil)`（1004 信令消息必失败）。
- P1：`MarkConversationAsRead` 对合法的超大未读数区间仍按 `[hasReadSeq+1, req.HasReadSeq]` 枚举。
- P1：`SetUserReadSeq` 仅更新 Redis，已读位置依赖异步 `SetHasReadSeqToDB`，缓存丢失时存在回退窗口。
- P1：SDK `SendMessage` / `SendMessageNotOss` 入队后返回 `nil, nil`；`batchInsertMessageList` 回退失败后可能吞错。
- P2：SDK `NewMsgList.Less` 仅按 `SendTime` 排序、本地历史查询 `send_time` 优先于 `seq`；重复己方消息 `[SEQ_DUP]` 处理会产生 deleted 记录；媒体上传失败未清理临时文件。
- P2：Android `AimSdkEventAdapter` `SharedFlow` 有界 256 且溢出策略 SUSPEND，慢 UI 可能反压 Go 事件采集协程；iOS `AIMEventHub` AsyncStream 默认无界缓冲。
- P2：Web 仍有 78 条 oxlint warning（含 React refs 在 render 期访问警告）；Web 工作区包含其他任务脏改动，本轮未覆盖。

完整列表与复现/根因/修复记录见 [已知问题清单](./im-known-issues.md)。

### 不能验证的项目

- 双账号真实登录、加好友、单聊/群聊消息端到端收发与数据库最终核对。
- 10 条/秒、20 条/秒、50 用户、10 群、10,000 条历史、100 会话等并发/压力测试。
- 高延迟、丢包、断网、网络切换、DNS/握手超时、ACK 丢失、上传/下载中断等弱网注入。
- Android/iOS 进程终止、Web 刷新、服务端/WS/Redis/Kafka/DB/对象存储故障恢复。
- Android + Web / Android + iOS 多设备同步、撤回/已读/删除会话同步。
- 30 分钟及以上长时间稳定性、CPU/内存/Goroutine/DB 连接池/Kafka Lag 指标。
- 真实消息一致性四方对账（发送端、服务端 DB、接收端收到、接收端本地持久化）。

### 执行证据索引

| 验证项 | 结果 | 日志/位置 |
| --- | --- | --- |
| 服务端全量单测 | `exit 0`；43 个包 `ok`，0 个 `FAIL` | `D:\temp\im\_logs\audit-server-all-test-final.log` |
| 服务端核心包定向单测 | `exit 0` | `D:\temp\im\_logs\audit-server-final-core.log` |
| 服务端定向 `go vet` | `exit 0` | `D:\temp\im\_logs\audit-server-final-vet.log` |
| SDK 核心包定向单测 | `exit 0`（conversation_msg/network/event/core 通过） | `D:\temp\im\_logs\audit-sdk-final-core.log` |
| SDK 定向 `go vet` | `exit 0` | `D:\temp\im\_logs\audit-sdk-final-vet.log` |
| SDK 全量单测基线 | 24 包 `ok`，19 包 `[build failed]`（32 位 MinGW CGO） | `D:\temp\im\_logs\audit-sdk-all-test.log` |
| Web 类型检查 | `exit 0` | `/tmp/aim-web-tsc.log`（云主机 vm） |
| Web 单测 | 14 文件 / 62 用例全通过，耗时 394.72s | `/tmp/aim-web-unit.log`（云主机 vm） |
| Web lint | 0 errors / 78 warnings | `/tmp/aim-web-lint.log`（云主机 vm） |

## 报告导航

| 文档 | 内容 |
| --- | --- |
| [im-message-lifecycle.md](./im-message-lifecycle.md) | 真实代码链路、消息生命周期逐环节定位、模块功能状态 |
| [im-code-audit.md](./im-code-audit.md) | Server / SDK Core / Android / iOS / Web 代码质量与安全审计 |
| [im-reliability-test-report.md](./im-reliability-test-report.md) | 多轮测试设计、实际执行记录、指标与一致性对账（如实标注未执行项） |
| [im-chaos-test-report.md](./im-chaos-test-report.md) | 弱网、进程与服务故障测试方案与执行状态 |
| [im-multi-device-test-report.md](./im-multi-device-test-report.md) | 多设备同步测试矩阵与当前结论 |
| [im-cross-platform-matrix.md](./im-cross-platform-matrix.md) | Server/SDK/Android/iOS/Web 功能对照表 |
| [im-known-issues.md](./im-known-issues.md) | 统一格式问题清单（含已修复和遗留风险） |
| [im-regression-test-guide.md](./im-regression-test-guide.md) | 可重复执行的回归测试指南与隔离环境要求 |