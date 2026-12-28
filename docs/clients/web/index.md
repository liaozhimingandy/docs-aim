---
title: "Web 集成与开发指南"
description: "操作 Web 前必须切换环境："
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "clients/web/WEB_GUIDE.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：PARTIAL（工具链与脚本 IMPLEMENTED；Node 版本与部署细节 NOT_VERIFIED）
> 适用范围：Web 开发、构建、部署
> 最后更新时间：2026-12-28

## 1. 重要路径提示

| 项 | 说明 |
| --- | --- |
| **真实工程** | 云主机 `/home/user/aim-web`（分支 `fix/audit-web-seq-and-session` @ `b50ffc4`） |
| 本地 `D:\temp\im\aim-web` | **空壳目录，无 `package.json`，不要当作工程使用** |
| 分支策略 | 历史记录显示 Web 工程曾在 Linux VM 的 `/home/user/aim-web` 维护 |

操作 Web 前必须切换环境：

```text
manage_environment(switch, env_id="vm") → Bash: cd /home/user/aim-web && <命令>
```

## 2. 技术栈

| 项 | 值 |
| --- | --- |
| 框架 | React |
| 构建 | Vite（rolldown 变体） |
| 数据层 | TanStack Query |
| Lint | oxlint |
| 测试 | vitest（jsdom） |
| 语言 | TypeScript |

## 3. 脚本（来自 `package.json`）

| 脚本 | 命令 | 说明 |
| --- | --- | --- |
| `dev` | Vite 开发服务器 | 本地调试 |
| `broker` | 本地 broker | 开发辅助进程 |
| `build` | `tsc -b && vite build` | 生产构建（先类型检查） |
| `postbuild` | 构建后处理 | 产物整理 |
| `lint` | `oxlint` | 静态检查 |
| `test` | `vitest run` | 单元测试 |
| `preview` | vite preview | 预览产物 |

实测（云主机）：

```bash
cd /home/user/aim-web
npx tsc --noEmit     # 通过
npx oxlint           # 0 error / 75 warning
npx vitest run       # 63 用例 / 14 文件 全通过（耗时 853s，jsdom 创建占 434s）
npm run build        # 成功
```

性能提示：vitest 慢在 jsdom 创建，建议 `pool: 'vmThreads'` 优化（未实施，属建议）。

## 4. Node 版本

`package.json` 的 `engines` 未在本轮核对到（`D:\temp\im\aim-web` 无 package.json）→ **NOT_VERIFIED**。以云主机实际运行的 `node -v` 为准，并在升级前锁版本。

## 5. 与后端集成

| 通道 | 地址 | 说明 |
| --- | --- | --- |
| REST | `https://api.aim.alsoapp.com` | 经 SDK/WASM 内核或直连（管理场景） |
| WebSocket | `wss://ws.aim.alsoapp.com`（10001） | 子协议 `aim.v1, aim.token.<JWT>` |
| 文件 | `https://file.aim.alsoapp.com` | 预签名 URL |
| RTC | `wss://rtc.aim.alsoapp.com` | LiveKit 信令 |

Token 管理：扫码登录拿 `accessToken/refreshToken`；到期前 refresh；失败回登录页。**account_id 不得由前端传入**。

## 6. 功能范围（与移动端差异）

| 能力 | Web |
| --- | --- |
| 消息 / 通讯录 / 设置 | 有（设置为最简） |
| 语音 / 视频通话 | 有（核心能力，不可删） |
| 表情市场 / 表情管理 | **不开放**，仅同步安装状态 |
| @ 输入提醒 | 不做 |
| 官方账号浏览 | 有 |

## 7. 构建与部署

```bash
cd /home/user/aim-web
npm ci            # 或 npm install（以 lock 文件为准）
npm run build     # 产物在 dist/
```

部署：静态产物交由 Nginx 托管在 `aim.alsoapp.com`；`base_url` 使用 `/chat/` 前缀（历史约定）。

## 8. TLS 与浏览器信任（关键限制）

- 服务端使用**自签 CA**。**浏览器无法通过网页内嵌 `root.crt` 自动建立系统信任**。
- 因此 Web 端可用的前提是：用户系统或浏览器已导入该 CA，或使用受信证书的对外域名。
- 这是已知限制，不是 bug；不要为此在代码里关闭证书校验。

## 9. 浏览器兼容

建议支持最近两个大版本的 Chrome / Edge / Safari / Firefox。RTC 需 `getUserMedia` 与 WebRTC 支持；Safari 对自动播放与权限提示更严格，需用户手势触发。

## 10. 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| 扫码后白屏 | 旧版本已知缺陷（已修复） | 确认使用最新构建 |
| 请求被浏览器拦截 | 自签 CA 未受信 | 导入 CA 或换受信域名 |
| 测试超时 | jsdom 创建慢（853s） | 提高超时或改 pool |
| 本地目录无 package.json | 用错路径 | 切到云主机 |

## 11. 相关文档

[../../api/WEBSOCKET_PROTOCOL.md](../../api/websocket/protocol) · [../../deployment/PORTS_DOMAINS_TLS.md](../../deployment/domains) · [../../development/DEVELOPMENT_AND_BUILD.md](../../development/build)