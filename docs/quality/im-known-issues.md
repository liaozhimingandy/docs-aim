---
title: AIM 即时通讯已知问题清单
---

# 已知问题清单

> 基线：aim-server `386986a` → 修复提交 `9f9e510`；aim-core-sdk `9ec1bc9` → 修复提交 `527b3e0`；Android `chat@6827e24`；iOS `chat-ios@b1d6d68`；Web `aim-web@28853e3`。  
> 状态说明：已修复项仅代表代码修复并通过所标注回归；未列验证的端到端能力仍为 NOT_VERIFIED。遗留项未修复，不降低严重性。

## P0 / P1 已修复问题

### AIM-IM-001 消息读取与已读接口身份横向越权

- 问题编号：AIM-IM-001
- 问题名称：消息读写/已读 RPC 信任请求体 `userID`，可伪造他人身份
- 严重级别：P0
- 影响范围：单聊/群聊/通知会话消息拉取、历史 Seq 查询、最后消息、会话已读位与消息已读状态
- 所属仓库：aim-server
- 发现时 Commit：`386986a`
- 文件路径：`internal/rpc/msg/as_read.go`（`GetConversationsHasReadAndMaxSeq`、`SetConversationHasReadSeq`、`MarkMsgsAsRead`、`MarkConversationAsRead`）、`internal/rpc/msg/sync_msg.go`（`PullMessageBySeqs`、`GetSeqMessage`、`GetLastMessage`）、`internal/msggateway/message_handler.go`
- 复现步骤：已登录用户构造 WebSocket/REST 请求，将 `userID` 替换为其他用户 ID，调用拉取或已读接口
- 预期结果：服务端忽略客户端伪造身份，只允许操作认证用户有权访问的会话，否则拒绝
- 实际结果：原实现直接使用 `req.UserID` 且无 `CheckAccessV3`/会话访问校验，可读取他人消息或修改他人已读位
- 根因：身份来源不可信、读接口缺少统一鉴权
- 修复内容：在 `sync_msg.go`、`as_read.go` 加服务端身份与会话访问校验（普通会话查 `ConversationLocalCache.GetConversation`，缺群会话补建；通知会话校验参与者/群成员）；网关对 `PullMessageBySeqList`、`GetConversationsHasReadAndMaxSeq`、`GetSeqMessage`、`GetLastMessage` 使用 `mcontext.GetOpUserID(ctx)` 覆盖 `req.UserID` 并拒绝空身份
- 修复 Commit：`9f9e510`
- 回归测试：`internal/rpc/msg/access_control_test.go`（伪造/无身份拒绝）通过；`go test -count=1 ./...` 通过；真实 WS 端到端越权攻击 NOT_EXECUTED
- 最终状态：已修复（单测级回归通过，端到端 NOT_VERIFIED）

### AIM-IM-002 SuperGroup 发送校验绕过

- 问题编号：AIM-IM-002
- 问题名称：SuperGroup 消息校验分支提前返回，绕过成员/禁言/@ 校验
- 严重级别：P0
- 影响范围：SuperGroup 群消息发送权限
- 所属仓库：aim-server
- 发现时 Commit：`386986a`
- 文件路径：`internal/rpc/msg/verify.go`（`messageVerification` 原 SuperGroup 分支，现约 L188 之后）
- 复现步骤：非群成员或被禁言成员以 SuperGroup 群与读扩散群类型构造消息发送请求
- 预期结果：返回非群成员/禁言/权限错误
- 实际结果：原分支只处理 @ 文本后直接 `return nil`，未进入后续成员与禁言校验
- 根因：分支早退绕过统一校验
- 修复内容：移除早退分支，SuperGroup 走与普通读扩散群一致的成员/管理员/@/禁言校验
- 修复 Commit：`9f9e510`
- 回归测试：编译及全量单测通过；超级群真实发送攻击与合法系统通知专项测试 NOT_EXECUTED
- 最终状态：已修复（需补专项集成测试，见 AIM-IM-012 兼容性风险）

### AIM-IM-003 已读接口缺少上界校验与乱序取最大错误

