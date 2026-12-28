---
title: "TLS 与证书"
description: "AIM 用自签 CA + App 内置根证书的方案：为什么不用公网证书、怎么签发、怎么在客户端信任"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "deploy/（证书与 Nginx 配置）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# TLS 与证书

## 1. 方案

**自签 CA 签发服务端证书 + 各端 App 内置根证书**。不使用公网受信证书（Let's Encrypt 等），也不因证书问题改用公网证书。

```mermaid
flowchart LR
  CA[自签根 CA] -->|签发| SRV[api / ws / file / rtc 证书]
  CA -->|内置| AND[Android res/raw]
  CA -->|内置| IOS[iOS Assets/bundle]
  CA -->|内置| WEB[Web 构建资源 / 浏览器导入]
```

## 2. 为什么这么做

| 理由 | 说明 |
| --- | --- |
| 内网域名 | 测试期域名解析到内网地址，公网 CA 无法签发 |
| 多域名一致 | api / ws / file / rtc 四个域名同一套信任链 |
| 可控 | 证书轮换由自己掌握，不依赖外部 ACME |
| 客户端可控 | 三端都是自有 App，可以内置根证书 |

代价：**Web 浏览器需要手动信任**或通过系统证书库导入，不能像公网站点那样开箱即用。

## 3. 客户端信任

| 端 | 做法 |
| --- | --- |
| Android | 根证书放 `res/raw`，通过 `network_security_config` / 自定义 TrustManager 加载 |
| iOS | 证书加入 bundle，`URLSession` 使用自定义 `ServerTrustPolicy`；不能只靠系统信任 |
| Web | 浏览器导入根证书，或部署时用系统受信证书仅限内网访问场景 |

> 注意：Android 7+ 默认不信任用户安装的 CA，必须显式配置；否则表现为"证书校验失败"而不是连不上。

## 4. 轮换与续期

1. 先签发新证书并部署到 Nginx，保留旧证书信任；
2. 客户端新版本内置新根证书后发布；
3. 待客户端覆盖率足够再下线旧证书；
4. 证书私钥只放服务端，不进 Git、不进镜像层历史。

## 5. 排查

| 现象 | 判断 |
| --- | --- |
| `x509: certificate signed by unknown authority` | 客户端没加载根证书 |
| `certificate has expired` | 证书过期，或设备时间错误 |
| 浏览器能开、App 不能 | App 内置证书路径/别名写错 |
| WebSocket 握手 400 | 用了 `ws://` 连 `wss://` 端口，或反之 |