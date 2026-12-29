# AIM API 文档与 Demo 最终验收报告

日期：2026-12-29
文档仓库：`D:\temp\im\docs-aim`
源码基线：
- aim-server `main` @ `386986a1853bda210ca7b2df870a3a9503b71662`（`internal/api/router.go` 为路由唯一来源）
- aim-core-sdk `feat/official-account` @ `9ec1bc947a408ab4bcb35f92c3b75757c5763aa1`（版本 `v27.1.0-beta`）

## 1. 验收指标

| 指标 | 结果 |
| --- | --- |
| REST 路由总数 | **257**（router.go 真实注册，唯一 257，无重复） |
| 已文档化 REST 路由数 | **257**（14 个业务模块逐接口详情页 + route-table 全表，锚点 257/257 可导航） |
| 未文档化 REST 路由数 | **0** |
| SDK 公开 API 总数 | **165**（`p7b_public_api.golden.txt`） |
| 已文档化 SDK API 数 | **165**（`docs/sdk/api-reference.md` 逐方法条目 165，全部含源码定位；缺失 0） |
| SDK 统一协议方法 | **98**（`docs/sdk/unified-api.md` 全部覆盖） |
| WebSocket / SDK 统一事件总数 | **100**（`bindings/unified/protocol.go` `EventNames()`） |
| 已文档化事件数 | **100**（`docs/api/websocket/events.md`，含方向、触发条件、Payload、监听器、处理建议、测试证据） |
| 单接口 REST Demo | **257** 条 curl 示例（`CODE_REFERENCE`） |
| 完整业务 Demo 页面 | **9** 个场景（登录初始化、好友聊天、群聊、消息增强、文件媒体、RTC、官方账号、表情贴纸、多端同步与重连），全部 `CODE_REFERENCE` |
| 示例仓库代码文件 | **5** 个（`examples/rest/login-and-send.mjs`、`examples/websocket/connect.mjs` 为 `CODE_REFERENCE`；Android/iOS/Web 三个登录发送示例为 `ILLUSTRATIVE`） |
| VERIFIED Demo 数量 | **0**（本轮未在真实测试环境端到端运行新增 Demo，不虚标） |
| CODE_REFERENCE Demo 数量 | **268**（257 条 REST curl + 9 篇业务 Demo + 2 个示例仓库脚本） |
| ILLUSTRATIVE 示例数量 | **3**（Android Kotlin / iOS Swift / Web TypeScript 登录发送示例） |
| NOT_VERIFIED Demo 数量 | **0** 个独立 Demo；业务文档中 @ 提及的 SDK 独立方法标注 `NOT_VERIFIED` |
| OpenAPI 覆盖率 | **257 / 257 = 100%**（`docs/public/api/aim-openapi.yaml`：256 个 path、257 个 operation；18 条人工维护完整 Schema + 239 条路径级生成操作。覆盖口径为路径+方法，生成操作不虚构字段 Schema，状态仍为 `PARTIAL`） |

自动校验脚本实测输出（`node scripts/validate-api-coverage.mjs`）：
- REST route-table 257 条唯一 257，模块页缺失 0，锚点缺失 0
- router.go 257 条注册唯一 257，与文档清单差集 0
- SDK golden 165 方法逐方法条目缺失 0
- 统一协议方法 98 缺失 0，事件 100 缺失 0
- Demo 引用 SDK 方法 37 个唯一名称，未确认 0
- OpenAPI：paths=256，operations=257，覆盖路由操作 257 / 257（100.0%，仍缺 0 条）
- 结果：`OK（无阻断错误）`

`npm run validate` 通过（validate-docs 220 篇、validate-links 371 篇 1639 链接、doc-index 通过、validate-consistency 通过且 18 条既有警告、`generate-openapi.mjs --check` 通过、validate-api-coverage 通过）。
`npm run docs:build` 构建成功（VitePress 1.6.4，第二轮改动后重新执行，输出见提交记录/CI `docs-build`）。

## 2. 交付内容

### 2.1 REST API 手册（自动生成 + 业务说明）

