---
title: "冗余代码与架构治理报告（v27.1.0-beta）"
description: "范围：AIM Server / SDK Core / Android / iOS / Web 五个实际参与产品运行的代码库。 原则：只处理有代码依据的问题；公开 API、跨语言 Binding、数据库迁移、外部协议**不擅自删除**；能用小改动解决的走小改动，结构性重构先留方案。"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-quality-reports
  path: "AIM_CODE_DEDUPLICATION_AND_REFACTOR_REPORT.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


范围：AIM Server / SDK Core / Android / iOS / Web 五个实际参与产品运行的代码库。
原则：只处理有代码依据的问题；公开 API、跨语言 Binding、数据库迁移、外部协议**不擅自删除**；能用小改动解决的走小改动，结构性重构先留方案。

本轮各仓库真实内容改动规模（`git diff --shortstat` 实测，已排除行尾噪声）：

| 仓库 | 改动 |
| --- | --- |
| Server | 136 files changed, +339/-343 |
| SDK Core | 77 files changed, +375/-285 |
| Android | 2 files（`build.gradle.kts` + 用户既有 AAR） |
| iOS | 4 files, +18/-3 |
| Web（云主机） | 4 files（`ChatPanel.tsx`、`config.ts`、`DevToolsPage.tsx`、`package.json`） |

## 1. 本轮已删除/合并的冗余

| 编号 | 仓库 | 位置 | 处理 | 依据 |
| --- | --- | --- | --- | --- |
| D-1 | SDK Core | `tools/geninvoke/main.go` | 删除"直接写未格式化字节"的输出路径，改为 `format.Source` 后写盘 | 生成器是 gofmt 基线反复变脏的根因；重生成后 136 条注册表一致，`gofmt -l` 归零 |
| D-2 | Web | `src/features/devtools/DevToolsPage.tsx` | 删除硬编码版本字符串 `aim-web 0.1.0`，改为引用 `APP_VERSION` 单一来源 | 同一版本号在 `package.json`、`config.ts`、DevTools 三处重复，已有两处出错 |
| D-3 | Web | `src/config.ts` / `package.json` | 版本常量收敛为同一值 `27.1.0-beta` | 与 D-2 同源问题 |
| D-4 | iOS | `sdk/Sources/AIMSDK/AIMClient.swift` | 删除 `close()` 里重复的 `deactivateAudioSession()` 调用（改由 `shutdown()` 统一处理） | 同一函数内两次释放同一音频会话属重复实现 |

## 2. 统一的业务逻辑（同一能力只保留一个权威实现）

| 能力 | 权威实现 | 本轮核对结果 |
| --- | --- | --- |
| 跨端协议方法/事件/错误码 | SDK Core `tools/genprotocol` 生成 + `tools/consistency/check.mjs` 校验 | PASS：`web/react-native/ios/android/flutter` 各 `methods=98/98 codes=32/32 events=100/100`，`go-spec 98/32` |
| 消息序列号 | Server 生成（BIGINT），传输层按字符串 | Web 侧 `normalizeSeq` 负责把数字/字符串统一为字符串（单测覆盖超 2^53 边界）；本轮未改协议 |
| IM 业务能力 | SDK Core（Go），wasm/AAR/XCFramework 三种产物 | Web 运行时只用 `WasmAIMClient`；Android 用正式 AAR；iOS 用 XCFramework —— 三端均未重新实现消息/会话/群组业务 |
| 版本号 | 各仓库单一常量：Server/SDK `version/version.go`(+镜像文件)，Android `build.gradle.kts`，iOS `project.yml`，Web `package.json`+`config.ts` | 本轮全部对齐 `27.1.0-beta`（iOS 因 App Store 口径取 `27.1.0`） |
| 一次性查看 / 阅后即焚判定 | Server 为最终权威；SDK 只做本地状态同步与请求节流 | 本轮修复 SDK 侧并发窗口（P1-01），未改变"服务端决定生命周期"的边界 |

