---
title: AIM 即时通讯回归测试指南
---

# AIM 即时通讯回归测试指南

> 适用范围：aim-server、aim-core-sdk、Android、iOS、Web。  
> 原则：任何端到端/故障注入测试必须使用隔离环境与测试账号；不得使用生产账号或生产数据；不得执行不可逆数据库操作、清空数据库或重置生产 Redis/Kafka/对象存储。

## 1. 本轮已落入仓库的回归测试

### 1.1 aim-server（修复提交 `9f9e510`）

- `internal/rpc/msg/access_control_test.go`
  - 覆盖：伪造 `userID` 越权被拒绝、无认证身份被拒绝、`validateReadSeqBound` 上界/边界、`resolveMaxReadSeq` 乱序/负值。

执行命令（Windows 本地，缓存/TMP 指向 D 盘，避免 C 盘空间不足）：

```powershell
$env:GOCACHE='D:\temp\im\.gocache'
$env:TMP='D:\temp\im\.tmp-audit'
$env:TEMP='D:\temp\im\.tmp-audit'
cd D:\temp\im\workspace\aim-server
D:\temp\im\go-win\go\bin\go.exe test -count=1 ./internal/rpc/msg/... ./internal/msgtransfer/... ./internal/msggateway/... ./pkg/common/storage/...
D:\temp\im\go-win\go\bin\go.exe vet ./internal/rpc/msg/... ./internal/msgtransfer/... ./internal/msggateway/... ./pkg/common/storage/cache/redis/...
```

全量单测（已执行通过：43 个包 `ok`）：

```powershell
D:\temp\im\go-win\go\bin\go.exe test -count=1 ./...
```

### 1.2 aim-core-sdk（修复提交 `527b3e0`）

- `internal/conversation_msg/message_check_gap_test.go`
  - 覆盖：10 亿 Seq 大间隙内存有界、reverse/forward 方向语义、小范围、非法区间。

```powershell
$env:GOCACHE='D:\temp\im\.gocache'
$env:TMP='D:\temp\im\.tmp-audit'
$env:TEMP='D:\temp\im\.tmp-audit'
cd D:\temp\im\workspace\aim-core-sdk
D:\temp\im\go-win\go\bin\go.exe test -count=1 ./internal/conversation_msg/... ./pkg/network/... ./event/... ./core/... ./pkg/syncer/...
D:\temp\im\go-win\go\bin\go.exe vet ./internal/conversation_msg/...
```

注意事项：

- 32 位 MinGW 无法编译 SDK 的 CGO/SQLite 包，`go test ./...` 中 19 个 CGO 包会 `[build failed]`；需在具备 64 位 GCC 的 Linux/macOS/Windows 环境补跑 CGO 全量单测。
- `go test -race` 同样需要可用 64 位 C 工具链；本轮未执行，必须标记 NOT_VERIFIED。

### 1.3 Web（云主机 `/home/user/aim-web`，基线 `28853e3`）

```bash
cd /home/user/aim-web
npx tsc -b --pretty false
npx vitest run tests/unit
npx oxlint
```

本轮实测：`tsc` exit 0；`vitest` 14 文件 62 用例通过（394.72s）；`oxlint` 0 errors / 78 warnings。  
注意：该工作区存在其他任务的未提交修改，执行测试切勿 `git checkout`/`git clean`/覆盖文件。

### 1.4 Android / iOS

- Android 需要 Gradle 单测、Compose 页面/生命周期测试、SQLite/网络异常测试、AAR 接口验证；当前机器因 C 盘空间和依赖状态未执行，全部标记 NOT_VERIFIED。
- iOS 需要 macOS + Xcode 运行 Swift 编译、单测、并发安全检查、数据库与 XCFramework 接口验证；当前为 Windows 环境，无法执行，标记 NOT_VERIFIED/阻塞。
- 客户端验证必须使用 SDK Core 构建产物（Android AAR、iOS XCFramework、Web WASM），不得在客户端仓库引入 SDK Core 源码。

## 2. 端到端可靠性测试前置条件（待具备隔离环境后执行）

### 2.1 环境要求

- 独立的 PostgreSQL 测试实例/库、Redis 测试实例/命名空间、Kafka 测试 Topic、RustFS 测试桶/目录、AIM Server 测试进程/容器；禁止指向生产。
- 测试域名/入口使用测试环境配置，不改动正式域名规划（`api/ws/file/rtc.aim.alsoapp.com`）。
- 至少 2 个隔离测试账号 A/B；群聊准备额外账号；所有测试数据带唯一标记，例如 `audit-20261229-<runID>`。
- 不向真实用户发送消息；不修改生产 Nginx/LiveKit/CI。

