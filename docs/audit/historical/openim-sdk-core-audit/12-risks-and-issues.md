---
title: "12 风险与问题清单"
description: "**结论**：常驻协程可控，**瞬时协程无池化、无上限**；高频 API 调用（如批量拉取）会造成协程峰值【推断】。"
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/12-risks-and-issues.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 置信度统一标注：【源码确认】= 代码可复现路径；【推断】= 依结构推理，未跑通；【未验证】= 需编译/运行。
> 严重度：P0 = 阻断 YourIM 首期集成；P1 = 必须在上线前处理；P2 = 影响可维护性/体验；P3 = 优化项。

## 12.1 问题总表

| 编号 | 类别 | 问题 | 位置 | 严重度 | 置信度 | 建议 |
|---|---|---|---|---|---|---|
| N-01 | 网络 | 单连接上所有请求严格串行，一次慢请求（≤10s）阻塞全链路 | `internal/interaction/long_conn_mgr.go:304-320,396-417` | **P0** | 源码确认 | 写/等分离，响应走 MsgIncr 异步回调 |
| N-02 | 网络 | 写失败时在 writePump 内 sleep 重试 300 次×1s，最坏阻塞约 5 分钟 | `long_conn_mgr.go:539-550` | P1 | 源码确认 | 重试移到调用方，带上限与 ctx 取消 |
| N-03 | 网络 | `c.send <- msg` 无超时不可取消，队列满（10）则调用方永久阻塞 | `long_conn_mgr.go:182-199` | P1 | 源码确认 | 改为带 ctx 的 select 发送 |
| N-04 | 网络 | `close(c.send)` 与并发写存在 panic 风险 | `long_conn_mgr.go:284-287` | P1 | 源码确认（触发需运行时） | 关闭前同步 + 写侧 select |
| N-05 | 网络 | 心跳写失败不关连接，靠 30s 读超时兜底 | `long_conn_mgr.go:447-461` | P2 | 源码确认 | 心跳失败即断开 |
| N-06 | 网络 | 无系统网络状态监听，切网恢复慢 | `init_login.go:101-103` | P1 | 源码确认 | 平台层接 ConnectivityManager/NWPathMonitor |
| N-07 | 网络 | 重连退避 1/2/4/8/16 循环、无抖动 | `reconnect.go:17-28` | P3 | 源码确认 | 加 jitter 与上限 |
| N-08 | 网络 | 超时不区分"未送达/响应丢失" | `long_conn_mgr.go:517-531` | P2 | 源码确认 | 业务层已用查库补偿，保留并文档化 |
| N-09 | 网络 | `RegisterSendOrder` 空实现，顺序语义不完整 | `long_conn_mgr.go:156-158` | P2 | 源码确认 | 明确不承诺顺序或补齐 |
| M-01 | 消息 | `SendMessage` 在调用线程同步阻塞（≤10s） | `open_im_sdk/caller.go:360-366`、`api.go:671` | **P0**（集成） | 源码确认 | Adapter 异步包装 |
| M-02 | 消息 | 无自动重试；重启后 sending 全置失败 | `userRelated.go:285-308` | P1 | 源码确认 | 增加可配置重试/续传 |
| M-03 | 消息 | 排序依赖服务端 send_time，未同步消息 send_time=0 | `chat_log_model.go:GetMessageList` | P2 | 推断 | 前端按 (seq>0, send_time) 二级排序 |
| M-04 | 消息 | 去重占位消息持久化，需 UI 过滤 | `message_check.go:571-619` | P2 | 源码确认 | 暴露"占位"标记或过滤开关 |
| M-05 | 消息 | 占位改写破坏 ClientMsgID 业务可追溯性 | 同上 | P2 | 源码确认 | 保留原 ID 到 `AttachedInfo` |
| M-06 | 消息 | 无消息编辑能力（仅 LocalEx） | `api.go:929` | P3 | 源码确认 | 需求驱动自研 |
| M-07 | 消息 | 会话分表无上限、无归档 | `utils.GetTableName`、`chat_log_model.go` | P1 | 源码确认 | 增加归档/合并/容量上限策略 |
| S-01 | 存储 | 库级单锁、80 处写锁用于读操作 | `pkg/db/*`（141 处加锁） | P1 | 源码确认 | 按表/按会话分锁 |
| S-02 | 存储 | 事务仅 3 处，批量与会话联动非原子 | `chat_log_model.go:157,299`、`conversation_model.go:220` | P1 | 源码确认 | 关键批量包事务 |
| S-03 | 存储 | WASM DAO 依赖仓库外 JS 实现 | `wasm/exec/executor.go:47-142` | P1（Web） | 源码确认 | 替换纯 Go KV 或 vendor JS |
| S-04 | 存储 | 无通用 schema 迁移 | `db_init.go:170-214` | P2 | 源码确认 | 引入版本化迁移脚本 |
| S-05 | 存储 | 未显式 WAL/synchronous 调优 | `db_init.go` 未见 PRAGMA | P3 | 推断 | 开启 WAL + NORMAL |
| G-01 | 业务 | 通知按 contentType 区间硬编码路由 | `notification.go:125-132` | P2 | 源码确认 | 通知处理器注册表 |
| G-02 | 业务 | 已读持全局会话同步锁 | `read_drawing.go:47-48` | P2 | 源码确认 | 缩小锁范围 |
| G-04 | 业务 | FullSync 先删后拉，失败导致本地数据为空 | `pkg/syncer/syncer.go:347-379` | P1 | 源码确认 | 影子表/事务替换 |
| E-01 | 事件 | 单协程同步回调，慢回调阻塞全部事件 | `pkg/common/cmd.go:79-84` | P1 | 源码确认 | 回调线程池 + 背压 |
| E-02 | 事件 | 入队失败被 `_ =` 忽略 | `relation.go:67,76,94,103` 等 | P2 | 源码确认 | 至少记录错误并重试 |
| E-03 | 事件 | 无注销机制，销毁后仍持有 listener | `userRelated.go:426-433` | P2 | 源码确认 | 增加 Unregister/清引用 |
| E-04 | 事件 | 回调线程不确定（4 种线程） | `caller.go:221`、`long_conn_mgr.go:797,849` | P1（集成） | 源码确认 | 定义线程契约 |
| L-01 | 生命周期 | `UnInitSDK` 不释放网络/DB，不能强制销毁 | `userRelated.go:426-433` | P1 | 源码确认 | 提供 Destroy（Logout+Uninit+释放） |
| L-02 | 生命周期 | 重复 InitSDK 静默复用旧配置 | `init_login.go:45-48` | P2 | 源码确认 | 返回明确状态 |
| L-04 | 生命周期 | 全局单例，无法多实例/多账号 | `userRelated.go:64-65` | P1 | 源码确认 | 第二轮实例化改造 |
| L-05 | 生命周期 | 退出时队列可能仍执行一条 cmd（DB 已关） | `cmd.go:79-88`、`userRelated.go:450-456` | P2 | 推断 | 退出前 drain + 状态门禁 |
| P-01 | 平台 | WASM 缺 JS DB 实现 | `wasm/indexdb/*` | P1（Web） | 源码确认 | 见 S-03 |
| P-02 | 平台 | 桌面强依赖 CGO 且 CI 未验证 | `Makefile`、CI | P2 | 配置确认 | 增加 windows/macos CI job |
| P-05 | 平台 | 无平台级网络监听 | 同 N-06 | P1 | 源码确认 | 平台层补齐 |
| C-03 | 一致性 | 本地先写、服务端后写且失败不回滚（会话设置类） | `conversation.go` 设置类 API | P2 | 源码确认 | 补偿队列或服务端为准 |
| I-09 | 工程 | CI Go 1.21/1.22 与 go.mod 1.23/1.24 不一致 | `.github/workflows/go-build-test.yml:19`、`go.mod` | P3 | 配置确认 | 统一版本 |

