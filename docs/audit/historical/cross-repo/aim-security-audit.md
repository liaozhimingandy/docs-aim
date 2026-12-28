---
title: "AIM_SECURITY_AUDIT"
description: "本轮安全专项**只覆盖了可静态判定的部分**：认证/授权/IDOR/日志/传输。 以下未验证：重放攻击、限流、上传滥用、群管理员越权、@所有人越权。"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_SECURITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1. 认证与授权

| 检查 | 结论 |
|---|---|
| API 鉴权中间件 | `/msg/*`、`/conversation/*` 等走 IM Token；`/auth/*` 只认 AIM Authn Token（`requireAIM` 只读 `Authorization: Bearer`）——两套 token 不混用，符合设计 |
| IDOR（越权访问对象） | **发现 2 处并已修复**：一次性查看跨会话取正文（SER-01）、生命周期状态跨会话探测（SER-03） |
| 成员资格校验 | `checkConversationMember`（`internal/api/msg.go:456`）统一校验会话成员；本轮新增接口沿用了同一套 |
| 管理员权限 | `authverify.IsAppManagerUid` + `CheckAccessV3` 在群管理/撤回路径均有调用 |

## 2. 数据与日志

| 检查 | 结论 |
|---|---|
| 敏感信息进日志 | 生命周期相关日志只打 messageID / conversationID / 计数；**未发现打印正文、媒体 URL 或 token** |
| 密钥/凭证 | 部署配置走 `.env`（`deploy/standalone/.env`），仓库内未提交真实密钥 |
| 媒体 URL 生成 | 持久化资源地址由固定配置生成（OBJECT_STORAGE 域名），**未发现用请求 Host 拼 URL** 的历史问题残留 |

## 3. 传输与网络安全

| 检查 | 结论 |
|---|---|
| TLS 最小版本 | 服务端/客户端均 `MinVersion >= TLS1.2`；SDK 有断言测试（`core/tls_test.go:78`） |
| 跳过校验 | 客户端路径**无** `InsecureSkipVerify`；`xtls` 的 `insecure` 仅影响服务端/网关间可选配置 |
| WebSocket 鉴权 | 有 token 校验，但 **Web 端把 token 放在 URL query**（WEB-02，未修） |
| 私有 CA | 移动端内置根证书（`AimTls` / `tlsCaPem`）；Web 端不依赖内置 CA（依赖公开 CA，符合规则） |

## 4. 业务安全

| 检查 | 结论 |
|---|---|
| 伪造 user_id | 接口从 token 取调用者（`mcontext.GetOpUserID`），不接受请求体传入 —— 一次性查看与阅读上报均如此 |
| 一次性媒体重复访问 | 已修复跨会话取正文；同用户重复打开仍被 `(message_id,user_id)` 主键拒绝 |
| 转发/引用/收藏阅后即焚消息 | **服务端未拦截**（已知缺口，见 `AIM_EPHEMERAL_MESSAGE_SECURITY.md` §6） |
| 普通用户 @所有人 | 未在本轮验证（属 Mention 模块，任务里仍标 in_progress） |

## 5. 结论

本轮安全专项**只覆盖了可静态判定的部分**：认证/授权/IDOR/日志/传输。
以下未验证：重放攻击、限流、上传滥用、群管理员越权、@所有人越权。
