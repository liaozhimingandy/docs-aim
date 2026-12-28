---
title: "AIM 测试质量审计"
description: "审计视角：**测试是否真的能抓到缺陷**，而不是「有多少个测试」。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-code-quality-reports
  path: "AIM_TEST_QUALITY_AUDIT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


审计视角：**测试是否真的能抓到缺陷**，而不是「有多少个测试」。

---

## 1. 各端测试现状（本轮实测）

| 端 | 用例规模 | 本轮执行结果 | 有效性判断 |
| --- | --- | --- | --- |
| Server | 40+ 包有测试；`internal/api` 有官方账号集成测试 8 个 | 非 DB 包全绿；DB 包被 Docker 故障阻塞 | **高**：集成测试直连真实 PostgreSQL，断言的是数据库里的副作用（投递行状态、审计记录），不是返回值形状 |
| SDK Core | `aim_sdk`/`client`/`pkg/*` 多包 | cgo 无关部分全绿 | **中**：P7-B 是「契约快照」，能抓 API 意外变更；但 sqlite 相关测试本机跑不起来 |
| Android | 官方账号单测 4 个（上一轮 PASS） | 本轮未执行（JDK 17 缺失） | **中低**：单测基于 mock/JSON 解析，抓不到 SDK 返回字段改名这类端到端问题 |
| iOS | 无 Xcode，未执行 | — | **未知** |
| Web | 14 文件 / 63 用例 | **63/63 通过** | **中**：以 store/api 逻辑为主，覆盖官方账号与撤回 |

---

## 2. 本轮修掉的一个「测试自身缺陷」

### T1（P2）契约快照硬编码计数 → 新增 API 必然打红

- 位置：`aim-core-sdk/aim_sdk/p7b_compat_test.go`
- 现象：新增 16 个官方账号 API 后 `go test ./aim_sdk` 失败，报 `exported API count = 161, want 145` / `invoke registry size = 152, want 136`。
- 判断：这不是业务回归，而是**测试写死了基线数字**，任何正常的功能扩展都会触发红灯，等于把「合理的变更」和「真实的破坏」混在一起报警 → 长期会让人习惯性忽略这条测试。
- 修复：计数提为具名常量并注明基线来源；golden 文件用 `-p7b-update-golden` 重建；保留逐行比对强度（新增/删除 API 仍必须显式确认）。

---

## 3. 测试质量问题清单（发现但未批量改）

| 编号 | 问题 | 证据 | 级别 |
| --- | --- | --- | --- |
| T2 | 上一轮 Android 官方账号单测 4/4 PASS，但**没有一条用例校验 SDK 返回字段名**，所以 `postID`/`broadcastID` 这类契约漂移它抓不到 | `OfficialAccountRepository.kt` 用 `optString("postID")` | P2 |
| T3 | 服务端集成测试强依赖本地 Docker PostgreSQL，环境一挂就全红/超时，缺少「无库跳过」的显式 skip 逻辑，CI 会把环境故障误报成代码回归 | 本轮 `internal/api` 用例各超时 120s 而非 skip | P2 |
| T4 | 缺并发/竞态用例覆盖：广播投递、Token 刷新、WS 重连三个高风险点此前都没有并发测试 | 本轮新增 `TestClaimDeliveryBatchNoDoubleClaim` 才补上第一个 | P1（覆盖缺口） |
| T5 | Web `vitest` 整体 853s，其中 jsdom 创建 434s（14 次）；慢到会让人不愿意在本地跑 | 测试输出统计 | P2 |
| T6 | 无限流 1952、无真机 Push 到达、无三端 E2E 的自动化用例 | 历次报告一致 | P1（覆盖缺口） |

---

## 4. 本轮新增的测试（真实性说明）

| 测试 | 位置 | 能抓什么 | 状态 |
| --- | --- | --- | --- |
| `TestClaimDeliveryBatchNoDoubleClaim` | `aim-server/pkg/officialaccount/dispatch_concurrency_test.go` | 两次领取是否拿到同一批用户（重复推送根因）、领取后 PENDING 是否按预期减少 | 已写；**被 Docker 故障阻塞，未执行**，不标 PASS |
| `TestGinRequireAdmin` | `aim-server/internal/api/admin_stats_authz_test.go` | 管理员/普通用户/匿名三种身份对 `/statistics` 的放行结果，且拒绝时有响应体 | **已执行 PASS（3/3）** |

两个测试都**没有修改既有测试预期**，也没有用 mock 替换真实数据库行为。

---

## 5. 结论

测试体系「有真东西」（服务端集成测试断言数据库副作用，质量是好的），但有三个结构性短板：**环境耦合导致误报**（T3）、**契约漂移无人守**（T2）、**并发/端到端覆盖缺位**（T4/T6）。本轮只补了能稳稳补上的两条，其余记录在案。