## 12.2 技术质量维度的专项结论

### 并发安全
- 有 `recover()` 9 处、`panic(` 14 处；panic 点集中在 WASM 桥（超时 panic）、断言失败。
- 共享状态大多有锁：`LoginMgr.w`、`LongConnMgr.w`、`LongConnMgr.connWrite`、`DataBase.mRWMutex`、`conversationSyncMutex`。
- **风险点**：锁顺序未文档化（`w` → `connWrite` 的嵌套在 `SetConnectionStatus` 与 `reConn` 中交叉出现），存在潜在死锁可能【推断，未构造出复现】。
- 原子性：错误回调用了 `atomic.CompareAndSwapInt32` 保证一次（`apicb.go:31-56`），是全仓最规范的一处。

### Goroutine 生命周期
| 来源 | 数量 | 退出条件 |
|---|---|---|
| readPump / writePump / heartbeat | 3 | `ctx.Done()` 或连接关闭 |
| msgSyncer.DoListener / conversation.DoListener / logoutListener | 3 | `ctx.Done()` |
| `call()` 派生的 API 回调 | **每次调用 1 条，无上限** | 回调执行完 |
| 发送成功后 `go updateMsgStatusAndTriggerConversation` | 每条消息 1 条 | 执行完 |
| 每次 `TriggerCmdSyncData` 的同步任务 | 1 | 同步完 |
| WASM `exec.Exec` | 每次 DB 调用 1 条 | JS Promise 完成/5s 超时 |

**结论**：常驻协程可控，**瞬时协程无池化、无上限**；高频 API 调用（如批量拉取）会造成协程峰值【推断】。

