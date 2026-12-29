---
title: AIM 即时通讯核心代码质量与安全审计
---

# AIM 即时通讯核心代码质量与安全审计

> 审计方式：真实源码静态阅读 + 修复后编译/单测/静态检查。未执行的动态验证均标注 `NOT_VERIFIED`。  
> 基线：aim-server `386986a`（已提交修复 `9f9e510`）；aim-core-sdk `9ec1bc9`（已提交修复 `527b3e0`）；Android `chat@6827e24`；iOS `chat-ios@b1d6d68`（工作区原有改动未触碰）；Web `aim-web@28853e3`（云主机）。

## 1. 服务端（aim-server）

### 1.1 已修复问题

| 严重性 | 文件/函数 | 问题说明 | 根因 | 修复记录 |
| --- | --- | --- | --- | --- |
| P0 | `internal/rpc/msg/sync_msg.go::PullMessageBySeqs`（L124）、`GetSeqMessage`（L206）、`GetLastMessage`（L382）；`internal/rpc/msg/as_read.go::GetConversationsHasReadAndMaxSeq`（L34）、`SetConversationHasReadSeq`（L94）、`MarkMsgsAsRead`（L127）、`MarkConversationAsRead`（L175）；`internal/msggateway/message_handler.go` | 读写消息/已读接口使用请求体中的 `userID` 判断身份，未从认证上下文取操作者并做会话访问校验；已登录用户可伪造他人 `userID` 拉取消息或修改已读位 | 身份来源不可信、缺少统一的 `CheckAccessV3`/会话访问权校验 | 在 `sync_msg.go`、`as_read.go` 增加服务端身份与访问校验；`GetSeqMessage`/`GetLastMessage` 校验会话访问权（普通会话查本地会话缓存，通知会话按单聊参与者/群成员校验）；网关 `PullMessageBySeqList`、`GetConversationsHasReadAndMaxSeq`、`GetSeqMessage`、`GetLastMessage` 用 `mcontext.GetOpUserID(ctx)` 覆盖 `req.UserID` 并拒绝无认证请求。单测 `access_control_test.go` 覆盖伪造/无身份/边界 |
| P0 | `internal/rpc/msg/verify.go::messageVerification`（L89，原 SuperGroup 分支约 L188） | SuperGroup 分支在 @ 校验后直接 `return nil`，绕过群成员、禁言、群状态校验；非群成员或被禁言者指定 SessionType 即可向超级群写入消息 | 分支提前返回导致后续统一校验不执行 | 移除早退分支，SuperGroup 走与普通读扩散群一致的成员/管理员/@/禁言校验。**注意：系统通知发送者非群成员场景的兼容性未做专项 E2E，已列入已知问题** |
| P1 | `internal/rpc/msg/as_read.go::MarkConversationAsRead` | 单聊已读分支按 `[hasReadSeq+1, req.HasReadSeq]` 构造切片，未校验 `HasReadSeq <= maxSeq`；超大值可触发 OOM/CPU 打满及 int64 溢出 | 未读取真实 `maxSeq` 做上界校验 | 读取真实 `maxSeq`，新增 `validateReadSeqBound` 校验 `HasReadSeq` 与 `req.Seqs` 范围。**合法但巨大的未读区间仍逐条枚举，列为遗留 P1** |
| P1 | `internal/rpc/msg/as_read.go::resolveMaxReadSeq` / `MarkMsgsAsRead` | 原实现盲信 `req.Seqs` 最后一个元素作为最大已读 Seq，乱序时算错已读位置；未拒绝负值 | 未遍历求最大、无负数校验 | 改为遍历取最大值并拒绝负值；新增单测覆盖乱序/负值 |
| P1 | `internal/msgtransfer/online_history_msg_handler.go::do`（L103）、`doSetReadSeq`（L132）、`handleMsg`（L253）、`handleNotification`（L338）、`toPushTopic`（L389） | `toPushTopic` 用 `_, _, _ = MsgToPushMQ` 静默吞掉推送错误；`SetHasReadSeqs`/`SetHasReadSeqToDB` 失败仅记日志，导致消息已入库但推送/已读位置静默丢失 | 错误被忽略，批次消费仍提交 | `toPushTopic` 返回 error 并向上传播触发批次重试；`SetHasReadSeqs`、`doSetReadSeq`、`SetHasReadSeqToDB` 失败返回错误。单测/编译通过；Kafka 重复消费与重试语义端到端 NOT_EXECUTED |
| P1 | `pkg/common/storage/cache/redis/seq_user.go::SetUserReadSeqToDB` | 写 DB 后未失效 Redis 已读缓存，旧值最多存活约 30 天，导致未读数回弹/已读重复 | 缓存与 DB 双写缺少失效步骤 | DB 写成功后调用 `TagAsDeleted2` 失效 `getSeqUserReadSeqKey` 对应缓存。全量单测通过；真实 Redis 缓存一致性 NOT_EXECUTED |

