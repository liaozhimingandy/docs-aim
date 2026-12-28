---
title: "AIM 缺陷修复第二轮（审计遗留 4 项）"
description: "对应上一轮 AIM_BUG_FIX_REPORT.md §4「未修复清单」。本轮把 4 项全部落成代码，其中 3 项完整修复、1 项（WEB-02）修复 Web 端 JS 传输链路、wasm 链路待 SDK Core 同步。"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_BUG_FIX_ROUND2_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


对应上一轮 `AIM_BUG_FIX_REPORT.md` §4「未修复清单」。本轮把 4 项全部落成代码，其中 3 项完整修复、1 项（WEB-02）修复 Web 端 JS 传输链路、wasm 链路待 SDK Core 同步。

**结论：`AIM_BUG_FIX_ROUND2_PARTIAL`**（已编码 4/4、已编译 4/4、自动化测试 4/4；部署态 E2E 与真机回归未做，原因见 §5）

---

## 1. 修复清单

| 编号 | 级别 | 仓库 | 状态 | 关键改动 |
|---|---|---|---|---|
| WEB-01 | P1 | aim-web | 已修复 | `seq` 全链路按十进制字符串流转，排序改 BigInt 比较 |
| WEB-03 | P2 | aim-web | 已修复 | 登录态由 `localStorage` 改 `sessionStorage`，含旧会话迁移与跨标签广播 |
| SER-05 | P2 | aim-server | 已修复 | 生命周期瞬态事件 `IsSendMsg=false`，不再分配 seq、不再写 `im_message` |
| WEB-02 | P2 | aim-server + aim-web | 部分修复 | token 改走 `Sec-WebSocket-Protocol`；wasm 传输未覆盖 |

提交：
* server `82189ba`、`185920f`（分支 `feat/ephemeral-messages`，已推送）
* web `c83bf4c`、`09dc1e4`（分支 `fix/audit-web-seq-and-session`，已推送）

---

## 2. WEB-01（P1）seq 精度

**问题**：`AIMClient.ts` / `WasmAIMClient.ts` 有 5 处 `Number(raw.seq)`，把服务端下发的 int64（protojson 里是字符串）转成 JS 数字，超过 2^53 后相邻 seq 会塌陷成同一个值，导致会话内排序错乱、分页游标判重失效。

**改法**：
* `src/utils/message-order.ts` 新增 `normalizeSeq`（输出十进制字符串、去前导 0、0/非法值归一为 `undefined`）与 `parseSeqBig`（BigInt）。
* `compareMessageOrder` 改用 BigInt 比较，不再用 `sa - sb`。
* 5 处转换点全部换成 `normalizeSeq(...)`：`AIMClient.ts:650`、`:688`，`WasmAIMClient.ts` 的发送回执、引用消息回执、转发/合并回执、推送映射各一处。
* `SdkMsg.seq` 类型放宽为 `number | string`，`MessageData.seq` 本来就是 `number | string`。
* 分页游标用的是 `clientMsgID`（不是 seq），已确认无需改动。

**证据**：`tests/unit/messageOrder.test.ts` 7 个用例，含 `'9007199254740992'` vs `'9007199254740993'` 相邻大整数排序；同时把一个真实限制写进用例——入参若已经是 JS number，精度在字面量阶段就丢了，只能靠服务端/协议按字符串下发。

---

## 3. WEB-03（P2）token 存储位置

**问题**：`localStorage['aim.session']` 存明文 token，XSS 可读、浏览器重启后仍在、同源其它标签页共享。

**改法**：
* `src/utils/authSession.ts` 统一收口：`loadStoredSession/saveStoredSession/removeStoredSession` 改读写 `sessionStorage`（作用域=当前标签页，关标签页即失效）。
* `migrateLegacySession()`：首次读取时把旧的 `localStorage` 会话搬到 `sessionStorage` 并删除明文残留。
* `AIMClient.initialize()` 不再自己 `JSON.parse(localStorage)`，改走 `loadStoredSession()`（连带补上 token 过期校验）；`AIMClient`、`WasmAIMClient`、`rtc/client.ts` 里的直接读写全部替换。
* `AppShell` 的跨标签同步：`sessionStorage` 不触发 `storage` 事件，改为 `BroadcastChannel('aim.session.logout')`，只在用户显式退出时广播（被动失效不跨标签踢人）。

**代价（需知悉）**：新开标签页需要重新登录（刷新当前标签页不受影响）。这是「不把 token 长期留在磁盘」的必然代价。

**证据**：`tests/unit/authSession.test.ts` 5 用例（含迁移用例、过期/损坏清理、退出只清会话）。

---

## 4. SER-05（P2）生命周期事件不占 seq

**问题**：`broadcastLifecycleEvent` 显式设置 `IsSendMsg=true`，走的是 `SendMsg → sendMsgSingleChat/GroupChat → MsgToMQ`。`msgtransfer` 的 `categorizeMessageLists` 只有 `IsSendMsg()` 为真才把消息放进 `storageMsgList`，于是瞬态事件照样被分配 `conversation_seq` 并写入 `im_message`，污染历史分页与 seq 游标，接收端还会把它当一条真实消息入库。

