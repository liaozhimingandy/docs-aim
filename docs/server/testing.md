---
title: "服务端测试"
description: "aim-server 的测试分层、真实测试规模、如何跑单测与 e2e，以及哪些结论必须靠实测而不能靠静态检查"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "test/（e2e、integration）、*_test.go"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# 服务端测试

## 1. 测试规模（实测）

| 项 | 数量 |
| --- | --- |
| `*_test.go` 文件 | **123** |
| `test/e2e/` 子目录 | `api`、`rpc`、`conformance`、`framework`、`page`、`performance`、`scalability`、`upgrade`、`web` |
| `test/integration/` | 跨组件集成用例 |
| `test/testdata/` | 固定测试数据 |
| `test/jwt/` | Token 相关用例 |

## 2. 分层

```mermaid
flowchart TB
  U[单元测试 *_test.go<br/>领域逻辑、缓存键、Seq、幂等] --> I[集成测试 test/integration<br/>真实 PG/Redis/Kafka]
  I --> E[e2e test/e2e<br/>HTTP/WS 全链路]
  E --> P[性能 / 可扩展性 / 升级]
```

## 3. 怎么跑

```powershell
cd D:\temp\im\workspace\aim-server

go build ./...                       # 先保证能编译
go test ./pkg/... ./internal/...     # 单测
go test ./test/integration/...       # 需要本地 PG/Redis/Kafka
go test ./test/e2e/api/... -v        # 需要服务端已启动
```

e2e 用例内的请求头是 `token: <AIM Token>`，可直接参考 `test/e2e/api/user/user.go` 的构造方式。

## 4. 结论的表述纪律

用户要求如实区分验证层级，本仓库按下面四档标注：

| 档位 | 含义 | 能不能写“通过” |
| --- | --- | --- |
| 已编码 | 代码写完 | 不能 |
| 已编译 | `go build ./...` 通过 | 不能 |
| 自动化测试 | `go test` 通过，且有输出证据 | 可以说“单测通过” |
| 真实链路验证 | 部署后经 API/WS 实际跑通（含跨账号） | 可以说“端到端验证通过” |

**静态检查、编译成功、单元测试都不等于功能可用。**

## 5. 重点覆盖项（与已知风险对应）

| 主题 | 关注点 |
| --- | --- |
| Seq 分配 | 高水位不一致时是否拒绝、Redis 丢失后是否从 PG 恢复 |
| 幂等 | `RESERVED` 中间态、重复 `clientMsgID` 返回同一 `seq` |
| 账号管控 | 禁用后 Token 是否立刻失效、是否回源 DB |
| 对象存储 | 上传中断、404、403 的错误码是否明确 |
| 阅后即焚 | 读取后销毁、多端同步、离线补发是否会漏焚 |
| RTC | 群通话结束后状态收敛、Webhook 事件幂等 |

## 6. 原始文档

`server/reference/TESTING.md` 是服务端仓库的测试说明原文。