- 生成器：`scripts/generate-api-reference.mjs`（支持 `--server` / `--check`）
- 入口：`docs/api/rest/index.md`、全量路由表 `docs/api/rest/route-table.md`
- 14 个业务模块页（共 257 条）：`auth` 19、`qr` 8、`user` 25、`friend` 22、`group` 32、`conversation` 11、`message` 18、`message-reaction` 3、`ephemeral-message` 6、`file` 10、`rtc` 21、`official-account` 43、`sticker` 15、`other` 24
- 每个接口包含：统一基本信息（名称/方法/路径/模块/鉴权/SDK 对应/实现状态）、接口用途、Path/Query/Body 字段表、curl 请求示例、响应包装与字段表、响应 JSON 示例、错误码表、REST Demo（CODE_REFERENCE）、关联接口、实现位置（Router 行号/Handler/gRPC/proto/测试引用）、注意事项
- 自动提取来源：`router.go` 分组与路由、`internal/api/**` Handler、`pkg/apistruct`、`third_party/aim-protocol`（含 `.proto` 与 `official.go` 等非 pb 结构体）、`a2r.Call` 的 gRPC DTO、自定义 Handler 的 `ShouldBindJSON/BindJSON/bindOptionalJSON` 与匿名/局部结构体、`gin.H`/`resp.Result` 响应表达式
- 自动提取比例：`a2r/proto` 124 条、`custom` 133 条；统计写入 `docs/api/rest/_generation-stats.json`
- 未自动结构化的接口已在文档中注明“以 Handler 源码为准”，未虚构字段

### 2.2 SDK API 参考（自动生成）

- 生成器：`scripts/generate-sdk-reference.mjs`（支持 `--sdk` / `--check`）
- `docs/sdk/api-reference.md`：165 个 golden 方法按 15 类分组（init 7、auth 8、listener 9、official 16、ephemeral 7、friend 16、group 28、conversation 14、user 13、message-create 23、message-send 9、message-history 6、file 3、privacy 4、other 2）；每方法含所属函数、golden 签名、返回类型、异步/同步形式、错误处理、事件影响、平台支持、源码位置、测试位置、参数表、最小示例（ILLUSTRATIVE）
- `docs/sdk/platforms.md`：核心能力跨平台对照表 + Android Kotlin / iOS Swift / Web TypeScript 真实公开 API 摘要；不存在的平台封装标 `NOT_VERIFIED`，不虚构统一方法
- `docs/sdk/unified-api.md`：98 个统一协议方法按前缀分组

### 2.3 WebSocket 协议与事件大全

- 生成器：`scripts/generate-websocket-events.mjs`
- `docs/api/websocket/events.md`：100 个统一事件，含 `EventEnvelope` 字段说明、按类别总览、逐事件字段表（事件名称/方向/触发条件/Payload/SDK 监听器/处理建议/测试证据）
- 重点事件 `rtc.group.token.expiring` 专项核对：统一协议事件名固定为 `rtc.group.token.expiring`；SDK 本地常量 `group.token.expiring` 由桥接层补 `rtc.` 前缀；收到后调用 `POST /rtc/get_token` 换新 Token 重连媒体，不重呼
- `docs/api/websocket/protocol.md` 补充真实握手参数（Go SDK query 与浏览器 `aim.v1, aim.token.<JWT>` 子协议）、心跳周期（服务端 ping 27s/pongWait 30s；SDK ping 24s）、1 MiB 帧上限、`Req`/`Resp` 帧字段、`reqIdentifier` 1001–3001 标识表、ACK/补拉/去重/踢线规则
- `docs/api/events.md` 增加指向事件大全的入口

### 2.4 完整业务 Demo 与示例仓库

- `docs/examples/`：索引 + 9 个业务场景页，所有 REST 路径、SDK 方法名、事件名均来自真实源码/协议
- `examples/`：`README.md`（版本/Commit/环境变量/运行说明）+ 5 个示例文件
- 修正了 SDK 平台页中错误的 GitHub 示例链接（原 `liangchengyu/aim-docs-aim` → `liaozhimingandy/docs-aim`）

### 2.5 自动化与导航

- 新增 `scripts/validate-api-coverage.mjs`：REST 覆盖率/锚点、router.go 对拍（源仓库不存在时优雅降级）、SDK golden 方法覆盖、统一方法与事件覆盖、`rtc.group.token.expiring` 名称一致性、OpenAPI 差异（按 operation 统计）、Demo SDK 方法存在性检查
- 新增 `scripts/generate-openapi.mjs`：从 `docs/api/rest/route-table.md` 补齐缺失 operation（保留 18 条人工 Schema，生成 239 条路径级操作，`--check` 校验同步），并接入 `npm run api:generate` 与 `npm run validate`
- `docs/api/websocket/protocol.md` 已补充握手/心跳/帧格式/reqIdentifier；`docs/examples/multi-device-sync.md` 补充 RTC 来电事件（`rtc.call.incoming` / 群通话事件）与 ACK 边界说明（WS 推送不逐条回 ACK，请求帧以同 `operationID` 的 `Resp` 为确认；`Req.data` 为 `[]byte`，业务层走 SDK 或 REST）
- `package.json`：新增 `api:generate`、`api:coverage`，并将 `validate-api-coverage.mjs` 接入 `npm run validate`
- `docs/.vitepress/config.mts`：侧栏新增 REST 14 模块入口、路由总表、事件大全、SDK 跨平台对照/统一协议、`/examples/` 全部 Demo 入口；保留旧版汇总文档入口

