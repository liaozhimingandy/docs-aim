---
title: AIM 即时通讯多设备同步测试报告
---

# 多设备同步测试报告

> 测试日期：2026-12-29  
> 执行状态：**NOT_EXECUTED**（未使用同一账号完成 Android + Web、Android + iOS 或多设备实测）  
> 说明：本轮仅完成静态链路审计、SDK 修复（补拉新会话触发 UI 变更事件）和 Web 单测中的大整数 Seq 排序验证；没有多设备实测证据，不能宣称多设备同步可靠。

## 1. 原定测试矩阵

| 场景 | Android + Web | Android + iOS | 多设备（≥3） | 本轮实际状态 |
| --- | --- | --- | --- | --- |
| 设备 A 发送，设备 B 实时同步 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |
| 设备 A 撤回，设备 B 同步 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |
| 设备 A 阅读，设备 B 同步已读状态 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |
| 设备 A 删除会话，设备 B 符合业务定义 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |
| 设备 A 离线、设备 B 收发，A 恢复后补齐 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |
| 两设备同时发送消息 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |
| 旧设备连接恢复时是否干扰新设备 | 待执行 | 待执行 | 待执行 | NOT_EXECUTED |

## 2. 本轮已具备的代码/单测证据

| 证据 | 内容 | 限制 |
| --- | --- | --- |
| SDK 补拉新会话事件修复（`aim-core-sdk@527b3e0`） | `SyncAllConversationHashReadSeqs` 在 `BatchInsertConversationList` 成功后把新会话 ID 追加到 `conversationChangedIDs`，避免只写本地库不触发 `TriggerCmdUpdateConversation`，导致其他设备/会话列表 UI 不刷新 | 未执行真实多端事件验证；仅代码 + 定向单测/编译通过 |
| 服务端已读身份/边界修复（`aim-server@9f9e510`） | 已读上报从认证上下文取操作者、校验会话访问权与 `maxSeq` 上界、取 `Seqs` 最大值，避免多端伪造或乱序导致已读位置错误 | 真实多设备已读同步未执行 |
| 服务端已读缓存失效（`aim-server@9f9e510`） | `SetUserReadSeqToDB` 写 DB 后失效 Redis 已读缓存，降低多端未读数回弹/已读重复风险 | 真实 Redis 多设备一致性未执行 |
| Web Seq 排序单测（`aim-web@28853e3`） | `compareMessageOrder` 对超过 `2^53` 的 Seq 使用字符串/BigInt 比较；待发送消息无 Seq 时排在有 Seq 消息之后；`tests/unit/messageOrder.test.ts` 8 个用例通过 | 未验证跨端真实消息集合 |

## 3. 静态审计观察与风险

1. **会话/消息变更事件是 UI 刷新关键路径**：本轮修复的新补拉会话进入变更列表属于多端同步的关键缺陷修复；但 Android `SharedFlow(extraBufferCapacity=256, SUSPEND)` 慢消费反压与 iOS `AsyncStream` 无界缓冲可能在多端高频同步时放大延迟或内存（P2）。
2. **未读数与最后消息一致性**：服务端已读持久化错误此前被吞，现已返回错误触发重试；但 `SetUserReadSeq` 仅写 Redis、`MarkConversationAsRead` 大区间枚举，仍需多设备/大未读场景实测。
3. **旧连接竞争/重复连接**：本轮未审计完网关连接管理器竞态与多设备互踢策略，无动态验证；标记 NOT_VERIFIED。
4. **客户端本地数据隔离**：未运行 Android/iOS 退出登录后账号数据隔离测试；Web 工作区含其他任务未提交改动，未做 E2E 多端同步。

## 4. 结论

- 多设备同步测试执行轮次：**0**
- 一致率指标（多设备消息集合一致率、已读一致率、会话一致率）：**NOT_MEASURED**
- 结论：多设备同步处于 **PARTIAL（已做关键代码修复与静态审计，未验证）**；在具备隔离账号与 Android/Web 真机或模拟器的环境执行完整矩阵前，不得判定为完成。