### 1.2 仍存在的服务端风险（静态审计）

| 严重性 | 文件/函数 | 问题说明 | 建议 |
| --- | --- | --- | --- |
| P1 | `internal/msggateway/message_handler.go::SendSignalMessage`（L196） | 调用 `g.msgClient.MsgClient.SendMsg(ctx, nil)` 传空请求，1004 信令消息必定失败或触发空指针/参数错误，且错误语义不清 | 构造真实 `SendMsgReq`（含信令 MsgData）或改走专用 RPC；补单测与端到端 |
| P1 | `internal/rpc/msg/as_read.go::MarkConversationAsRead` | 即使通过上界校验，单聊分支仍按 `[hasReadSeq+1, req.HasReadSeq]` 枚举会话内所有消息并调用 `MarkSingleChatMsgsAsRead`；大未读数会话会产生高内存与长事务 | 改为按区间批量 SQL 更新（WHERE seq > ? AND seq <= ?），禁止在内存展开消息列表 |
| P1 | `pkg/common/storage/cache/redis/seq_user.go::SetUserReadSeq` | 仅更新 Redis，不直接更新 DB，依赖 msgtransfer 异步 `SetHasReadSeqToDB`；缓存丢失或异步失败时已读位置可能回退 | 统一为写 DB 后失效缓存，或增加 Redis 持久化/重建与补偿任务；监控异步失败 |
| P1 | `internal/rpc/msg/verify.go::messageVerification` | 移除 SuperGroup 绕过是安全修复，但系统通知/官方账号等内部发送者可能是非群成员或已退群管理员；若未在白名单/SendID 分支前放行，可能误拒合法系统通知 | 补充 SystemNotification/管理员/机器人发送者的白名单用例与集成测试，确认不破坏通知链路 |
| P2 | `internal/rpc/msg/sync_msg.go::GetConversationsHasReadAndMaxSeq` | 已增加请求者身份校验，但显式传入 `conversationIDs` 时仍可能返回请求列表中其他会话的 maxSeq 元数据；未按会话成员权限逐个过滤返回 map | 对每个 conversationID 做访问权过滤或只返回调用者自己的会话元数据 |
| P2 | 消息发送/消费链路整体 | 本轮未做 PostgreSQL 事务边界、Kafka 重复消费、Redis/DB 不一致、服务重启后未完成投递恢复的集成验证；“先持久化后 ACK”无动态证据 | 在隔离环境补事务/故障注入测试，核对 DB/Redis/Kafka/WS |
| P2 | 日志与可观测性 | 关键链路虽有日志，但推送失败/已读失败此前仅 Warn；缺少统一 trace/指标闭环与慢查询/队列水位告警的验证 | 增加 message_id/conversation_id 结构化追踪与告警 |

### 1.3 已执行的静态检查

- `go test -count=1 ./...`：`exit 0`，43 个包 `ok`，日志中无 `FAIL`（`D:\temp\im\_logs\audit-server-all-test-final.log`）。
- 定向 `go test -count=1 ./internal/rpc/msg/... ./internal/msgtransfer/... ./internal/msggateway/... ./pkg/common/storage/...`：`exit 0`。
- 定向 `go vet ./internal/rpc/msg/... ./internal/msgtransfer/... ./internal/msggateway/... ./pkg/common/storage/cache/redis/...`：`exit 0`。
- 新增测试：`internal/rpc/msg/access_control_test.go`（越权拒绝、无身份拒绝、`validateReadSeqBound` 边界、`resolveMaxReadSeq` 乱序/负值）。

## 2. SDK Core（aim-core-sdk）

### 2.1 已修复问题