## 3. 尚未解决的问题与局限

1. **OpenAPI 路径级全覆盖但 Schema 部分缺失**：OpenAPI 已覆盖 256 path / 257 operation（100%）。18 条既有操作为人工维护完整 Schema；其余 239 条由 `scripts/generate-openapi.mjs` 从 route-table 路径级生成（`x-aim-generated: true`、`x-aim-route-path`、`x-aim-doc`，统一 `ApiResponse` 响应包装，不虚构业务字段 Schema），因此 OpenAPI 状态仍标 `PARTIAL`，字段级 Schema 以后续人工补全为准。`validate-consistency.mjs` 同步归一化 `{param}` 路径参数并按 method+path 统计。
2. **自定义 Handler 的结构化提取缺口**：
   - **13 条**自定义响应未能自动解析具体结构：`POST /user/get_users_online_status`、`POST /user/get_users_online_token_detail`、`GET/POST /auth/settings`、`POST /official/account/resolve`、`POST /official/account/verify/info`、`POST /official/post/detail`、`POST /admin/users/:user_id/disable|enable|force-logout`、`GET /admin/users/:user_id/status`、`POST /jssdk/get_conversations`、`POST /jssdk/get_active_conversations`。文档已注明“以 Handler 源码为准”，未编造响应 JSON。（第二轮已人工补全 `POST /msg/reaction/add|remove`、`POST /rtc/get_token`、`POST /rtc/reject_call|cancel_call|end_call` 的请求/响应结构，未知响应由 19 降为 13。）
   - **26 条**自定义请求未结构化：主要为无请求体/走 helper/查询参数/特殊绑定接口（如 `/user/user_name`、`/auth/devices*`、`/auth/logout*`、`/qr/*/create|refresh|resolve|accept`、`/healthz`、`/readyz`、部分 sticker 列表接口、`/official/admin/verify/list`、`/official/admin/reports`、`GET /third/prometheus`、`POST /msg/send_business_notification`、`POST /rtc/get_incoming_calls`、`/rtc/group/get_incoming_calls`、`/rtc/webhook/livekit`、`/jssdk/get_*` 等）。文档已提示以源码为准。
3. **Demo 未宣称可运行验证**：本轮没有新增真机/测试环境端到端执行，所有业务 Demo 最高等级为 `CODE_REFERENCE`，没有 `VERIFIED`；后续在测试环境跑通后可逐项升级。
4. **客户端仓库未逐一审计**：Android/iOS/Web 平台方法来自 `aim-core-sdk` 的 `platforms/android`、`platforms/ios`、`packages/web`；未直接读取 `D:\temp\im\chat`、`D:\temp\im\chat-ios` 及 Linux VM 的 `/home/user/aim-web` 业务层封装，若业务层另有方法映射需以客户端仓库补充。
5. **@ 提及 SDK 独立方法未核实**：服务端真实内容协议已核实（`AtText = 106`、`atUserList`、`mentions`、`AtAllTag`）；SDK Core golden 165 方法中未发现独立 `CreateAtMessage`，相关说明标 `NOT_VERIFIED`，待 SDK Mention 工作落地后更新。
6. **Reaction SDK 方法**：Go golden 未列出 Reaction 方法，实际以统一协议 `im.addReaction` / `im.removeReaction` / `im.reactionList`（经 `Invoke`）及 Android/iOS 平台封装为准；文档已按此说明。
7. **CI 环境限制**：GitHub Actions 只 checkout docs-aim 时，`validate-api-coverage.mjs` 对 `router.go`/golden/`protocol.go` 的真实源对拍会降级为文档静态自洽检查；在包含源仓库的本地/完整 CI 中执行真实对拍。
8. **生成入口未强制纳入 build**：`npm run validate` 只做校验；新增/修改接口后需先执行 `npm run api:generate` 再提交，否则校验脚本会报告未文档化路由并阻断。