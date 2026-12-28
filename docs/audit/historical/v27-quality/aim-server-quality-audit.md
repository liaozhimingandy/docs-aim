---
title: "AIM Server 质量审计报告（v27.1.0-beta）"
description: "仓库：D:\\temp\\im\\workspace\\aim-server - 分支 / HEAD：feat/ephemeral-messages / 185920f - 未提交修改（本轮前既有，已保护未动）：deploy/standalone/.env.bak-avatar-2026"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_SERVER_QUALITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


- 仓库：`D:\temp\im\workspace\aim-server`
- 分支 / HEAD：`feat/ephemeral-messages` / `185920f`
- 未提交修改（本轮前既有，已保护未动）：`deploy/standalone/.env.bak-avatar-202612251926`、`deploy/standalone/.env.bak-pre70fa75-20261226`（未跟踪文件）
- 审计日期：2026-12-27
- 审计方式：静态检索 + 本地 docker 构建/测试（未连接生产库、未部署、未执行任何生产迁移）

## 1. 基线

| 项目 | 结果 |
| --- | --- |
| Go 版本 | go1.27.5（镜像 golang:1.27-alpine，CGO=1） |
| `.go` 文件数 | 563（受管代码，排除 third_party） |
| 测试文件数 | 110 |
| 需外部依赖的集成测试 | `sticker_object_it_test.go` 等通过 `AIM_STICKER_IT=1` 等环境变量显式开启，默认关闭（未开启，未连生产） |
| 版本文件 | `version/version.go`（`const Base`）+ `version/version`（镜像文件），单测强制二者一致 |

## 2. 执行结果

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 格式化 | `gofmt -l .`（容器内 LF 环境） | PASS（本轮修复后受管代码 0 命中） |
| 构建 | `go build ./...` | PASS |
| 静态检查 | `go vet ./...` | PASS |
| 单元测试 | `go test ./...` | PASS：39 个包 `ok`，`FAIL` 计数 0 |
| golangci-lint | `golangci-lint run ./...` | **BLOCKED**（原因见 P2-03） |

日志证据：`D:\temp\im\_logs\server-build-v27.1.log`、`D:\temp\im\_logs\server-test-v27.1.log`、`D:\temp\im\_logs\server-golangci-v27.1.log`。

## 3. 已确认并已修复的问题

### P2-01 格式化基线脏（已修复）

- 现象：Windows 工作区 `core.autocrlf=true` 使 `gofmt -l` 全量假阳性；在 Linux 容器把文件统一为 LF 后复测，存在真实格式差异，`gofmt -w` 后 `git diff --shortstat` 实测 **136 files changed, +339/-343**（含版本常量改动）。
- 影响：CI/评审无法用格式化作为门禁，代码评审噪声大；跨平台 diff 膨胀。
- 修复：用 `D:\temp\im\go-win\go\bin\gofmt.exe -w` 按 40 文件/批处理全部受管文件；复测 `gofmt -l` 为 0。
- 验证：`gofmt -l`（容器内）无输出；`go build`/`go vet`/`go test` 全绿。
- 备注：`third_party/` 下的 vendored 生成代码不在治理范围（见 P2-10）。

## 4. 未修复但已确认的问题

### P2-02 CI 只有镜像发布，没有质量门禁

- 位置：`.github/workflows/publish-image.yml`（仓库仅此一个工作流）
- 现象：工作流只做镜像构建/推送，没有 `gofmt`、`go vet`、`go test` 任何一步。
- 影响：格式化回归、单测回归、vet 问题可以无感进入主干；本轮发现的 gofmt 基线脏正是缺门禁的直接后果。
- 建议：在 `publish-image.yml` 之前增加 `quality.yml`（`gofmt -l`、`go vet ./...`、`go test ./...`、`go build ./...`），构建镜像 depends on 该任务。
- 状态：**未修改**（属 CI 流程变更，需产品负责人确认后执行；本轮不 push）。

### P2-03 golangci-lint 无法执行（环境 + 配置双阻塞）

- 现象 1：仓库 `.golangci.yml` 是 v1 配置格式（无 `version: "2"`），golangci-lint v2.6.2 直接报
  `can't load config: unsupported version of the configuration: ""`。
- 现象 2：改用 `--no-config` 仍失败：
  `the Go language version (go1.25) used to build golangci-lint is lower than the targeted Go version (1.27.0)`。
- 影响：本轮无法用项目自有静态规则集验证；只能以 `go vet` + `go test` 作为替代门禁。
- 建议：把 `.golangci.yml` 迁移到 v2 格式，并在 CI 固定使用「构建期 Go ≥ 项目 Go」的 linter 版本。
- 状态：**BLOCKED**，未降级规则、未添加 ignore。

### P2-07 敏感信息日志抽查（PASS，记录结论）

- 检索 `log.(Info|Warn|Error|Debug)` 参数中含 Token / Password / Content / Secret 的调用：`internal/` 下 **0 命中**。
- TLS：`InsecureSkipVerify` 共 7 处，逐条核对均位于 `third_party/aim-tools` 的 Kafka / xtls **配置驱动开关**（值来自 yaml，非硬编码 true），业务代码与客户端链路无硬编码跳过校验。

### P2-10 `third_party/aim-protocol` 生成物未纳入格式化

- 现象：`gofmt -l` 仍命中 `third_party/aim-protocol/**` 若干 `*.pb.go`。
- 判定：vendored protobuf 生成物，本轮不修改（改了会在下次 protoc 生成时被覆盖，且不属于产品代码）。
- 建议：在未来把生成步骤纳入 `make gen` 时统一格式化，或用 `//go:build` 隔离。

## 5. 未执行项（诚实标注）

| 项目 | 状态 | 原因 |
| --- | --- | --- |
| `go test -race ./...` | 未执行 | 全量 race 在容器内耗时超本轮窗口；已对并发敏感包（SDK 侧 `pkg/ephemeral`）执行 race |
| 独立测试库空库迁移验证 | 未执行 | 需起独立 PostgreSQL 实例并跑迁移，属"第六阶段"待办；本轮未连生产库 |
| Kafka / RustFS / WebSocket 端到端业务测试 | 未执行 | 需完整本地栈联调，本轮只做构建与单测门禁 |
| 部署验证 | 未执行（禁止） | 任务书明确禁止部署与生产迁移 |

## 6. 结论

Server 侧代码在**构建、vet、单测、格式化**四个维度达到可发布基线，无 P0/P1 未决问题；主要缺口是**工程门禁缺失**（无 CI 质量任务、golangci 不可用），属治理流程问题，不影响本轮封版功能性判断。状态：**PARTIAL（构建与测试 COMPLETE，静态规则集 BLOCKED）**。