---
title: AIM 即时通讯弱网与故障注入测试报告
---

# 弱网、进程与服务故障测试报告

> 测试日期：2026-12-29  
> 执行状态：**计划完成，动态执行 NOT_EXECUTED**  
> 原因：当前没有可确认隔离的 AIM Server 运行环境（PostgreSQL/Redis/Kafka/RustFS/LiveKit），本地 Docker 不可用；Android/iOS 无可用构建与测试环境；严禁在生产环境执行任何故障注入。

## 1. 安全约束

- 禁止在生产环境执行故障注入；不修改 DNS、Nginx、LiveKit、生产网络配置。
- 不向真实用户发送测试消息，不使用真实用户账号进行破坏性测试。
- 不直接修改生产数据库，不重置生产 Redis/Kafka/对象存储。
- 所有测试须使用隔离测试账号、隔离数据库/Redis/Kafka 桶或命名空间，并带明确测试标记（如 `audit-20261229` 前缀）以便清理。
- 若无法确认真实环境是否隔离，禁止执行可能产生破坏的操作；本轮因此未执行任何故障注入。

## 2. 第三轮：弱网测试

### 2.1 场景与预期断言

| 场景 | 注入方式（隔离环境） | 核心断言 | 实际状态 |
| --- | --- | --- | --- |
| 高延迟 | 代理/网络整形增加 500ms–3s 延迟 | 消息最终成功或明确失败可重试；不重复写入；不丢消息 | NOT_EXECUTED |
| 网络抖动/丢包 | 5%–20% 丢包 | ACK 丢失后重试幂等；最终状态与 DB 一致 | NOT_EXECUTED |
| 突然断网与恢复 | 客户端断网 10s/60s 后恢复 | 断网期间本地保存待发；恢复后按会话 Seq 补拉；无永久发送中 | NOT_EXECUTED |
| Wi-Fi ↔ 移动网络切换 | Android 真机切换网络 | 重连成功；旧连接不重复投递；连接状态正确 | NOT_EXECUTED |
| DNS 解析失败、WS 握手超时 | 断 DNS/阻止 10001 端口 | 客户端不崩溃；进入重试/失败态；恢复后正常连接 | NOT_EXECUTED |
| 请求超时但服务端已成功 | 延迟服务端响应或客户端超时 | SDK 回查本地状态避免重复发送；不出现错误失败显示 | NOT_EXECUTED；静态上已修 `sendMessageToServer` 回查 nil/DB 错误防护 |
| ACK 丢失 | 丢弃 ACK/已读回执响应 | 重试幂等；未读数不误增；不重复消息 | NOT_EXECUTED |
| 上传/下载中断 | 大文件传输中断/限速 | 失败可重试、临时文件可清理；不产生半文件记录 | NOT_EXECUTED；静态发现媒体上传失败未清理临时文件风险（P2） |

### 2.2 静态审计关联

- SDK 缺口列表已限制最多 `PullMsgNumForReadDiffusion` 条，避免异常 Seq 在大间隙下打满内存（`527b3e0`）。
- SDK 网络超时回查本地消息已增加 DB 错误与 nil 判断（`527b3e0`）。
- 服务端 `MarkConversationAsRead` 仍有按区间枚举大未读消息的遗留风险；弱网导致的大量积压已读回传需重点压测。
- 服务端 `SetUserReadSeq` 仅更新 Redis，异步落 DB 失败窗口需要弱网/故障注入重点验证。

## 3. 第四轮：进程和服务故障测试

### 3.1 客户端进程

| 场景 | 核心断言 | 实际状态 |
| --- | --- | --- |
| Android App 被系统杀死后重启 | 恢复登录态、会话列表、历史消息、未发送消息、未读数与同步位置；不重复展示 | NOT_EXECUTED |
| iOS App 被终止后重启 | 同上（Xcode 环境缺失） | NOT_EXECUTED / BLOCKED |
| Web 页面刷新 | 恢复会话与消息；重连后补拉离线消息；无重复 | NOT_EXECUTED |
| 客户端主动退出再登录 | 资源释放、无残留回调、旧连接不干扰新连接 | NOT_EXECUTED |

### 3.2 服务端与基础设施（仅限隔离环境）

| 场景 | 核心断言 | 实际状态 |
| --- | --- | --- |
| AIM Server 进程重启 | 未完成投递可恢复；消息不丢；重启后 Seq 连续单调；客户端重连补拉一致 | NOT_EXECUTED |
| WebSocket 服务重启 | 客户端自动重连；重连后补拉；旧连接不重复投递 | NOT_EXECUTED |
| Redis 重启/清空测试实例 | 已读位置/缓存可重建或从 DB 恢复；未读数不回退 | NOT_EXECUTED；静态发现 `SetUserReadSeq` 仅 Redis 写风险 |
| Kafka 暂时不可用 | 消息不丢；消费恢复后补处理；重复消费幂等 | NOT_EXECUTED；本轮已将 `MsgToPushMQ`/已读持久化错误向上返回以触发重试，但未验证重试上限与毒消息边界 |
| PostgreSQL 短暂不可用 | 事务回滚完整；服务可恢复；推送失败不产生幽灵通知 | NOT_EXECUTED |
| RustFS 对象存储短暂不可用 | 媒体消息失败可重试/失败状态正确；无错误成功态 | NOT_EXECUTED |

## 4. 故障注入自动化套件设计（待实施）

建议在独立测试仓库/测试环境落地：

```text
tests/
├── chaos/
│   ├── network/        # tc/netem 或代理延迟、丢包、断网、DNS/端口阻断
│   ├── process/        # adb am force-stop、Web 刷新、服务端重启脚本
│   └── infrastructure/ # 隔离 compose 中重启 Redis/Kafka/PG/RustFS
├── reliability/
│   ├── message-delivery/    # 双账号文本/媒体收发、DB 最终核对
│   ├── message-order/       # 并发发送 + Seq 单调/乱序检测
│   ├── message-dedup/       # 重复提交/重复消费/幂等
│   ├── message-retry/       # 失败重试、退避、取消、重启恢复
│   ├── offline-sync/        # 离线消息与补拉
│   ├── reconnect/           # 断线重连、旧连接竞争
│   ├── multi-device/        # 同账号多端同步
│   ├── group-chat/          # 群权限、禁言、退群、成员变化竞态
│   ├── session-sync/        # 会话列表/未读/最后消息
│   ├── ack/                 # 发送 ACK、送达、已读、心跳语义分离
│   └── consistency/         # 四方集合对账与 MsgID 级差异定位
├── load/                    # 目标规模压测与指标采集
└── reports/                 # 自动产出报告
```

**当前状态**：以上目录中仅已完成“修复相关的最小回归单测”并落入 `aim-server` / `aim-core-sdk` 源码仓库；`tests/chaos`、`tests/load`、`tests/integration` 自动化脚本尚未实现，原因是缺少可确认隔离的运行环境与测试账号，且不得使用 Mock 结果伪造可靠性结论。

## 5. 本轮混沌测试结论

- 执行的故障注入轮次：**0**
- 发现并修复的故障场景问题：本次修复来源于静态审计（身份越权、SuperGroup 校验绕过、已读边界、错误吞没、缓存失效、SDK 内存放大与 nil 解引用），不是混沌测试动态发现。
- 结论：**AIM_IM_RELIABILITY_AUDIT_PARTIAL**；混沌/故障恢复能力在完成上述隔离环境执行前不能判定为可靠。