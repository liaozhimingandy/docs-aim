---
title: AIM 即时通讯可靠性多轮测试报告
---

# 多轮可靠性测试报告

> 测试日期：2026-12-29（Asia/Shanghai）  
> 测试范围：aim-server、aim-core-sdk、Android、iOS、Web  
> 结果口径：仅记录真实执行的命令和结果；未执行的轮次明确标记 `NOT_EXECUTED`，不将单测、编译或静态检查等同于端到端可靠性通过。

## 1. 测试环境与基线

| 项 | 实际情况 |
| --- | --- |
| 执行环境 | Windows 本地 `LAPTOP-HT3FI4CQ`（代码修复、Go 单测）；Linux 云主机 `vm`（Web 类型检查/单测/lint） |
| aim-server | `main@386986a`，本轮修复提交 `9f9e510`；Go 1.27.5 windows/amd64（`D:\temp\im\go-win\go\bin\go.exe`） |
| aim-core-sdk | `feat/official-account@9ec1bc9`，本轮修复提交 `527b3e0`；同上 Go 工具链 |
| Android chat | `fix/audit-video-http-client@6827e24`，工作区干净，未修改、未构建 |
| iOS chat-ios | `feat/v27-quality@b1d6d68`，工作区原有 10 项未提交改动未触碰；无 Xcode |
| Web aim-web | 云主机 `/home/user/aim-web` `fix/audit-web-seq-and-session@28853e3`，含其他任务未提交改动，仅只读检查 |
| 隔离测试环境 | **缺失**：无法确认有隔离的 PostgreSQL/Redis/Kafka/RustFS/LiveKit 测试实例；本地 Docker 不可用；未连接生产库、未向真实用户发消息 |
| CGO/race 环境 | Windows MinGW 为 32 位，`cc1.exe: sorry, unimplemented: 64-bit mode not compiled in`，SDK CGO 包与 `go test -race` 不可用 |

## 2. 第一轮：基础功能测试

**执行状态：NOT_EXECUTED（端到端）**

原定验证项与当前证据：

| 验证项 | 状态 | 说明 |
| --- | --- | --- |
| 用户 A/B 登录 | NOT_EXECUTED | 无隔离测试账号与运行环境 |
| A 添加 B 为好友 | NOT_EXECUTED | 同上 |
| A 向 B 发送文本、B 实时接收、B 回复 A | NOT_EXECUTED | 仅完成代码链路梳理与单测；不能以单测替代 |
| A 发送图片/文件/语音 | NOT_EXECUTED | 对象存储与上传链路未验证 |
| A 创建群、邀请 B、群内互发 | NOT_EXECUTED | 无隔离群测试账号 |
| 删除好友、成员退群 | NOT_EXECUTED | 同上 |
| 历史查询、会话列表、未读数、已读同步 | NOT_EXECUTED | 服务端修复了越权/边界/缓存失效，但无端到端对账 |
| 消息撤回、Reaction | NOT_EXECUTED | 仅 Web 单测有覆盖；撤回/Reaction 跨端未执行 |
| 数据库最终结果、SDK 本地状态、UI 状态逐项核对 | NOT_EXECUTED | 无测试 DB 与客户端运行实例 |

## 3. 第二轮：并发压力测试

**执行状态：NOT_EXECUTED；所有性能指标 NOT_MEASURED**

| 场景 | 目标规模（任务书） | 实际执行规模 |
| --- | --- | --- |
| 单聊连续发送 | 10 条/秒 | 0（未执行） |
| 单聊并发发送 | 10 个发送任务 | 0（未执行） |
| 群聊连续发送 | 20 条/秒 | 0（未执行） |
| 多用户并发 | 50 个测试用户 | 0（未执行） |
| 多群并发 | 10 个测试群 | 0（未执行） |
| 单会话历史消息 | 10,000 条 | 0（未执行） |
| 多会话历史消息 | 100 个会话 | 0（未执行） |
| 重复提交同一消息 | 幂等验证 | 0（未执行） |
| 并发补拉 | 10 个并发任务 | 0（未执行） |

声明：以上为测试目标，不是生产容量承诺；本轮未获得任何消息延迟、CPU、内存、DB/Redis/Kafka 负载、Goroutine 或本地队列长度实测数字，故不填写推测值。

## 4. 第三轮：弱网测试

**执行状态：NOT_EXECUTED**

| 注入场景 | 状态 | 备注 |
| --- | --- | --- |
| 高延迟、网络抖动、丢包、突然断网与恢复 | NOT_EXECUTED | 无客户端/服务端隔离测试网络 |
| Wi-Fi ↔ 移动网络切换 | NOT_EXECUTED | 无真机/网络模拟 |
| DNS 解析失败、WebSocket 握手超时 | NOT_EXECUTED | 同上 |
| 请求超时但服务端已成功处理 | NOT_EXECUTED | 代码层修复了回查 nil/DB 错误防护，未动态复现 |
| ACK 丢失、上传/下载中断 | NOT_EXECUTED | 无故障注入工具与隔离环境 |