**改法**：`internal/api/ephemeral.go` 的 `IsSendMsg` 由 `true` 改为 `false`（保留 `IsHistory/IsPersistent/IsOfflinePush/IsUnreadCount/IsConversationUpdate` 全 false）。改后该消息只进 `notStorageNotificationList`，直接走 push topic 投递，与撤回通知（`MsgRevokeNotification`）完全同一条链路。

**顺带修掉的测试债**：迁移 0030 让 `im_message_lifecycle` 等表通过外键引用 `im_message`，`pg_integration_test.go` 的 `truncate im_message` 被 PostgreSQL 拒绝（`SQLSTATE 0A000`）。已改为 `truncate ... cascade`，此前失败的 3 个集成测试恢复 PASS。

**注意**：这一项的正确性靠「代码路径 + 现有测试不回归」保证，没有专门断言"事件不落库"的集成测试（要覆盖需起 Kafka + msgtransfer，本轮环境不具备），已在 §5 如实标注。

---

## 5. WEB-02（P2）token 离开 URL

**问题**：`AIMClient.ts:127` 把 token 拼在 WS URL query 里，会被网关/代理访问日志、Referer、浏览器历史留存。

**改法（服务端）**：
* `internal/msggateway/context.go`：`parseByQuery` 在 query 没有 token 时，从 `Sec-WebSocket-Protocol` 里取 `aim.token.<jwt>` 前缀的值；新增 `tokenFromSubprotocols`。
* `internal/msggateway/ws_server.go`：Upgrader 增加 `Subprotocols: []string{"aim.v1"}`，保证浏览器要求的"服务端必须回显其中一个子协议"成立。
* `internal/msggateway/constant.go`：新增 `WebSocketSubprotocol/SubprotocolTokenPrefix`。
* query 里带 token 的老客户端（Android / iOS / SDK Core）行为不变，`checkInfo` 的 token 非空校验没有放宽。

**改法（Web 端）**：
* 新增 `src/services/aim-client/gateway-url.ts`：`buildGatewayURL`（可带/不带 token）与 `gatewaySubprotocols`（`['aim.v1', 'aim.token.<jwt>']`）。
* `AIMClient.connect()` 默认用子协议握手；握手阶段失败立即 reject（不再白等 12 秒超时），再降级到"token 回 query"的旧握手，兼容尚未升级的网关。

**证据**：
* `internal/msggateway/context_token_test.go`（纯解析层）+ `handshake_subprotocol_test.go`（真握手）：用与生产相同的 Upgrader 起 `httptest` 服务，按浏览器方式拨号，断言①服务端回显 `aim.v1`、②token 从子协议取到、③query token 老客户端仍可用、④两边都没 token 时返回 401。
* `tests/unit/gatewayUrl.test.ts`：断言不传 token 时 URL 里不出现 `token`，降级路径仍保留 query 形式。

**仍未覆盖**：Web 的 wasm 传输（`WasmAIMClient`，WS 由 SDK Core 内部 dial）仍把 token 放在 query 里。要彻底关闭需要改 SDK Core 的 WS 拨号并重新产出 wasm 产物，属独立一轮工作，未在本轮动。

---

## 6. 验证证据（真实执行）

服务端（容器 `golang:1.27-alpine`，模块缓存卷 `aim-gomod`）：
```
go build ./...                                                   → 无输出
go vet ./internal/msggateway/... ./internal/api/...              → 无输出
go test ./internal/msggateway/... -run 'Handshake|Subprotocol'   → 3/3 PASS
go test ./pkg/common/storage/database/pg/...                     → ok 15.3s
go test ./internal/... ./pkg/...（AIM_PG_DSN=aim_ephemeral_test） → 无 FAIL
```

Web（云主机 node v22 / npm 10.9.9）：
```
npx tsc -b --noEmit   → 无错误
npx vitest run        → 11 files / 51 tests 全 PASS（新增 messageOrder 7 项、gatewayUrl 5 项）
npx vite build        → built in 29.93s
```

---

## 7. 本轮没有做的事（不得视为已完成）

| 项 | 状态 | 原因 |
|---|---|---|
| 网关新代码部署与新握手线上验证 | BLOCKED | 未获授权部署；生产库/生产容器全程未连 |
| 浏览器真实登录 + 断线重连 E2E | BLOCKED | 需要把新网关跑起来，同上 |
| Web wasm 传输的 token 出 URL | 未做 | 属 SDK Core 改动 + wasm 产物重出，独立一轮 |
| WEB-03 配套 CSP | 未做 | 与前端部署链路相关，本轮只做存储面收口 |
| 「生命周期事件不落库」的自动化断言 | 未做 | 需 Kafka + msgtransfer 环境 |
| Android / iOS 回归 | 未跑 | 本轮未改客户端代码 |

因此本轮结论只能是 `AIM_BUG_FIX_ROUND2_PARTIAL`；上一轮的全系统结论 `AIM_FULL_SYSTEM_AUDIT_PARTIAL` 不因本轮升级为 COMPLETE。