### 内存泄漏风险
| 风险 | 位置 | 说明 |
|---|---|---|
| `syncedMaxSeqs` map 按会话增长，会话删除不移除 | `msg_sync.go` | 长生命周期进程缓慢增长【推断】 |
| `messagePullForwardEndSeqMap` 按会话缓存分页游标 | `conversation.go:104-137` | 同上 |
| `WsRespAsyn` 的 `chans/seq` map | `ws_resp_asyn.go:36-104` | 有 `DelCh`，但超时路径若未清理会残留【推断，代码有 defer 清理】 |
| listener 引用 | `userRelated.go:426-433` | UnInitSDK 不清引用，宿主对象无法 GC |
| LRU 缓存 | `pkg/cache` | 有容量上限，风险低 |

### 锁竞争
- DB 库级锁是最大瓶颈（S-01）。
- `conversationSyncMutex` 在已读（G-02）与同步之间共享。
- `connWrite` 串行所有 WS 写（与 N-01 叠加）。

### 数据库事务
- 仅 3 处显式事务；批量插入 100 条消息是逐条还是批量？`batchInsertMessageList` 使用批量 Create（单条 SQL 多值）但**无事务包裹**，部分失败会留下部分数据（`conversation_msg.go:728-758`）。

### 错误处理
- 统一 `errs.CodeError`，错误链有 `Wrap/Unwrap`，支持 `CodeError` 透传（`openimsdk/tools/errs`）。
- 问题：**大量 `_ =` 忽略错误**（事件入队、部分 DB 操作、`os.Remove`）；错误码未集中枚举，散落在 `sdkerrs` 与 `errs` 两处。

### 重试机制
- 只有两处：WS 写重试（N-02，过度）与 `writeBinaryMsgAndRetry`；HTTP **零重试**。
- 消息发送无自动重试（M-02）。
- 结论：**重试策略既不统一也不对称**。

### 超时控制
| 环节 | 超时 | 可控性 |
|---|---|---|
| HTTP | 10s | Client 级，不可按接口配置 |
| WS 请求 | 10s | 常量，不可配置 |
| 连接读 | 30s | 常量 |
| Logout 注销 | 20s | 传参 |
| WASM DB | 5s | 常量，超时 panic |
| 事件入队 | 调用方传（默认 0=不超时？见 `sendCmd`） | 由各 Trigger 指定 |

### 日志与可观测性
- zap + 结构化字段（operationID 贯穿：`long_conn_mgr.go:730-733`）；慢 SQL >200ms 告警。
- **缺 metrics/tracing**：无 Prometheus/OpenTelemetry；只有日志。
- 日志脱敏：token 出现在 WS URL 日志中（`long_conn_mgr.go:805` 打印含 `token=` 的 URL）——**敏感信息落盘风险【源码确认】**，列为 P2。

### 单元测试 / 集成测试
- 26 个 `_test.go`：`pkg/db/*` 有模型测试，`internal/*` 少量，`test/`、`msgtest/` 为**需真实 Server 的 e2e**（`msgtest/config.go` 指向 127.0.0.1:10002/10001）。
- 无 mock 框架、无并发/竞态测试、无 WASM 测试。
- 结论：**测试覆盖偏低，关键链路（网络串行、去重、重连）无自动化验证**。

### 构建与发布
- 官方 Release 产物：Android AAR、iOS xcframework（`sdk-releaser.yml`）。
- 桌面与 WASM 无产物；CI 仅 ubuntu + wasm 构建。
- 无版本化 CHANGELOG 机制（仅 git tag）。

## 12.3 按严重度汇总

| 级别 | 数量 | 编号 |
|---|---:|---|
| P0 | 2 | N-01、M-01 |
| P1 | 15 | N-02、N-03、N-04、N-06、M-02、M-07、S-01、S-02、S-03、G-04、E-01、E-04、L-01、L-04、P-01/P-05 |
| P2 | 20 | N-05、N-08、N-09、M-03、M-04、M-05、S-04、G-01、G-02、E-02、E-03、L-02、L-05、P-02、C-03、日志脱敏等 |
| P3 | 6 | N-07、S-05、M-06、I-09 等 |

## 12.4 明确"不是问题"的项（避免误报）

1. **消息重复显示**：不存在。ClientMsgID 主键 + 占位改写保证正文不重复。
2. **撤回后残留**：有本地删除 + 服务端通知，路径完整（`revoke.go`、`notification.go:165`）。
3. **单例导致线程不安全**：不成立，关键状态有锁/原子操作。
4. **Gob 编码在 WASM 不可用**：不成立，WASM 同样用 Gob（纯 Go），仅浏览器 Ping 帧不支持改用文本 ping。
5. **未关闭 DB 导致崩溃**：Logout 会 `db.Close`，仅 UnInitSDK 路径缺失（L-01）。