## 3. 调整的模块边界

| 编号 | 位置 | 调整 | 说明 |
| --- | --- | --- | --- |
| B-1 | SDK `pkg/ephemeral/service.go` | `OpenViewOnce` 增加"取得 inflight 所有权后复检本地状态" | 明确"inflight 只保证不重复请求服务端，最终判定仍以本地生命周期状态为准"的边界 |
| B-2 | iOS `AIMMediaEngine` / `AIMClient` | 把"关闭媒体"从"释放会话"提升为"断开房间 + 解绑 delegate + 释放会话"的单一入口 `shutdown()` | 让"谁负责释放 RTC 资源"有唯一答案；此前 `close()` 只释放了音频会话 |

## 4. 保留的兼容代码及原因

| 位置 | 保留原因 |
| --- | --- |
| SDK `third_party/aim-protocol/**` | vendored protobuf 生成物，改动会在下次 protoc 生成时被覆盖；且不属于产品代码 |
| Server `third_party/aim-tools/**`（Kafka/xtls 的 `InsecureSkipVerify` 开关） | 配置驱动（值来自 yaml），是运维内网调试能力，硬编码 true 的情况不存在；直接删除会破坏部署灵活性 |
| Web `src/services/aim-client/AIMClient.ts`（788 行实现体） | 见 §5 未处理项。当前作为页面调用的类型契约存在，删除需先接口化，风险高于收益 |
| iOS `AIMSDKBackend` 中的历史数据目录/相对路径兜底 | 客户端本地库与磁盘缓存兼容老版本，删除会导致升级后读不到历史会话 |
| Server `sticker_object_it_test.go` 等以 `AIM_STICKER_IT=1` 开关的集成测试 | 需真实对象存储与文件域，默认关闭是刻意设计，不是死代码 |

## 5. 未处理的重构建议（按优先级，下轮执行）

1. **Web：`AIMClient` 类 → 接口（P2-04，收益最高）**
   把 `src/services/aim-client/AIMClient.ts` 的类实现体删除，改为 `interface AIMClientApi`（成员签名照搬），`client.ts` 用 `as unknown as AIMClientApi`。预计减少 600–700 行"看起来能跑但永不执行"的代码，消除"改错文件"的隐患。保护手段：`tsc -b` + 现有 51 条单测。

2. **iOS：`AIMMediaEngine.room` 改为计算属性（P2-08）**
   `public private(set) var room: AnyObject?` 与 `private var lkRoom: Room?` 双引用，改为 `var room: AnyObject? { lkRoom }`，消除漏释放其一的可能性。

3. **Server：CI 质量门禁（P2-02）**
   新增 `quality.yml`（gofmt / vet / test / build），并把 `.golangci.yml` 迁移到 v2 格式（P2-03），否则静态规则集长期形同虚设。

4. **Web：修正无效动态导入并做分包（P2-05）**
   `useRtcCall.ts` 同时静态与动态 import `livekit-client`，导致 649 kB 的 `CallProvider` chunk 无法按需；改为仅 `import type` + 动态 `import()`，可把通话依赖移出首屏。

5. **Android：Debug ABI 收敛（P2-06）**
   Debug APK 133,958,331 B，建议 `abiFilters` 只留 `arm64-v8a`，减少开发分发体积（不影响 Release 语义）。

## 6. 本轮未做的事（避免踩线）

- 未删除任何"当前无直接调用"的函数：反射、JSON 序列化、Binding 导出、路由注册、配置驱动调用在 AIM 中广泛存在，无法用静态引用计数判定死代码。
- 未重写任何已执行过的数据库迁移文件。
- 未改动 UI 结构、Tab 数量、颜色与交互规范。
- 未把多个仓库的清理塞进一个巨大提交：本轮所有改动仍为各仓库工作区未提交状态，边界清晰（每个仓库独立 diff），便于分批评审。