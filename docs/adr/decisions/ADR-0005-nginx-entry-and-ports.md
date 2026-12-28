---
title: "ADR-0005：Nginx 统一外部入口、端口保留与 LiveKit RTC 边界"
description: "状态：已接受 - 日期：2026-12-28 - 决策归属：基础设施 / 架构"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "architecture/adr/ADR-0005-nginx-entry-and-ports.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 状态：已接受
- 日期：2026-12-28
- 决策归属：基础设施 / 架构

## 背景与问题

多个服务（API、WebSocket、对象存储、RTC 信令）要对外，端口与证书管理如果各自为政，会出现：端口冲突（尤其 10001）、证书分散、内部服务暴露公网、RTC 媒体被误当 HTTP 代理。

## 决策

1. 所有外部 HTTPS / WSS 统一经 **Nginx 终止 TLS**，按域名分流；内部服务继续用 HTTP。
2. **10001 永久保留给 AIM 的 WebSocket 网关**，任何其他服务不得占用（含 LiveKit）。
3. 域名固定：`aim`（Web）、`api`、`ws`、`file`、`rtc` + `account`（Logto），域名变化视为架构变更。
4. 证书采用**自签 CA + App 内置根证书**，不因内网环境改用公网受信证书。
5. RTC：Nginx 只代理 **LiveKit 信令（7880）**；**媒体（UDP/TCP 7881、TURN）必须由安全组与 LiveKit 自身处理**，不得用普通 HTTP 反代冒充 WebRTC 媒体代理；UDP 不走 Nginx stream。
6. 不向客户端泄露宿主机真实 IP。
7. REST 路径风格：**无尾斜杠**，保持 gin 默认 `RedirectTrailingSlash`；catch-all 路由（`/object/*name`、`/sticker/file/*path`）不能带尾斜杠（会 500）。

## 选择原因

- 单入口便于证书、限流、日志统一治理。
- 端口与域名固定，避免客户端配置漂移。
- 明确 RTC 边界避免"能用信令但听不到声音"这类反复排查。

## 考虑过的替代方案

| 方案 | 否决原因 |
| --- | --- |
| 各服务直连公网 + 各自证书 | 证书管理爆炸，内部端口暴露 |
| LiveKit 与 AIM 共用 10001 | 协议与生命周期冲突 |
| 用 Nginx stream 代理 UDP 媒体 | 与 LiveKit 的 ICE/TURN 模型不符，已定为不做 |
| 换公网受信证书替代自签 | 内网环境无法签发，且客户端已内置 CA |

## 优缺点

- 优点：入口统一、证书集中、边界清晰。
- 缺点：自签 CA 需在 Android/iOS/Go 客户端正确内置（**Web 浏览器无法靠网页内嵌 root.crt 建立系统信任**，属已知限制）；RTC 媒体需要单独放行，部署易漏。

## 实施状态

IMPLEMENTED。证据：`config/aim-rtc.yml`（`livekitURL` 由 `RTC_LIVEKITURL` 注入、禁止写死）、`aim-msggateway.yml`（10001）、仓库内 `workspace/nginx-*.pem` 与 `nginx-T-*.txt` 证书材料（证书本体在服务器侧，Nginx 配置文件不在仓库 → 见缺口清单 G-03）。

## 后续调整条件

集群化 RTC 需重新评估 `node_ip`、TURN 与 SSL preread 分流，并新增 ADR。