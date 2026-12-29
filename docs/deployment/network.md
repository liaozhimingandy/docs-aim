---
title: "网络与 RTC"
description: "客户端网络路径、端口放行、LiveKit 媒体边界与跨网络验证清单"
status: PARTIAL
source:
  repository: aim-server
  path: "deploy/、internal/rtc/；运行容器只读核对"
  commit: 386986a1853bda210ca7b2df870a3a9503b71662
lastVerified: 2026-12-29
---

# 网络与 RTC

> 网络路径与端口来自项目约束与运行容器只读检查；跨网络媒体连通尚未完成验证（PARTIAL/NOT_VERIFIED）。

## 1. 路径

```mermaid
flowchart LR
  APP[客户端] -->|443 HTTPS/WSS| NG[Nginx]
  NG --> API[aim-api]
  NG --> WS[msggateway:10001]
  NG --> FS[RustFS]
  NG --> LK[LiveKit 7880 信令]
  APP -.->|"TCP 7881（Nginx Stream）"| LKM[LiveKit 媒体]
  APP -.->|"UDP 7882（宿主机直发）"| LKM
```

## 2. 端口放行

| 端口 | 协议 | 用途 |
| --- | --- | --- |
| 443 | TCP | 全部 HTTPS/WSS 入口 |
| 10001 | TCP | AIM 保留（仅内部经 Nginx 对外） |
| 7880 | TCP | LiveKit 信令（内部） |
| 7881 | TCP | WebRTC TCP 回落（当前经 Nginx Stream） |
| 7882 | UDP | WebRTC 媒体（当前宿主机直接发布） |
| TURN | UDP/TCP/TLS | 运行配置未发现 TURN；未验证 |

## 3. 当前 RTC 网络事实与风险

1. LiveKit `node_ip` 当前为私网地址，`use_external_ip: false`；公网/跨网络客户端不能据域名可用推断 ICE 可达。
2. UDP 7882 直接由宿主机发布，安全组/NAT 未在本轮验证；不能仅凭“信令能连上”声称媒体链路可用。
3. 未发现 TURN 配置，不能声称 TURN 回退正常或已实现真实 IP 隐藏。
4. 正式阶段需要同步处理：`node_ip`/外部 IP 策略、安全组、TCP/UDP、TURN（如需）、证书与域名一致。

## 4. 验证清单（未完成）

- [ ] 不同运营商网络互拨
- [ ] Wi-Fi/移动网络切换
- [ ] NAT 环境
- [ ] ICE Candidate 抓取与地址检查
- [ ] UDP 媒体连接
- [ ] TCP 回落
- [ ] TURN 中继
- [ ] 通话断线恢复
- [ ] 群组通话
- [ ] 媒体连接失败排查

## 5. 排查

| 现象 | 判断 |
| --- | --- |
| 信令失败 | 检查 DNS/证书/`rtc.aim.alsoapp.com` → LiveKit 7880 与 Token 地址一致性 |
| 能接通但黑屏/无声 | 优先怀疑 ICE Candidate/`node_ip`、UDP 7882/TCP 7881 被拦、NAT 改写 |
| 局域网正常、4G 异常 | 高度怀疑 `node_ip` 为私网或未启用可达外部地址策略 |
| Token 过期中断 | 检查客户端是否处理 `rtc.group.token.expiring` 并调用 `/rtc/get_token` |

## 6. 相关文档

[域名、端口与 TLS](./domains) · [RTC 架构](../architecture/rtc-architecture) · [LiveKit](../integration/livekit)
