---
title: "AIM 官方账号平台安全审计"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_SECURITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 对象：本轮新增的官方账号平台（Server 39 个端点、12 张表、消息放行、SDK/三端）。
> 结论口径：**只记录有代码依据的防护**；未实施项在第 8 节单列，不并入「已完成」。

---

## 1. 身份伪造防护

| 攻击 | 防护 | 证据 |
| --- | --- | --- |
| 客户端把 `sender_type=OFFICIAL_ACCOUNT` 塞进普通发送请求 | 服务端在 `internal/rpc/msg/verify.go` 中仅当 **`MsgFrom=SysMsgType` 且 `SendID` 属于官方传输身份** 才按官方身份处理；普通客户端请求的 `MsgFrom` 被服务端覆盖，客户端字段一律忽略 | `verify.go` 官方分支 + `official_verify.go` |
| 直接把自己的 `send_id` 改成官方账号 `im_user_id` | 发送者身份取自 token 解析结果，请求体 `send_id` 不参与判定；官方代发只走 `/official/account/message/send`，该接口用 `official_account_id` 反查 `im_user_id` | `SendOfficialMessage` |
| 客户端伪造认证标识 | `verification_status` 只在 `IMAdminReviewVerification`（平台管理员）中变化，且必须通过 `verifyTransitions` 状态机 | `official_account_admin.go` |
| 伪造官方账号本身 | `/account/create` 仅平台管理员（`CheckAdmin`）可用 | `official_account.go` |

---

## 2. 越权与 IDOR

- 每个运营类接口的第一道门是 **`Authorize(accountStatus, role, memberActive, capabilities, perm)`**：
  - 先查 `im_official_account_member` 取 `role/status`；非成员 → `forbidden`；
  - 再判角色是否拥有权限；
  - 再判账号是否 `ACTIVE`（停用 → `account_disabled`）；
  - 最后判能力开关（未开通 → `capability_denied`）。
- 所有接口都以请求体里的 `official_account_id` 做**成员校验**，而不是用路径/前端缓存做信任边界。
- `post_id` / `broadcast_id` / `verification_id` 在操作前都校验 `official_account_id` 归属（不允许跨账号操作）。
- 跨企业隔离：`owner_type/owner_id` 只是归属标注，**判权不依赖它**，依赖成员关系——因此「A 企业不能操作 B 企业账号」由成员表天然保证。

已覆盖的反向用例（集成测试实测通过）：

- 非成员发帖 → 拒绝
- EDITOR 添加成员 → 拒绝（无 `member.manage`）
- 非 OWNER 转让所有权 → 拒绝
- 撤销成员后立即发帖 → 拒绝（`member_revoked`）
- 停用账号后继续运营 → 拒绝（`account_disabled`）

---

## 3. 权限模型分层

| 层 | 判定 | 谁能用 |
| --- | --- | --- |
| 平台层 | `authverify.CheckAdmin(c, cfg.Share.IMAdminUserID)` | 平台管理员（创建账号、认证审核、停用、推荐、能力配置、举报处理） |
| 账号层 | `Authorize(...)` 角色 × 能力 × 状态 | 官方账号成员 |
| 用户层 | token 身份 + 关注关系 | 普通用户（发现/关注/私聊/举报） |

`report.moderate` / `verification.review` 只出现在 OWNER 权限集中，**但平台审核走管理员通道**，
运营者无法自己给自己认证，也无法处理针对自己的举报（`/admin/*` 与 `/account/*` 物理分离）。

---

## 4. 关注关系的安全语义

- 关注不建立好友关系 → 不授予任何私聊豁免、不暴露手机号/备注/朋友圈类个人数据。
- 关注状态只影响「内容可见性 + 广播受众」，不参与消息鉴权。
- 用户取消关注：保留历史会话与消息（符合 IM 常态），但后续 `marketing`/`post` 类广播不再投递；
  `announcement` 仍可投递（安全/重要通知不能被「取关」绕过）。

---

## 5. 广播的滥用防护

| 风险 | 现状 | 说明 |
| --- | --- | --- |
| 逐人写消息导致消息表爆炸 | 已避免：只写投递台账 | 单条 `insert ... select` |
| 重复点击导致重复通知 | 已避免：`(broadcast_id,user_id)` 主键 + `on conflict do nothing`；重复 `start` 返回 `idempotent:true` | 集成测试实测 |
| 忽略用户通知偏好 | 已实现：按 `notify_policy[notify_key]` 过滤 | `announcement` 例外 |
| 忽略取关/停用账号 | 已实现：受众来自 follower 表 + `account_status='ACTIVE'` 校验 | — |
| 广播频率限制 | **未实现**（无冷却窗口/日配额） | 见第 8 节 |
| 重试 | 表结构支持（`attempts`/`FAILED`），**无重试执行器** | 见第 8 节 |

---

## 6. 审计可追溯

`im_official_account_audit_log` 记录：`official_account_id`、**`actor_user_id`（实际操作人）**、`actor_role`、`action`、
`target_type/target_id`、`detail`、`source`、`ip`、`user_agent`、`created_at`。

- 关键点：审计里**同时**有官方账号与实际操作人，避免「只知道是账号发的，不知道谁发的」。
- 集成测试断言：审计行的 `actor_user_id` 等于真实操作人，而非官方账号 ID。
- 审计表没有 update/delete 接口；读取需要 `account.read`，平台管理员可读全部。

---

## 7. 数据与材料保护

- 认证材料 `documents` 只存对象存储 `object_key`/`asset_id`，**不存短期签名 URL**，避免 URL 泄漏导致材料永久可读。
- 内容 `media` 同理，使用稳定 `object_key`，展示时由客户端按文件域规则换取地址。
- 官方账号头像/内容图/菜单图统一走 RustFS，不落服务端本地磁盘，URL 由固定 `S3_PUBLIC_ENDPOINT` 生成，不按请求 Host 拼装。
- 敏感信息脱敏：`contact_phone`/`contact_email` 只在 `/account/verify/info`（`account.read`）与管理员审核接口返回，
  公开 `AccountSummary`/`AccountDetail` 不含联系人字段。

---

## 8. 未实施 / 未验证（必须计入验收）

1. **没有频率限制**：消息发送、广播、关注/取关都没有限流（AIM 既有网关限流对 `/official/*` 是否生效未验证）。
2. **没有内容审核与恶意链接检测**：只有「用户举报 → 管理员处理」的事后通路，没有自动审核、没有敏感词/URL 黑名单。
3. **没有广播重试执行器**：`FAILED` 状态可写，但没有后台任务重跑。
4. **没有用户拉黑/屏蔽官方账号**：用户只能取消关注。
5. **静默时段未实现**：通知偏好只有四类开关，没有时间段控制。
6. **未做渗透测试**：以上结论来自代码审读 + 集成测试断言，不是安全测试报告。
7. **普通用户拉黑/被官方账号骚扰**：无举报入口的客户端页面（只有 API `/post/report`）。
8. **认证到期自动过期**：`verification_expires_at` 已存，但没有定时任务把 `VERIFIED` 推进到 `EXPIRED`。

---

## 9. 交付判定

- 身份伪造、越权/IDOR、权限分层、关注语义、广播幂等与偏好过滤、审计可追溯、材料存储：**已实现并有测试证据**。
- 限流、内容审核、重试、拉黑、静默时段、渗透测试：**未实施**，因此整体不得判定为 `AIM_OFFICIAL_ACCOUNT_PLATFORM_COMPLETE`。