---
title: "Nginx 统一入口"
description: "四个域名如何反代到内部服务、10001 端口约定、RTC 媒体不能走反代的原因，以及路径与尾斜杠的取舍"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "deploy/（Nginx 站点配置）"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# Nginx 统一入口

## 1. 四个站点

| server_name | 反代到 | 关键配置 |
| --- | --- | --- |
| `api.aim.alsoapp.com` | `aim-api` HTTP 端口 | 大 body（媒体间接上传一般不走这里）、`client_max_body_size` 适度 |
| `ws.aim.alsoapp.com` | `aim-msggateway:10001` | 必须开 `Upgrade` / `Connection: upgrade`，`proxy_read_timeout` 拉长 |
| `file.aim.alsoapp.com` | RustFS（S3 端点） | 直传/直读，注意 `proxy_request_buffering off` |
| `rtc.aim.alsoapp.com` | LiveKit `7880` | **只代理信令**，媒体不走这里 |

## 2. WebSocket 反代要点

```nginx
location / {
    proxy_pass http://aim-msggateway:10001;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_read_timeout 3600s;
    proxy_send_timeout 3600s;
}
```

漏掉 `Upgrade` 头会出现握手 400；`proxy_read_timeout` 太短会周期性掉线。

## 3. 端口纪律

- **10001 固定给消息网关**，任何新服务必须避让，不允许为了省事改端口。
- 内部服务之间用容器名直连，不绕回宿主机端口。
- UDP 媒体端口不通过 nginx stream 转发，直接由防火墙放行（`7882/udp` 等，按 LiveKit 配置）。

## 4. 路径与尾斜杠

当前 REST 路径**不带尾斜杠**，依赖 gin 默认的 `RedirectTrailingSlash`。

::: warning 不要改成 Django 风格
曾评估把 REST 全部改为 `/` 结尾，结论是**不做**：全端契约变更成本高；`/object/*name`、`/sticker/file/*path` 这类 catch-all 带尾斜杠会 500；GET 的 301 会被浏览器永久缓存。
:::

## 5. 排障清单

| 现象 | 检查 |
| --- | --- |
| API 502 | 上游容器名/端口错，或容器未起 |
| WS 握手 400 | 缺 `Upgrade` 头 / 用 `ws://` 连 `wss://` |
| WS 每分钟断 | `proxy_read_timeout` 太短 |
| 上传大文件 413 | `client_max_body_size` 太小 |
| 下载 403/404 | `file` 站点未指向 RustFS，或对象已过期 |