- 问题编号：AIM-IM-003
- 问题名称：`MarkConversationAsRead` 未限制 `HasReadSeq <= maxSeq`；`MarkMsgsAsRead` 盲信 Seq 列表末元素
- 严重级别：P1
- 影响范围：单聊/群聊已读位、未读数、服务端内存与 CPU
- 所属仓库：aim-server
- 发现时 Commit：`386986a`
- 文件路径：`internal/rpc/msg/as_read.go`（`validateReadSeqBound`、`resolveMaxReadSeq`、`MarkMsgsAsRead`、`MarkConversationAsRead`）
- 复现步骤：以超大 `hasReadSeq` 调用已读接口；或乱序/含负值 `seqs` 调用 `MarkMsgsAsRead`
- 预期结果：超出真实 `maxSeq` 的值被拒绝；乱序列表取最大 Seq，负值被拒绝
- 实际结果：原实现按超大区间构造单聊切片可 OOM/CPU 打满并存在 int64 溢出；`Seqs` 乱序取错已读位
- 根因：未读取真实 `maxSeq` 校验边界；直接取列表最后一个元素
- 修复内容：新增 `validateReadSeqBound` 与真实 `maxSeq` 比较；新增 `resolveMaxReadSeq` 遍历取最大并拒绝负值
- 修复 Commit：`9f9e510`
- 回归测试：`access_control_test.go` 边界/乱序/负值用例通过
- 最终状态：已修复（合法超大未读区间仍逐条枚举，见 AIM-IM-010）

### AIM-IM-004 推送与已读持久化错误被吞

- 问题编号：AIM-IM-004
- 问题名称：`toPushTopic`/`SetHasReadSeqs`/`SetHasReadSeqToDB` 失败未向上返回
- 严重级别：P1
- 影响范围：在线推送、系统通知、已读位置持久化、消息投递一致性
- 所属仓库：aim-server
- 发现时 Commit：`386986a`
- 文件路径：`internal/msgtransfer/online_history_msg_handler.go`（`do`、`doSetReadSeq`、`handleMsg`、`handleNotification`、`toPushTopic`）
- 复现步骤：隔离环境让推送 Topic 生产或 DB 写已读失败，观察批次是否重试
- 预期结果：错误向上传播并触发重试/告警，不静默提交
- 实际结果：原实现忽略 `MsgToPushMQ` 返回值，`SetHasReadSeqs`/`SetHasReadSeqToDB` 失败仅打日志，消息可能已入库但无推送或已读丢失
- 根因：错误处理缺失、批次消费误判成功
- 修复内容：`toPushTopic` 返回 error 并在 `handleMsg`/`handleNotification` 向上返回；`SetHasReadSeqs` 失败返回错误；`doSetReadSeq`/`SetHasReadSeqToDB` 失败聚合返回
- 修复 Commit：`9f9e510`
- 回归测试：编译、全量单测通过；Kafka 重试/重复消费/毒消息专项测试 NOT_EXECUTED
- 最终状态：已修复（代码级；动态重试语义 NOT_VERIFIED）

### AIM-IM-005 Redis 已读缓存写 DB 后未失效

- 问题编号：AIM-IM-005
- 问题名称：`SetUserReadSeqToDB` 更新 DB 后未失效 Redis 已读缓存
- 严重级别：P1
- 影响范围：未读数、已读回执、多端同步
- 所属仓库：aim-server
- 发现时 Commit：`386986a`
- 文件路径：`pkg/common/storage/cache/redis/seq_user.go`（`SetUserReadSeqToDB`）
- 复现步骤：更新 DB 已读 Seq 后立即读取缓存已读 Seq，对比旧值是否长期残留
- 预期结果：DB 更新后缓存失效/更新，后续读取到新值
- 实际结果：旧缓存最多存活约 30 天，可能未读数回弹/已读重复
- 根因：缺少缓存失效
- 修复内容：DB 写成功后 `TagAsDeleted2` 失效 `getSeqUserReadSeqKey(conversationID, userID)`
- 修复 Commit：`9f9e510`
- 回归测试：`pkg/common/storage/cache/redis` 包单测通过（全量 `go test ./...` 通过）；真实 Redis 缓存一致性 E2E NOT_EXECUTED
- 最终状态：已修复（单测/编译级；缓存集成 NOT_VERIFIED）