因此“消息是否自动恢复发送、是否重复、是否永久卡发送中、是否正确补拉/未读数/在线状态”等问题在本轮**没有动态结论**，详见 [im-chaos-test-report.md](./im-chaos-test-report.md)。

## 5. 第四轮：进程和服务故障测试

**执行状态：NOT_EXECUTED**

- Android App 被系统杀死、iOS App 被终止、Web 刷新、客户端主动退出：未执行。
- 服务端进程重启、WebSocket 服务重启、Redis 重启、Kafka 暂时不可用、数据库短暂不可用、对象存储短暂不可用：未执行；未连接生产环境，严禁在生产执行故障注入。
- 静态修复关联：SDK `getLostSeqListWithLimitLength` 限额、`SyncAllConversationHashReadSeqs` 新会话事件补齐、服务端已读/推送错误向上传递已提交，但“进程退出后未发送消息恢复、ACK 丢失状态恢复、重启后补拉与未读一致性”仍需隔离环境验证。

## 6. 第五轮：多设备同步测试

**执行状态：NOT_EXECUTED**

原定 Android + Web、Android + iOS、多设备同步场景（发送/撤回/已读/删除会话/离线补齐/同时发送/旧连接恢复）均未实际执行。静态审计发现并修复了 SDK 补拉新会话不触发 UI 变更事件的问题；Web 单测验证了 Seq 大整数排序；但多设备之间的消息顺序、Seq 与未读数一致性无实测证据。详见 [im-multi-device-test-report.md](./im-multi-device-test-report.md)。

## 7. 第六轮：长时间稳定性测试

**执行状态：NOT_EXECUTED**

- 30 分钟 / 2 小时 / 8 小时稳定性测试未执行；没有连接断开次数、重连成功率、消息丢失/重复/乱序数、延迟分位、CPU、内存、Goroutine、连接池、Kafka Lag 或客户端队列积压的实测数据。
- 唯一较长耗时记录为 Web 单测环境启动耗时（394.72s，jsdom 创建 14 次约 251.82s），这是测试运行开销，不是产品性能指标，不能用于稳定性结论。

## 8. 消息一致性专项测试

**执行状态：NOT_EXECUTED（端到端对账）**

| 对账集合/检查 | 状态 |
| --- | --- |
| 发送端集合 vs 服务端持久化集合 vs 接收端收到集合 vs 接收端本地持久化集合 | NOT_EXECUTED |
| 同一 MsgID 多条记录、同一 Seq 对应不同消息、历史补拉前后数量一致、内容/状态一致 | NOT_EXECUTED |
| 发送总数、服务端持久化数、接收端收到数、接收端持久化数、丢失数、重复数、乱序数、最终一致数、未完成数 | NOT_MEASURED |
| 单元级不变量验证 | 已执行部分：服务端已读区间边界/乱序取 max/越权拒绝；SDK 缺口列表上限、方向语义、Quote/超时回查防护；Web Seq BigInt 排序单测 |

**结论**：没有服务端数据库与接收端本地数据的交叉核对，不能宣称任何一致性指标。任何数量差异定位到具体 MsgID 的对账报告尚未生成。

## 9. 安全权限测试

**执行状态：静态审计 + 单测执行；真实 API/WS 攻击面验证 NOT_EXECUTED**

| 检查项 | 本轮结果 |
| --- | --- |
| 未登录访问消息 | 代码：网关对缺少连接身份返回 `ErrNoPermission`；单测 `access_control_test.go` 覆盖无身份拒绝；HTTP/WS 实测 NOT_EXECUTED |
| Token 过期后发送消息 | 源码存在认证链路；未做过期 Token 实测（NOT_VERIFIED） |
| 伪造发送者 ID | 网关注入连接认证上下文覆盖 `SendID`/`MsgFrom`（已有代码 + 静态审计）；真实伪造请求 NOT_EXECUTED |
| 读取其他用户消息 / 改他人已读 | 已修复 `userID` 信任问题并加会话访问校验；新增单测覆盖伪造 userID 拒绝；WS/HTTP 端到端 NOT_EXECUTED |
| 非群成员/被禁言者向 SuperGroup 发送 | 已修复 SuperGroup 提前返回绕过；未做真实群账号攻击测试 |
| 黑名单、被移除成员、退出登录旧 Token | 未动态验证（NOT_VERIFIED） |
| 文件越权下载、Seq 越权查询、消息内容注入 | 未执行（NOT_EXECUTED） |
| WebSocket 跨账号泄漏、多设备 Token 混用 | 未执行（NOT_EXECUTED） |

## 10. 本轮实际执行的自动化与静态检查汇总

