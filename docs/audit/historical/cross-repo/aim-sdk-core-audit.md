---
title: "AIM_SDK_CORE_AUDIT"
description: "仓库：D:\\temp\\im\\workspace\\aim-core-sdk 基线：main@ce4e70f 本轮**未修改代码**"
status: NOT_VERIFIED
source:
  repository: aim-audit-reports
  path: "AIM_SDK_CORE_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


仓库：`D:\temp\im\workspace\aim-core-sdk`　基线：`main@ce4e70f`　本轮**未修改代码**

## 1. 已检查项与证据

| 检查项 | 方法 | 结果 |
|---|---|---|
| 是否存在跳过证书校验 | `grep -rn InsecureSkipVerify` | **通过**：`core/tls_test.go:78` 明确断言 `!cfg.InsecureSkipVerify` 且 `MinVersion >= TLS1.2`；`third_party/aim-tools/xtls/tls.go:49` 仅在配置 `insecure: true` 时生效（服务端/网关间使用，非客户端路径） |
| Kafka TLS 开关 | `third_party/aim-tools/mq/kafka/{config,tls}.go` | 由配置显式开启，默认关闭（SDK 客户端不发 Kafka，仅历史遗留依赖） |
| 工作区干净度 | `git status` | 干净，无未提交改动 |
| 是否被客户端复制 | Android/iOS 均只引用构建产物（AAR/XCFramework），见两端审计 | 通过 |

## 2. 未完成的检查（必须如实说明）

* Goroutine 泄漏 / Channel 死锁 / Listener 生命周期：需要阅读 `core/` 全量连接与事件分发实现**并跑 race detector**，本轮没有做。SDK 是 Go，本机无 Go 工具链，需在 Docker 或云主机跑 `go test -race ./...`。
* 消息发送语义（网络成功 ≠ 发送成功）：未逐条核对回调链路。
* 重连后重复消息、多实例、`Client.Close` 后继续发事件：未验证。

## 3. 结论

SDK Core 本轮只做了**安全面（TLS）与产物边界**的目标性检查，**不构成深度审计**。
下一轮建议第一件事：在容器内 `go test -race ./...` + 用两个 Client 实例做重连/重复消息回归。