### AIM-IM-006 SDK 缺失 Seq 列表内存放大

- 问题编号：AIM-IM-006
- 问题名称：`getLostSeqListWithLimitLength` 先展开整个 Seq 区间再裁剪
- 严重级别：P1
- 影响范围：SDK 补拉/缺口检测内存占用、稳定性
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`internal/conversation_msg/message_check.go`（`getLostSeqListWithLimitLength`）
- 复现步骤：构造 `minSeq=1, maxSeq=1e9` 的大间隙并调用缺口列表生成
- 预期结果：最多生成 `PullMsgNumForReadDiffusion` 条缺失 Seq，内存有界，方向语义不变
- 实际结果：原实现先遍历整个区间分配巨大切片再裁剪，可打满内存
- 根因：未按上限提前停止迭代
- 修复内容：按 reverse/forward 方向迭代到上限；reverse 保持取升序前缀，forward 收集后反转保持升序后缀；非法区间返回 nil
- 修复 Commit：`527b3e0`
- 回归测试：新增 `internal/conversation_msg/message_check_gap_test.go`（10 亿区间/方向/小范围/非法区间）通过；定向包单测通过
- 最终状态：已修复（单测级验证通过）

### AIM-IM-007 SDK Quote 发送与超时回查空指针

- 问题编号：AIM-IM-007
- 问题名称：Quote 消息未找到时解引用 nil；超时回查忽略 DB 错误后解引用 nil
- 严重级别：P1
- 影响范围：SDK 发送引用消息、弱网超时恢复稳定性
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`internal/conversation_msg/api.go`（`sendMessage` Quote 分支、`sendMessageToServer` 超时回查分支）
- 复现步骤：发送 Quote 未带被引用消息或本地不存在该消息；或在本地 DB 读取失败/无记录时触发发送超时回查
- 预期结果：返回明确参数/记录不存在错误，不 panic
- 实际结果：原代码直接访问 `quoteMessage.Seq` / `oldMessage.Status` 可 panic
- 根因：缺少空指针与 DB error 判断
- 修复内容：校验 `QuoteElem`/`QuoteMessage` 非空并返回错误；超时回查仅在 `dbErr == nil && oldMessage != nil` 时比较状态
- 修复 Commit：`527b3e0`
- 回归测试：编译与定向 `go test ./internal/conversation_msg/...` 通过；panic 复现专项用例未新增（NOT_VERIFIED）
- 最终状态：已修复（编译/包测试通过，专项复现测试待补）

### AIM-IM-008 补拉新会话不触发 UI 变更事件

- 问题编号：AIM-IM-008
- 问题名称：`SyncAllConversationHashReadSeqs` 插入新补拉会话未加入 `conversationChangedIDs`
- 严重级别：P1
- 影响范围：会话列表、未读总数 UI 刷新、多设备同步体验
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`internal/conversation_msg/sync.go`（`SyncAllConversationHashReadSeqs`）
- 复现步骤：本地缺少某会话，登录同步从服务端补拉并在 `BatchInsertConversationList` 插入新会话，观察是否触发 `TriggerCmdUpdateConversation`
- 预期结果：新插入会话进入变更列表，UI 收到会话更新事件
- 实际结果：原实现只写本地库不追加变更 ID，UI 停留在旧状态直到下次全量同步
- 根因：批量插入成功路径漏收集变更 ID
- 修复内容：批量插入成功后遍历 `conversationsOnServer` 追加会话 ID 到变更列表
- 修复 Commit：`527b3e0`
- 回归测试：编译及定向包单测通过；事件派发端到端 NOT_EXECUTED
- 最终状态：已修复（代码级；动态验证待补）

## 遗留问题（未修复）

### AIM-IM-009 网关 `SendSignalMessage` 向 `SendMsg` 传 nil

