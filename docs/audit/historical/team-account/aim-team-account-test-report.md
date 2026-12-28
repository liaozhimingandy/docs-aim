---
title: "AIM 团队系统账号 — 测试报告（TEST REPORT）"
description: "测试原则：**只记录实际执行过的结果**，不以 Mock 冒充真实集成，不把\"编译通过\"写成\"功能可用\"。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-team-account-reports
  path: "AIM_TEAM_ACCOUNT_TEST_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


测试原则：**只记录实际执行过的结果**，不以 Mock 冒充真实集成，不把"编译通过"写成"功能可用"。

---

## 1. 已验证（真实执行）

| # | 测试项 | 环境/命令 | 结果 |
| --- | --- | --- | --- |
| T1 | 服务端全量编译 | `D:\temp\im\go-win\go\bin\go build ./...`（aim-server） | ✅ 通过 |
| T2 | 服务端静态检查 | `go vet ./pkg/accountnotify/... ./pkg/auth/... ./internal/api/... ./internal/rpc/msg/...` | ✅ 无告警 |
| T3 | 通知服务单测（12 项） | `go test ./pkg/accountnotify/...` | ✅ 通过：幂等重复投递只发一条、并发同事件只成功一次、不同设备各一条、非通知事件不落台账、投递失败标 failed、失败后重试成功且只补一条、文案含设备不含 IP、critical 判定、`Ex` JSON 结构、Disabled 只记台账、非法事件被拒、nil Service 安全 |
| T4 | 消息白名单单测 | `go test ./internal/rpc/msg/...` | ✅ 通过：服务端代发团队消息放行；**客户端伪造 SendID（MsgFrom=用户）被拒**；普通用户不收特殊待遇；空配置=功能关闭；配置含空格仍生效 |
| T5 | 空库全量迁移 | 隔离容器 `aim-team-test-pg`（postgres:19.0，127.0.0.1:55433，库 `aim_team_test`），`AIM_TEST_DSN=... go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase` | ✅ `empty-database migrate OK: tables=48 migrations=31`；二次 Migrate 幂等 |
| T6 | 台账幂等（真实 PG） | `TestAccountEventStoreClaim` | ✅ 首次认领 true；pending 重复 false；sent 后 false；failed 后可重新认领；`Retryable` 只返回冷却 5 分钟后的 failed，且事件类型/用户/元数据重建正确 |
| T7 | 系统账号种子（真实 PG） | `TestAimTeamAccountSeeded` | ✅ `nickname=AIM 团队`、`user_name=aim_team`、`app_manager_level=3`、`ex` 非空 |
| T8 | SDK Core 通知解析 | `go test ./sdk_struct/ -run "TestParseAccountNotification\|TestMsgStructIsAimTeam\|TestAccountNotificationDefaultSeverity"` | ✅ 4/4：正常解析、非法输入拒绝、官方身份只认 SendID（普通用户同构 Ex 不被认作官方）、severity 缺省归一、未知 action 不可渲染 |
| T9 | SDK Core 受影响包编译 | `go build ./sdk_struct/`、`go vet ./sdk_struct/`、`gofmt -l` | ✅ 通过、无差异 |
| T10 | Android 受影响模块编译 | `gradle --no-daemon :core:model:compileDebugKotlin :feature:chat:compileDebugKotlin :feature:conversations:compileDebugKotlin` | ✅ BUILD SUCCESSFUL |
| T11 | Web 类型检查 | `npx tsc -b` | ✅ 无错误 |
| T12 | Web 单测 | `npx vitest run tests/aimTeam.test.ts` | ✅ 3/3：身份只认 user_id、解析元数据、拒绝非法与未知动作 |
| T13 | Web 生产构建 | `npx vite build` | ✅ 成功（34.7s） |

### T3/T5/T6/T7 的关键证据

- T5 输出：`=== RUN TestMigrateEmptyDatabase / migrate_empty_test.go:192: empty-database migrate OK: tables=48 migrations=31 / --- PASS`
- T6/T7 输出：`--- PASS: TestAccountEventStoreClaim (0.28s) / --- PASS: TestAimTeamAccountSeeded (0.19s)`
- 隔离库与生产库彼此独立：生产栈容器为 `aim-postgres`（未连接、未迁移、未改配置）。

---

## 2. 未执行（阻塞，不计入完成）

| # | 测试项 | 阻塞原因 | 状态 |
| --- | --- | --- | --- |
| U1 | 注册成功 → 自动出现 AIM 团队会话 + 收到欢迎通知 | 需运行完整服务栈（discovery/redis/kafka/msg/conversation RPC）与账户中心测试环境；本轮禁止部署 | BLOCKED |
| U2 | 重复回调不产生第二条欢迎通知（端到端） | 同上（幂等已在 T6 用真实 PG 验证到存储层，未到 HTTP 端到端） | BLOCKED |
| U3 | 注册失败不产生成功通知 | 需 Logto 失败场景 | BLOCKED |
| U4 | 首次登录 / 老设备再次登录 / 新设备登录 判定 | 需真实登录链路 | BLOCKED |
| U5 | Token 刷新、WS 重连、后台恢复不通知 | 需真实客户端会话 | BLOCKED（代码路径不产生事件） |
| U6 | 异常登录、密码修改/重置、MFA、禁用/恢复 | 账户中心无事件来源 | BLOCKED（依赖缺失，未伪造） |
| U7 | 设备撤销通知 | 需真实设备与登录态 | BLOCKED（代码已挂钩，未端到端） |
| U8 | 在线多端实时同步、未读数、已读同步 | 需运行服务端 | BLOCKED |
| U9 | 离线 Push 送达、离线后补历史 | 无 FCM/APNs 配置 | BLOCKED |
| U10 | 安全测试：越权查看他人通知、篡改 user_id | 需运行服务端做黑盒 | BLOCKED；仅 T4 覆盖"伪造发送者"这一层 |
| U11 | Android 真机/AVD 运行、跨账号验证 | 需可运行服务端与测试账号 | BLOCKED |
| U12 | iOS 构建与测试 | 需 macOS Runner + push 授权 | BLOCKED |

---

## 3. 明确未做的事（避免误解）

- 没有用 Mock 数据冒充"服务器通知"；
- 没有在客户端构造官方账号消息；
- 没有连接生产数据库、没有执行生产迁移、没有部署 Server、没有修改 Logto 配置、没有发版；
- 没有 push / merge / 打正式 tag。

---

## 4. 结论

- **已编码**：Server（完整）、SDK Core（解析层）、Android、Web。
- **已编译**：Server、SDK Core（受影响包）、Android（受影响模块）、Web（tsc + vite）。
- **自动化测试通过**：T3、T4、T5、T6、T7、T8、T11、T12。
- **真机运行 / 跨账号验证 / Push 送达 / iOS 构建**：全部未执行。

→ 按任务书口径，整体状态为 **AIM_TEAM_ACCOUNT_NOTIFICATIONS_PARTIAL**。