| 严重性 | 文件/函数 | 问题说明 | 修复记录 |
| --- | --- | --- | --- |
| P1 | `internal/conversation_msg/sync.go::SyncAllConversationHashReadSeqs`（L30，修复点约 L119） | 新补拉插入的会话未加入 `conversationChangedIDs`，`BatchInsertConversationList` 后不触发 `TriggerCmdUpdateConversation`，会话列表/未读总数 UI 不刷新 | 批量插入成功后把新会话 ID 追加到变更列表。修复提交 `527b3e0`；事件端到端 NOT_EXECUTED |
| P1 | `internal/conversation_msg/message_check.go::getLostSeqListWithLimitLength`（L182） | 先把 `[minSeq, maxSeq]` 整个区间展开为切片再裁剪，巨大间隙/异常 Seq 可打满 SDK 内存 | 改为按方向迭代至 `PullMsgNumForReadDiffusion` 上限，保持 reverse 取升序前缀、forward 取升序后缀语义；新增 `message_check_gap_test.go` 覆盖 10 亿 Seq 区间、方向、小范围、非法区间，定向测试通过 |
| P1 | `internal/conversation_msg/api.go::sendMessage`（L264，Quote 分支约 L496） | Quote 发送路径 `GetMessage` 失败/nil 后直接解引用 `quoteMessage.Seq` 导致 panic | 校验 `QuoteElem/QuoteMessage` 非空，返回 `ErrArgs`/`ErrRecordNotFound`；编译与定向测试通过 |
| P1 | `internal/conversation_msg/api.go::sendMessageToServer`（L643，超时回查约 L666） | 网络超时回查本地消息时忽略 DB 错误，`oldMessage` 可能为 nil，随后访问 `oldMessage.Status` 触发 panic | 仅在 `dbErr == nil && oldMessage != nil` 时比较状态；继续返回原超时错误/回退逻辑 |

### 2.2 仍存在的 SDK 风险（静态审计）

| 严重性 | 文件/函数 | 问题说明 | 建议 |
| --- | --- | --- | --- |
| P1 | `internal/conversation_msg/api.go::SendMessage`（L614）/`SendMessageNotOss`（L628） | 入队后返回 `nil, nil`，调用方无法从返回值区分“已排队”“参数错误”“已失败”；Android/iOS/Web 适配层若按返回值判断状态会错误 | 返回入队后的消息对象或明确状态枚举；统一三端适配层处理 |
| P1 | `internal/conversation_msg/conversation_msg.go::batchInsertMessageList`（L743） | 批量插入回退失败后仍可能返回 nil，调用方误以为已持久化，可能导致补拉重复或重启后丢失 | 持久化失败必须向上返回错误，禁止吞错 |
| P2 | `sdk_struct.NewMsgList.Less`；`internal/conversation_msg/api.go::GetAdvancedHistoryMessageList`（L765） | 消息列表排序仅按 `SendTime`，不按 Seq；本地历史查询 `send_time` 优先、`seq` 次之，并发发送或客户端时钟异常时会乱序展示 | 统一以服务端 `Seq` 为主序、本地待发送消息以本地序号/时间为辅；三端对齐 |
| P2 | `internal/conversation_msg/conversation_msg.go::doMsgNew`（L224） | 重复己方消息以 `[SEQ_DUP]` 删除占位后重复插入，可能产生 deleted 重复记录或分页空洞 | 改为幂等 upsert/按 ClientMsgID 合并状态，补充重复投递单测 |
| P2 | 媒体上传链路 | 上传失败未清理临时文件，长期运行可能占满本地存储 | 失败/取消/超时统一清理临时文件并限制缓存上限 |
| P2 | 发送队列/重试 | 未见明确最大重试次数、退避策略和重启后对永久“发送中”消息的收敛验证 | 定义状态机（CREATED/PENDING/SENDING/SERVER_ACCEPTED/DELIVERED/READ/FAILED/CANCELLED/RECALLED/EXPIRED）并补进程杀死恢复测试 |
| P2 | 事件派发 | 回调异常/阻塞可能影响后续监听器；高并发消息下事件队列堆积未验证 | 增加单监听器隔离、超时与队列水位指标 |

### 2.3 已执行的静态检查

- 定向 `go test -count=1 ./internal/conversation_msg/... ./pkg/network/... ./event/... ./core/... ./pkg/syncer/...`：`exit 0`（`conversation_msg`、`pkg/network`、`event`、`core` 通过；`pkg/syncer` 无测试文件）。
- 定向 `go vet ./internal/conversation_msg/...`：`exit 0`。
- 全量 `go test ./...` 基线：24 个包 `ok`，19 个包 `[build failed]`，根因是 Windows 上 `C:\MinGW\bin\gcc.exe` 为 32 位，`cc1.exe: sorry, unimplemented: 64-bit mode not compiled in`，涉及 `storage/sqlite`、`capi`、`aim_sdk`、`integration_test` 等 CGO 包；`go test -race` 同样不可用。CGO 包和 race 检查标记 **NOT_VERIFIED**，不得视为通过。