- 问题编号：AIM-IM-009
- 问题名称：`SendSignalMessage` 调用 `MsgClient.SendMsg(ctx, nil)`
- 严重级别：P1
- 影响范围：1004 信令消息/RTC 信令相关链路
- 所属仓库：aim-server
- 发现时 Commit：`386986a`（至 `9f9e510` 仍未修）
- 文件路径：`internal/msggateway/message_handler.go::SendSignalMessage`（L196）
- 复现步骤：客户端发送 1004 信令消息，网关处理并调用 `SendMsg(ctx, nil)`
- 预期结果：构造合法信令 `SendMsgReq` 并走校验/发送链路
- 实际结果：传 nil 请求，服务端 RPC 必报错或 panic 风险
- 根因：实现缺失/占位代码
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行；建议先写单测验证 nil 不再传给 gRPC
- 最终状态：未修复（P1）

### AIM-IM-010 `MarkConversationAsRead` 大未读区间逐条枚举

- 问题编号：AIM-IM-010
- 问题名称：单聊已读按 `[hasReadSeq+1, req.HasReadSeq]` 构造消息列表并逐条标记
- 严重级别：P1
- 影响范围：大未读数会话已读性能、内存、慢查询
- 所属仓库：aim-server
- 发现时 Commit：`386986a`（`9f9e510` 仅加上界校验）
- 文件路径：`internal/rpc/msg/as_read.go::MarkConversationAsRead`
- 复现步骤：构造合法但巨大的未读区间（如 hasRead=0、maxSeq=1,000,000）调用已读
- 预期结果：按区间批量 SQL 更新，内存与耗时可控
- 实际结果：仍在内存展开区间并调用 `MarkSingleChatMsgsAsRead`
- 根因：实现按逐条消息标记而非区间更新
- 修复内容：未修复；建议批量 SQL 区间更新
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P1）

### AIM-IM-011 `SetUserReadSeq` 仅更新 Redis，异步落 DB 存在回退窗口

- 问题编号：AIM-IM-011
- 问题名称：已读位置先写 Redis，DB 更新依赖 msgtransfer 异步处理
- 严重级别：P1
- 影响范围：已读状态持久化、未读数、重启/缓存丢失后的恢复
- 所属仓库：aim-server
- 发现时 Commit：`9f9e510`
- 文件路径：`pkg/common/storage/cache/redis/seq_user.go::SetUserReadSeq`
- 复现步骤：已读上报后 Redis 丢失或 msgtransfer 异步落 DB 失败，再读取已读位置
- 预期结果：已读位置最终一致且可从 DB 恢复
- 实际结果：可能回退到旧已读值
- 根因：写路径依赖异步持久化、缺少补偿/统一事务
- 修复内容：未修复（本轮只修了 `SetUserReadSeqToDB` 缓存失效）
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P1）

### AIM-IM-012 SuperGroup 修复后的合法系统通知兼容性待确认

- 问题编号：AIM-IM-012
- 问题名称：SuperGroup 统一执行成员校验后，非成员/已退群管理员发送的系统通知可能被拒
- 严重级别：P1
- 影响范围：超级群系统通知、官方账号/管理员通知
- 所属仓库：aim-server
- 发现时 Commit：`9f9e510`
- 文件路径：`internal/rpc/msg/verify.go::messageVerification`
- 复现步骤：以系统通知发送者向 SuperGroup 发送通知，观察是否被“非群成员/禁言”校验拦截
- 预期结果：安全校验生效，同时合法服务端通知仍可通过
- 实际结果：尚未动态验证，存在兼容性风险
- 根因：安全修复未覆盖系统发送者白名单场景的专项测试
- 修复内容：待确认后补白名单分支或测试（不要恢复 SuperGroup 绕过）
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：待验证风险（P1）

### AIM-IM-013 SDK `SendMessage` 入队后返回 `nil, nil`