| 仓库 | 命令 | 结果 | 备注 |
| --- | --- | --- | --- |
| aim-server | `go test -count=1 ./...`（`GOCACHE=D:\temp\im\.gocache`） | `exit 0`；43 个包 `ok`；无 `FAIL` | 最终提交后执行 |
| aim-server | `go test -count=1 ./internal/rpc/msg/... ./internal/msgtransfer/... ./internal/msggateway/... ./pkg/common/storage/...` | `exit 0` | 核心修复包回归 |
| aim-server | `go vet ./internal/rpc/msg/... ./internal/msgtransfer/... ./internal/msggateway/... ./pkg/common/storage/cache/redis/...` | `exit 0` | 定向 |
| aim-core-sdk | `go test -count=1 ./internal/conversation_msg/... ./pkg/network/... ./event/... ./core/... ./pkg/syncer/...` | `exit 0` | `pkg/syncer` 无测试文件 |
| aim-core-sdk | `go vet ./internal/conversation_msg/...` | `exit 0` | 定向 |
| aim-core-sdk | `go test ./...`（基线） | 24 包 `ok`，19 包 `[build failed]` | 32 位 MinGW CGO 阻塞，NOT_VERIFIED |
| aim-core-sdk | `go test -race ./...` | 未执行 | 同上，NOT_VERIFIED |
| aim-web（vm） | `npx tsc -b --pretty false` | `exit 0` | 类型检查通过 |
| aim-web（vm） | `npx vitest run tests/unit` | `exit 0`；14 文件 62 用例通过；394.72s | 日志 `/tmp/aim-web-unit.log` |
| aim-web（vm） | `npx oxlint` | `exit 0`；0 errors / 78 warnings | 日志 `/tmp/aim-web-lint.log` |
| Android | Gradle/单测/Compose/AAR 检查 | NOT_EXECUTED | 标记 NOT_VERIFIED |
| iOS | Swift/Xcode/XCFramework 检查 | NOT_EXECUTED | 无 Xcode，标记 NOT_VERIFIED |

### 新增并已运行的回归测试

- `aim-server/internal/rpc/msg/access_control_test.go`：伪造 `userID` 越权拒绝、无身份拒绝、`validateReadSeqBound` 边界、`resolveMaxReadSeq` 乱序/负值。
- `aim-core-sdk/internal/conversation_msg/message_check_gap_test.go`：10 亿 Seq 区间/方向/小范围/非法区间。

## 11. 自动化测试体系建设状态

| 能力 | 状态 | 说明 |
| --- | --- | --- |
| 已修复问题的长期回归单测落入仓库 | DONE（核心纯逻辑） | 见上两文件，已随修复 Commit `9f9e510` / `527b3e0` 提交本地 |
| 隔离测试用户/好友/群自动创建 | NOT_IMPLEMENTED | 依赖隔离环境和测试账号池，未执行 |
| 并发/弱网/故障注入/长稳/对账自动化套件（reliability/chaos/load/integration） | NOT_IMPLEMENTED / BLOCKED | 本轮未能安全搭建真实服务环境；不得用 Mock 结果冒充可靠性通过 |
| 可重复回归命令与前置条件 | DOCUMENTED | 见 [im-regression-test-guide.md](./im-regression-test-guide.md) |
| 测试数据自动清理（仅清理带测试标记数据） | NOT_IMPLEMENTED | 无测试数据写入，不涉及清理 |

## 12. 指标表

| 指标 | 测量要求 | 本轮结果 |
| --- | --- | --- |
| 消息发送成功率 | 客户端与服务端交叉核对 | NOT_MEASURED |
| 消息持久化成功率 | 服务端真实数据库核对 | NOT_MEASURED |
| 消息接收成功率 | 接收端本地数据核对 | NOT_MEASURED |
| 消息重复率 | 按 MsgID 统计 | NOT_MEASURED |
| 消息丢失率 | 发送与接收集合对账 | NOT_MEASURED |
| 消息乱序率 | 按会话 Seq 检查 | NOT_MEASURED |
| 消息发送延迟（平均/P95/P99） | 实测 | NOT_MEASURED |
| 实时投递延迟 | 服务端到接收端 | NOT_MEASURED |
| 重连成功率 | 断线测试统计 | NOT_MEASURED |
| 补拉成功率 | 离线消息对账 | NOT_MEASURED |
| 多设备一致率 | 不同设备消息集合对账 | NOT_MEASURED |
| 会话一致性 | 未读数和最后消息对账 | NOT_MEASURED |
| 内存增长 | 长时间测试 | NOT_MEASURED |
| CPU 使用率 | 压力测试 | NOT_MEASURED |
| Goroutine 数量 | Go 服务端 | NOT_MEASURED |
| 本地队列积压 | SDK | NOT_MEASURED |
| 数据库查询耗时 | 慢查询与性能分析 | NOT_MEASURED |