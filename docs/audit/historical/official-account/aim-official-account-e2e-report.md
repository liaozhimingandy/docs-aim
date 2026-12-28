---
title: "AIM 官方账号跨端 E2E 报告（E2E）"
description: "状态：**服务端级 A–G COMPLETE（7/7 场景有真实断言，B 的\"真实投递\"标注环境阻塞）／客户端级三端联调 NOT EXECUTED** - 测试对象：真实 handler + 真实 PostgreSQL（aim_team_test），入口 TestOfficial"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_E2E_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：**服务端级 A–G COMPLETE（7/7 场景有真实断言，B 的"真实投递"标注环境阻塞）／客户端级三端联调 NOT EXECUTED**
- 测试对象：真实 handler + 真实 PostgreSQL（`aim_team_test`），入口 `TestOfficialE2EScenarios`

---

## 1. 测试为什么这样分层

| 层 | 能验证什么 | 本机能不能做 |
| --- | --- | --- |
| 服务端 API + DB | 权限、幂等、状态机、受众计算、审计、跨端状态一致性 | ✓ 能做，已做 |
| 客户端 UI（Android/iOS/Web） | 页面渲染、加载/空/错误态、断网、真实登录态 | ✗ 需要设备登录态；iOS 还需要 macOS 构建 |
| 真机推送到达 | 系统通知栏是否出现 | ✗ 需要厂商凭据 + 设备 token |

因此本报告只声明服务端层结论，客户端层如实标记未执行。**没有伪造任何 E2E 结果。**

---

## 2. 场景与断言

运行命令：

```powershell
$env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
go test ./internal/api -run TestOfficialE2EScenarios -count=1 -v
```

实测结果：`--- PASS: TestOfficialE2EScenarios (0.45s)`

### A. 普通用户搜索 → 查看主页 → 关注 → 接收动态

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| A/1 关键词搜索 | `total >= 1` | PASS |
| A/2 关注前详情 | `followed == false` | PASS |
| A/3 关注 | 成功返回 `follower_count` | PASS |
| A/4 关注后详情 | `followed == true` | PASS |
| A/5 关注者 feed | `total >= 1`，能读到已发布内容 | PASS |

> 注：A/1 最初**失败并暴露真实 bug**——`ListAccounts` 的 count 查询带未使用参数导致 PG 报 `42P18`，搜索直接 500。修复后通过（详见 REAUDIT §3）。

### B. 关注企业官方账号 → 私聊 → 运营人员回复

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| B/1 建立会话 | 返回 `conversation_id` 与官方 `im_user_id` | PASS |
| B/2 运营回复 | 依赖 msg RPC 网关 | **环境阻塞**：本地测试进程无 `msgClient`，返回 `message service unavailable`（测试日志已如实打印，不视作通过） |

未执行部分：真实消息落库、对方收到、会话列表出现、离线 Push。
原因：需要完整编排（api + msg rpc + conversation rpc + redis），本机按规则不启动生产编排。

### C. 企业创建账号 → 申请认证 → 平台审核 → 加成员 → 发布内容

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| C/1 创建账号 | 返回 `official_account_id`，creator 成为 OWNER | PASS |
| C/2 提交认证材料 | 返回 `verification_id` | PASS |
| C/3 平台审核通过 | `approve=true, valid_days=365` | PASS |
| C/4 认证后详情 | `verification_status == VERIFIED` | PASS |
| C/5 添加 EDITOR | 成功 | PASS |
| C/6 EDITOR 发布 | `status == PUBLISHED` | PASS |

### D. 广播 → 通知 → 取消关注后不再收后续普通运营广播

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| D/1 第二个关注者加入 | 成功 | PASS |
| D/2 创建广播 | 返回 `broadcast_id` | PASS |
| D/3 预览受众 | `total_targets == 2` | PASS |
| D/4 开始广播 | `queued == 2`（台账 2 条） | PASS |
| D/5 fan2 取消关注 | 成功 | PASS |
| D/6 再次创建广播 | 成功 | PASS |
| D/7 预览受众 | `total_targets == 1`（**取消关注者被排除**） | PASS |

投递收敛本身的正确性单独测过：`TestOfficialBroadcastDrain`（DELIVERED=2、无重复通知、幂等）。

### E. 运营成员被移除后旧权限失效

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| E/1 移除 EDITOR | 成功 | PASS |
| E/2 用旧身份发布 | **被拒** | PASS |
| E/3 已发布内容仍可见 | `total >= 1`（撤权不回溯内容） | PASS |

### F. 普通用户伪造官方身份发送消息 → Server 拒绝

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| F/1 非成员调 `/account/message/send` | 返回非 0 错误码 | PASS |
| F/2 非成员改账号资料 | 被拒 | PASS |
| F/3 非成员把自己加为 OWNER | 被拒 | PASS |

补充（代码层）：即使成员合法调用，消息也是服务端以官方传输身份代发（`MsgFrom=SysMsgType`），客户端无法自行构造「官方发出」的消息。

### G. 多端操作后关注状态 / 内容 / 会话保持一致

| 步骤 | 断言 | 结果 |
| --- | --- | --- |
| G/1、G/2 同一用户两次读详情 | `followed` / `follower_count` / `post_count` 完全一致 | PASS |
| G/4 另一用户读详情 | `followed == false`（**视角隔离**，不继承他人状态） | PASS |
| G/5 关注列表重建 | 客户端本地缓存丢失后可重建 | PASS |
| G/6 账号停用后关注 | **被拒** | PASS |
| G/7 审计链 | `FOLLOW/UNFOLLOW/MEMBER_REVOKE/MEMBER_ADD` 至少 4 条 | PASS |

> G 的"多端"含义：三端共用同一服务端契约，状态一致性由服务端保证。这里验证的是**服务端不变量**（同一用户任意端读同一份状态、不同用户视角隔离、可重建）。真实三端同时在线的那一步属客户端联调，未执行。

---

## 3. 汇总

| 场景 | 服务端结论 | 客户端结论 |
| --- | --- | --- |
| A 搜索/主页/关注/动态 | PASS | 未执行 |
| B 私聊 | 会话建立 PASS；投递 BLOCKED（无 msg RPC） | 未执行 |
| C 企业入驻全流程 | PASS | 未执行 |
| D 广播与取消关注 | PASS（受众 + 台账） | 未执行（推送到达 BLOCKED） |
| E 撤权即时失效 | PASS | 未执行 |
| F 伪造官方身份 | PASS（拒绝） | 未执行 |
| G 多端一致性 | PASS（服务端不变量） | 未执行 |

---

## 4. 客户端级 E2E 未执行的原因（逐项）

| 端 | 阻塞原因 | 需要什么条件才能做 |
| --- | --- | --- |
| Android | 需要安装 APK 并登录真实账号、连接测试服务端 | 提供可用测试账号 + 允许在 AVD/真机运行；服务端需起 api+msg+redis |
| iOS | iOS 构建 BLOCKED（产物不含官方账号符号、无 macOS） | 授权 SDK/iOS CI push → 出 XCFramework → 编译工程 → 模拟器运行 |
| Web | 代码与单测上一轮已过；未做浏览器端到端操作 | 起 Web dev server + 登录态；可与 A/B/G 场景对齐 |

以上三项都不是"写代码就能过"的环节，属于环境与授权依赖，按规则记录 `BLOCKED / NOT EXECUTED`。