- 问题编号：AIM-IM-013
- 问题名称：发送入队成功但返回空消息与 nil 错误，调用方无法判断状态
- 严重级别：P1
- 影响范围：Android/iOS/Web 发送状态展示、错误处理
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`（`527b3e0` 未改）
- 文件路径：`internal/conversation_msg/api.go::SendMessage`（L614）、`SendMessageNotOss`（L628）
- 复现步骤：调用 `SendMessage` 传合法消息，检查返回值
- 预期结果：返回入队后的消息对象或明确状态/错误
- 实际结果：入队后返回 `nil, nil`
- 根因：接口实现不完整
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P1）

### AIM-IM-014 SDK 排序依赖 `SendTime`

- 问题编号：AIM-IM-014
- 问题名称：`NewMsgList.Less` 仅按 `SendTime`；本地历史 `GetMessageList` 以 `send_time` 优先
- 严重级别：P2
- 影响范围：并发/异常时钟场景的消息乱序展示
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`sdk_struct` 中 `NewMsgList.Less`；`internal/conversation_msg/api.go::GetAdvancedHistoryMessageList`
- 复现步骤：客户端时钟错误或并发发送导致 `send_time` 与 `Seq` 不一致，读取历史
- 预期结果：以服务端 `Seq` 为主序展示
- 实际结果：可能按客户端时间排乱
- 根因：排序键选择错误
- 修复内容：未修复；建议 Seq 优先、时间仅用于无 Seq 本地消息
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P2）

### AIM-IM-015 `batchInsertMessageList` 回退失败仍返回 nil

- 问题编号：AIM-IM-015
- 问题名称：批量写入回退失败后未向上返回错误
- 严重级别：P1
- 影响范围：本地消息持久化、离线补拉重复/丢失
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`internal/conversation_msg/conversation_msg.go::batchInsertMessageList`（L743）
- 复现步骤：让 SQLite 批量插入与回退插入均失败，检查返回值
- 预期结果：返回错误，不派发成功状态
- 实际结果：可能吞错返回 nil
- 根因：错误处理缺失
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P1）

### AIM-IM-016 媒体上传失败临时文件未清理

- 问题编号：AIM-IM-016
- 问题名称：媒体上传失败/取消后未清理临时文件
- 严重级别：P2
- 影响范围：客户端磁盘占用、长时间运行稳定性
- 所属仓库：aim-core-sdk（及各端媒体适配）
- 发现时 Commit：`9ec1bc9`
- 文件路径：SDK 媒体上传链路（本轮未定位到统一清理函数）
- 复现步骤：大文件上传中断后重复多次，观察临时目录
- 预期结果：失败/取消时清理临时文件
- 实际结果：存在未清理风险（静态审计）
- 根因：清理路径缺失
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P2，需动态确认）

### AIM-IM-017 重复己方消息 `[SEQ_DUP]` 产生重复/删除占位

- 问题编号：AIM-IM-017
- 问题名称：`doMsgNew` 对重复己方消息删除占位并重复插入，可能产生 deleted 记录或分页空洞
- 严重级别：P2
- 影响范围：消息去重、历史分页、本地数据库一致性
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`internal/conversation_msg/conversation_msg.go::doMsgNew`（L224）
- 复现步骤：服务端重复下发同一己方 ClientMsgID/Seq 消息
- 预期结果：幂等合并状态，不产生重复记录
- 实际结果：存在 `[SEQ_DUP]` 删除占位后重复插入分支
- 根因：去重策略以删占位代替幂等 upsert
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P2）

### AIM-IM-018 `GetConversationsHasReadAndMaxSeq` 显式会话列表返回过滤不完整

- 问题编号：AIM-IM-018
- 问题名称：传入多个 `conversationIDs` 时返回的元数据未逐会话按权限过滤
- 严重级别：P2
- 影响范围：会话元数据泄露风险、越权查询边界
- 所属仓库：aim-server
- 发现时 Commit：`9f9e510`
- 文件路径：`internal/rpc/msg/as_read.go::GetConversationsHasReadAndMaxSeq`（L34）
- 复现步骤：已登录用户传入非本人会话 ID 查询已读/maxSeq 元数据（在修复身份后仍需确认返回 map）
- 预期结果：仅返回有权访问的会话元数据
- 实际结果：已加请求者身份校验，但显式列表的逐项过滤仍不完整
- 根因：只校验调用者身份，未逐会话校验访问权
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未修复（P2）

### AIM-IM-019 Android 事件流慢消费者反压

- 问题编号：AIM-IM-019
- 问题名称：`AimSdkEventAdapter` 的 `SharedFlow` 有界 256 且溢出策略 SUSPEND
- 严重级别：P2
- 影响范围：Android 高并发消息/页面卡顿、Go 事件采集协程阻塞
- 所属仓库：Android chat
- 发现时 Commit：`6827e24`
- 文件路径：`AimSdkEventAdapter.kt`
- 复现步骤：高并发消息叠加慢 UI 消费（需真机/Compose 压测）
- 预期结果：有界缓冲+可观测丢弃/合并策略，不反压 SDK 核心协程
- 实际结果：静态存在 SUSPEND 反压风险
- 根因：流缓冲与溢出策略选择
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行（NOT_VERIFIED）
- 最终状态：未修复（P2）

### AIM-IM-020 iOS 事件流无界缓冲

- 问题编号：AIM-IM-020
- 问题名称：`AIMEventHub` 使用 `AsyncStream` 默认无界缓冲
- 严重级别：P2
- 影响范围：iOS 高并发消息下内存增长
- 所属仓库：iOS chat-ios
- 发现时 Commit：`b1d6d68`
- 文件路径：`sdk/Sources/AIMSDK/AIMCore.swift`
- 复现步骤：慢消费者持续接收高并发事件（需 Xcode/真机）
- 预期结果：有界缓冲或背压策略
- 实际结果：静态存在无界缓冲风险
- 根因：`AsyncStream` 初始化未指定 buffering policy
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行（无 Xcode，NOT_VERIFIED）
- 最终状态：未修复（P2）

### AIM-IM-021 Web 静态 warning 与真实链路未验证

- 问题编号：AIM-IM-021
- 问题名称：oxlint 78 条 warning；未执行浏览器 E2E/WASM 真实链路与弱网测试
- 严重级别：P2
- 影响范围：Web 聊天列表/会话页可维护性与可靠性置信度
- 所属仓库：Web aim-web（云主机 `/home/user/aim-web`）
- 发现时 Commit：`28853e3`（工作区含其他任务未提交改动）
- 文件路径：`src/features/conversations/ConversationsPage.tsx` 等 146 个文件 lint 结果
- 复现步骤：运行 `npx oxlint`、`npx tsc -b`、`npx vitest run tests/unit`
- 预期结果：0 warning；真实浏览器 E2E 通过
- 实际结果：tsc 0、62 单测通过、oxlint 0 errors/78 warnings；E2E 未执行
- 根因：React refs 使用方式与既有告警未清理；测试环境未提供浏览器/WASM 真实服务
- 修复内容：未修复（本轮仅只读检查，未覆盖其他任务改动）
- 修复 Commit：无
- 回归测试：tsc/vitest/oxlint 已执行；E2E/WASM/弱网 NOT_EXECUTED
- 最终状态：未修复/未验证（P2）

### AIM-IM-022 `SendMessage` 重复/发送队列持久化恢复与永久发送中风险未验证

- 问题编号：AIM-IM-022
- 问题名称：发送队列恢复、最大重试次数与退避策略缺少端到端验证
- 严重级别：P2
- 影响范围：断网/进程退出后消息恢复、卡发送中体验
- 所属仓库：aim-core-sdk
- 发现时 Commit：`9ec1bc9`
- 文件路径：`internal/conversation_msg/api.go`、`internal/conversation_msg/conversation_msg.go`
- 复现步骤：断网或杀死 App 后发送消息并重启，观察发送状态
- 预期结果：队列持久化恢复，失败可重试且有上限/退避，不永久发送中
- 实际结果：静态未见完整收敛策略与动态证据
- 根因：缺少可靠性状态机与故障注入测试
- 修复内容：未修复
- 修复 Commit：无
- 回归测试：未执行
- 最终状态：未验证（P2）

## 状态汇总

| 级别 | 已修复 | 遗留/未验证 |
| --- | --- | --- |
| P0 | 2（AIM-IM-001、002） | 0 |
| P1 | 6（AIM-IM-003~008） | 5（AIM-IM-009~013、015） |
| P2 | 0 | 8（AIM-IM-014、016~022） |