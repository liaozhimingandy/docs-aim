---
title: "AIM_BUG_FIX_REPORT"
description: "提交： * server a1812a2（分支 feat/ephemeral-messages，已推送） * android d873a4e（分支 fix/audit-video-http-client，已推送）"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_BUG_FIX_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 已修复清单（5 项）

| 编号 | 级别 | 仓库 | 修改文件 | 修改内容 | 测试 | 迁移 | SDK API 变更 | 客户端需重建 |
|---|---|---|---|---|---|---|---|---|
| SER-01 | P1 | server | `internal/api/ephemeral.go`、`pkg/common/storage/database/{ephemeral.go,pg/ephemeral.go}` | 新增 `GetMessageSender`，一次性打开前校验 message 属于请求会话 | 新增 `TestEphemeralMessageSenderLookup`；7 项集成测试全 PASS | 否 | 否（HTTP 行为变更） | 否 |
| SER-02 | P1 | server | `internal/api/ephemeral.go` | 发送方本人打开自己的 view_once 不消耗额度 | 集成测试覆盖「不同用户各自一次」 | 否 | 否 | 否 |
| SER-03 | P2 | server | `internal/api/ephemeral.go` | `read` / `get_status` 过滤跨会话 message_id | 同上测试集 | 否 | 否 | 否 |
| SER-04 | P2 | server | `pkg/common/storage/database/pg/ephemeral.go` | 清除正文时一并清 `attached_info/offline_push/at_user_id_list` | `TestEphemeralAfterSendExpireAndPurge` | 否 | 否 | 否 |
| AND-01 | P3 | android | `feature/chat/.../MessageRenderers.kt` | 视频播放共用 OkHttp 单例 + 超时 | `compileDebugKotlin` 通过 | 否 | 否 | 是（下次打包生效） |

提交：
* server `a1812a2`（分支 `feat/ephemeral-messages`，已推送）
* android `d873a4e`（分支 `fix/audit-video-http-client`，已推送）

## 2. 修复前后对比要点

**SER-01**
```
修前：requireMember(conversation_id) → LoadViewOncePayload(message_id) → 返回正文
修后：requireMember → GetMessageSender(message_id) → conversationID != req.conversationID → 403
```

**SER-04**
```sql
-- 修前
update im_message set content='{}', ex=coalesce(...), options=coalesce(...) where server_msg_id=$1
-- 修后
update im_message set content='{}', ex=coalesce(...), attached_info='', offline_push=null,
       at_user_id_list='{}', options=coalesce(...) where server_msg_id=$1
```

## 3. 验证证据

* `go build ./...` → 无输出（成功）
* `go vet ./internal/api/... ./pkg/common/storage/...` → 无输出
* `go test ./internal/... ./pkg/...` → 无 FAIL
* `go test ... -run TestEphemeral -v` → 7/7 PASS（0.65s）
* 空库迁移 → `tables=47 migrations=30` PASS
* `:feature:chat:compileDebugKotlin --offline` → 成功

## 4. 未修复清单（4 项）与原因

> **状态更新（第二轮）**：以下 4 项已在后续一轮落成代码——WEB-01 / WEB-03 / SER-05 已修复，WEB-02 修复 Web 端 JS 传输链路（wasm 待 SDK Core 同步）。
> 详见 `AIM_BUG_FIX_ROUND2_REPORT.md`；提交 server `82189ba`、`185920f`，web `c83bf4c`、`09dc1e4`。

| 编号 | 级别 | 问题 | 不修原因（审计轮当时） |
|---|---|---|---|
| WEB-01 | P1 | seq 用 JS Number | 跨模块类型契约变更（SDK 绑定 + 排序 + 游标），需先补测试再改，按规则不在审计轮盲改 |
| SER-05 | P2 | 生命周期事件落库消耗 seq | 需要改 gateway 投递入口，属架构变更 |
| WEB-02 | P2 | Token 走 WS URL query | 需要服务端同时支持 header/子协议鉴权，属协议变更 |
| WEB-03 | P2 | Token 存 localStorage | 与 WEB-02 一起做才有意义；需要 CSP 配套 |

> 注：WEB-02 与 WEB-03 在总览里合并计为「1 项 P2」，本文件按两个位置分别列出。

## 5. 明确没有做的事

* 没有重构任何成熟模块（没有为了风格统一而重写）。
* 没有改 main、没有部署、没有连生产库、没有 push 到 main。
* 没有为了报告好看而把未验证项写成通过。