### 2.2 测试数据清理规则

- 仅清理带本次 `runID` 标记的测试消息、测试会话、测试群、测试用户和临时对象。
- 禁止全表 `TRUNCATE`/清库/清 Redis/清对象存储桶。
- 清理前记录测试账号 ID、消息 ClientMsgID、群 ID 清单，清理后核对无残留。

## 3. 推荐的分层落地顺序

1. **接口/权限集成测试（优先）**：使用隔离账号调用登录、WebSocket 建连、发送单聊/群聊、拉取/已读接口；验证伪造 `userID`、非群成员 SuperGroup 发送、已读超界均被拒绝。
2. **基础双账号链路**：A/B 登录、好友、单聊文本/图片/文件/语音、创建群/邀请/退群、历史查询、会话列表/未读数/已读同步；同时核对服务端 DB 与 SDK 本地 SQLite。
3. **异常与弱网**：代理延迟/丢包/断网/网络切换、请求超时、ACK 丢失、上传中断；重启客户端与测试服务后核对补拉、去重、顺序、状态。
4. **多设备**：Android + Web（或 Android + iOS）相同账号；验证发送、撤回、已读、删除会话、离线补齐、同时发送、旧连接恢复。
5. **并发/负载**：按任务书目标逐步放大（10 条/秒、20 条/秒、50 用户、10 群、10k 历史消息、100 会话），采集延迟、CPU、内存、Goroutine、DB/Redis/Kafka 负载与队列长度。
6. **长稳**：30 分钟 → 2 小时 → 条件允许 8 小时，记录断线/重连成功率、丢失/重复/乱序与资源增长。
7. **一致性对账**：每条测试消息携带唯一测试 ID，记录 ClientMsgID/ServerMsgID/ConversationID/发送与接收时间/Seq/ACK 时间/最终状态；核对四集合（发送端、服务端 DB、接收端收到、接收端本地持久化），任何差异定位到 MsgID。

## 4. 自动化目录建议

在具备隔离环境后建立（不得用 Mock 结果代替真实可靠性测试）：

```text
tests/
├── reliability/
│   ├── message-delivery/
│   ├── message-order/
│   ├── message-dedup/
│   ├── message-retry/
│   ├── offline-sync/
│   ├── reconnect/
│   ├── multi-device/
│   ├── group-chat/
│   ├── session-sync/
│   ├── ack/
│   └── consistency/
├── chaos/
│   ├── network/
│   ├── process/
│   └── infrastructure/
├── load/
├── integration/
└── reports/
```

**当前状态**：该端到端目录尚未实现（缺隔离环境与测试账号）；已落地的仅为核心纯逻辑回归单测（server `access_control_test.go`、SDK `message_check_gap_test.go`）。不得在未执行前声称端到端自动化套件已建成。

## 5. 修复回归检查清单

- [x] aim-server 全量 `go test -count=1 ./...` 通过（43 个包 `ok`）
- [x] aim-server 核心包定向 `go test` 与 `go vet` 通过
- [x] aim-core-sdk 定向 `go test` 与 `go vet` 通过
- [x] Web `tsc` / `vitest tests/unit` / `oxlint` 实际执行（结果见测试报告）
- [ ] aim-core-sdk CGO 全量单测与 `go test -race`（被 32 位 MinGW 阻塞，NOT_VERIFIED）
- [ ] Android Gradle/Compose/AAR 测试（NOT_VERIFIED）
- [ ] iOS Xcode/Swift/XCFramework 测试（无 Xcode，NOT_VERIFIED）
- [ ] 隔离环境双账号基础链路、并发、弱网、故障、多设备、长稳、一致性对账（NOT_EXECUTED）

## 6. 后续建议（按优先级）

1. 给服务端补 `SendSignalMessage` 单测并修复 nil 请求（P1）。
2. 将 `MarkConversationAsRead` 改为 SQL 区间批量更新，并用大未读数单测/集成测试覆盖（P1）。
3. 统一 SDK `SendMessage` 返回值语义、修复 `batchInsertMessageList` 吞错与 Seq 优先排序（P1/P2）。
4. 在 Linux/64 位 CGO 环境运行 SDK 全量单测与 `-race`，在 macOS 运行 iOS 测试。
5. 搭建隔离测试环境后，按本指南第 3 节顺序完成真实端到端与故障注入测试，并更新 9 份质量报告与最终状态。