## 3. Android（chat，`@6827e24`）

### 静态审计结论

- `core:aim-sdk` 通过 `libs/aim-sdk-release.aar` 自动解包集成，符合“Android 只能使用构建好的 AAR、不得引入 SDK Core 源码”的约束（静态确认）。
- `AimSdkManager.kt` 提供 listener 的 add/remove；`AimSdkEventAdapter.kt` 使用 `CopyOnWriteArrayList`、generation 防止旧账号串事件、主线程派发，事件适配层未重复实现 IM 业务核心。
- **风险（P2）**：`_events` 为 `MutableSharedFlow(extraBufferCapacity = 256)` 且溢出策略 `BufferOverflow.SUSPEND`。当 UI 消费慢于 Go 事件采集时，可能反压阻塞初始化协程/事件采集，导致消息处理延迟；本轮未运行压测确认实际触发条件。
- **风险（P2）**：页面退出后 listener 取消、SDK 关闭后回调、某个回调抛异常是否隔离、快速连续发送时列表滚动/键盘遮挡等，本轮仅静态看到适配代码，没有 Compose/UI 测试证据。

### 验证状态

未运行 Gradle 单测、Compose 页面测试、生命周期测试、AAR 接口调用检查、数据库与网络异常测试（本地 C 盘空间紧张、构建依赖未确认）。**Android 相关项全部 NOT_VERIFIED**；未修改 Android 代码。

## 4. iOS（chat-ios，`@b1d6d68` + 原有未提交改动）

### 静态审计结论

- 使用 `sdk/AIMCore.xcframework`，符合“iOS 只能使用构建好的 XCFramework、不得引入 SDK Core 源码”的约束（静态确认）。
- `sdk/Sources/AIMSDK/AIMCore.swift` 的 `AIMEventHub` 使用 `NSLock` 保护并在 termination 时清理 continuation；但 `AsyncStream` 默认无界缓冲，慢消费者在高并发消息下可能累积内存（P2）。
- 工作区原有 10 项未提交改动（7 个已修改 Swift/README + 未跟踪的 `StaticMapPreview.swift` 等）全程未触碰、未覆盖。

### 验证状态

当前 Windows 环境无 Xcode，未运行 Swift 编译、单测、并发安全检查、生命周期/数据库/XCFramework 接口测试。**iOS 相关项全部 NOT_VERIFIED**；未修改 iOS 代码。

## 5. Web（aim-web，云主机 `@28853e3`，含其他任务未提交改动）

### 静态审计与实测结论

- 使用仓库构建的 WASM SDK 适配层；`src/utils/message-order.ts` 中 `compareMessageOrder` 使用字符串/BigInt 语义比较 Seq，超过 `2^53` 的相邻 Seq 仍能正确排序，未分配 Seq 的本地待发送消息排在有 Seq 消息之后；已有 `tests/unit/messageOrder.test.ts` 覆盖。
- 工作区存在其他任务的 5 个已修改文件与若干未跟踪文件（router/AppShell/MessageBubble/messageContent/messagePreview、LocationMap、official 功能等），本轮仅执行只读检查与测试，未覆盖、未清理、未提交。
- **风险（P2）**：真实 WebSocket/WASM 端到端、断线重连、弱网、离线队列、多设备同步未执行；测试环境 jsdom 创建耗时长（14 次，约 251s），单测总耗时 394.72s，不能作为性能结论。
- **风险（P2）**：oxlint 有 78 条 warning，包含 React refs 在 render 期访问等，涉及 `src/features/conversations/ConversationsPage.tsx` 等组件，需后续清理。

### 已执行检查（云主机 vm）

| 检查 | 结果 | 日志 |
| --- | --- | --- |
| `npx tsc -b --pretty false` | `exit 0` | `/tmp/aim-web-tsc.log` |
| `npx vitest run tests/unit` | `exit 0`；14 files / 62 tests passed；394.72s | `/tmp/aim-web-unit.log` |
| `npx oxlint` | `exit 0`；0 errors / 78 warnings | `/tmp/aim-web-lint.log` |

## 6. 总结

本轮已把最危险的“身份伪造读取/已读”“SuperGroup 发送绕过”“已读区间资源放大”“推送/已读失败吞错”“SDK 内存放大与空指针”做了最小修复并通过可执行单测/构建检查。但客户端动态测试、跨端一致性、并发/弱网/故障与性能指标均未取得执行证据，整体仍为 **AIM_IM_RELIABILITY_AUDIT_PARTIAL**。