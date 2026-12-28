---
title: "01 源码目录与模块结构"
description: "**API 形态是\"包级函数 + 字符串 JSON 参数\"**：例如 SendMessage(callback, operationID, message string, recvID, groupID, offlinePushInfo string, isOnlineOnly "
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/01-source-structure.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 1.1 仓库根目录

```
openim-sdk-core/
├── open_im_sdk/            对外 API（包级函数，150 个导出函数）
├── open_im_sdk_callback/   对外监听器/回调接口定义
├── sdk_struct/             对外参数与数据模型（IMConfig、MsgStruct）
├── internal/               业务域实现（不对外）
│   ├── conversation_msg/   会话、消息、通知、已读、撤回、历史
│   ├── interaction/        WebSocket 长连接、批量器、seq 同步器
│   ├── group/              群组与群成员
│   ├── relation/           好友、黑名单
│   ├── user/               用户信息、在线状态、用户命令
│   ├── third/              FCM、日志上传、扩展能力
│   ├── third/file/         文件上传（分片/哈希/进度）
│   └── flagconst/          测试开关
├── pkg/                    基础设施（可被 internal 复用）
│   ├── api/                HTTP 接口定义表（路由 + 请求/响应结构）
│   ├── network/            HTTP 客户端 + 分页拉取
│   ├── db/                 GORM + SQLite 数据访问
│   │   └── model_struct/   本地表模型（唯一实体定义处）
│   ├── syncer/             泛型全量/增量同步框架
│   ├── common/             事件命令通道 Cmd2Value + 分发器
│   ├── cache/              LRU / go-cache 封装
│   ├── ccontext/           上下文配置（ApiAddr/WsAddr/Token…）
│   ├── constant/           协议常量（reqIdentifier、消息状态、会话类型）
│   ├── sdk_params_callback/ 查询参数与返回结构
│   ├── sdkerrs/            统一错误码
│   ├── converter / content_type / datafetcher / page / server_api_params / utils
├── wasm/                   Web 端绑定与替代实现
│   ├── cmd/main.go         注册 JS 全局函数（~100 个）
│   ├── wasm_wrapper/       每个 JS 函数 → open_im_sdk 调用的适配
│   ├── event_listener/     回调 → JS 回调
│   ├── indexdb/            浏览器侧数据库实现（替代 SQLite）
│   └── exec/               Go → JS 的调用桥（Promise + 5s 超时）
├── version/                版本号（go:embed version）
├── docs/                   构建文档（含 gomobile Android/iOS 指南）
├── test/ msgtest/ integration_test/   测试
└── Makefile / go.mod / LICENSE
```

## 1.2 规模

| 包 | 非测试 Go 文件 | 行数 | 定位 |
|---|---:|---:|---|
| open_im_sdk | 12 | 1,726 | 对外 API 门面 |
| open_im_sdk_callback | 2 | 207 | 对外回调契约 |
| sdk_struct | 1 | 310 | 对外模型 |
| internal/conversation_msg | 18 | 5,941 | 消息/会话核心 |
| internal/interaction | 14 | 2,710 | 网络 + 同步 |
| internal/group | 9 | 1,772 | 群组 |
| internal/relation | 7 | 781 | 好友/黑名单 |
| internal/user | 6 | 500 | 用户 |
| internal/third | 13 | 1,307 | 上传/FCM/日志 |
| internal/third/file | 8 | 979 | 文件分片上传 |
| pkg/db | 21 | 2,665 | 本地存储 |
| pkg/db/model_struct | 1 | 291 | 表模型 |
| pkg/api | 2 | 188 | HTTP 接口表 |
| pkg/network | 2 | 419 | HTTP 客户端 |
| pkg/syncer | 3 | 572 | 同步框架 |
| pkg/common | 2 | 238 | 事件队列 |
| pkg/utils | 3 | 339 | 工具 |
| pkg/cache | 3 | 252 | 缓存 |
| pkg/ccontext | 1 | 126 | 上下文配置 |
| pkg/sdk_params_callback | 3 | 165 | 入参/出参 |
| wasm | 29 | 4,349 | Web 绑定与 DB 替代 |
| 合计（不含测试） | ~190 | ~3.0 万 | — |

> 统计命令：按目录 `Get-Content | Measure-Object -Line` 汇总，排除 `*_test.go`。

## 1.3 对外 API（按文件分组）

| 文件 | 导出函数数 | 覆盖能力 |
|---|---:|---|
| `init_login.go` | 9 | InitSDK / UnInitSDK / Login / Logout / GetLoginStatus / GetLoginUserID / SetAppBackgroundStatus / NetworkStatusChanged / GetSdkVersion |
| `userRelated.go` | 3 | LoginMgr 方法（GlobalConfig、Exit 等） |
| `em.go` | 7 | 事件监听器注册（SetConversationListener 等） |
| `conversation_msg.go` | 57 | 创建各类消息、发送、历史、已读、撤回、删除、搜索、草稿、输入状态 |
| `group.go` | 27 | 建群/退群/解散/邀请/踢人/群信息/群成员/群申请 |
| `relation.go` | 16 | 好友申请/接受/删除/备注/黑名单/好友列表 |
| `user.go` | 6 | 自身信息、用户资料、在线状态订阅 |
| `third.go` | 5 | FCM token、日志上传、上传文件 |
| `online.go` | 4 | 在线状态订阅/查询 |
| `listener.go` | 8 | 监听器 setter 与空实现 |
| `caller.go` | 8 | 反射调用、回调包装、JSON 参数解包 |

**API 形态是"包级函数 + 字符串 JSON 参数"**：例如 `SendMessage(callback, operationID, message string, recvID, groupID, offlinePushInfo string, isOnlineOnly bool)`（`open_im_sdk/conversation_msg.go:133`）——为 gomobile/JS 绑定而生，参数被压扁为字符串，SDK 内部再用 `json.Unmarshal` 还原（`caller.go:139-163`）。

## 1.4 四类模块的边界（严格区分）

| 类别 | 具体对象 | 是否对外 |
|---|---|---|
| 对外 API | `open_im_sdk/*.go` 包级函数；`open_im_sdk_callback` 接口；`sdk_struct.IMConfig/MsgStruct` | 是 |
| 内部业务模块 | `internal/conversation_msg`、`group`、`relation`、`user`、`third` | 否（`internal/` 编译期不可外部 import） |
| 基础设施模块 | `pkg/api`、`network`、`db`、`syncer`、`common`、`cache`、`ccontext`、`constant`、`utils` | 否（但可被 wasm/ 复用） |
| 平台绑定模块 | `wasm/cmd`、`wasm/wasm_wrapper`、`wasm/event_listener`、`wasm/indexdb`、`wasm/exec`；gomobile 绑定入口 `open_im_sdk`+`open_im_sdk_callback` | 是（产物级） |
| 第三方依赖 | `openimsdk/protocol`（sdkws/conversation/msg 等 protobuf）、`openimsdk/tools`（log/errs/mcontext/config）、gorilla/coder websocket、gorm+sqlite、go-cmp、lru | 编译期 |

## 1.5 主要设计模式

| 模式 | 落点 | 说明 |
|---|---|---|
| Facade（门面） | `open_im_sdk/*` | 150 个包级函数，隐藏内部结构 |
| 聚合根 | `LoginMgr`（`userRelated.go:91-130`） | 统一装配 conversation/relation/group/user/db/longConnMgr/syncer |
| 反射分发 | `call_` / `call` / `messageCall_`（`caller.go:90-214, 367+`） | 用 `reflect` 把"字符串参数"映射到强类型方法，统一错误/日志/panic 处理 |
| 接口抽象 | `db_interface.DataBase`（`pkg/db/db_interface`） | 同一套业务代码可跑 SQLite（native）与 IndexDB（WASM） |
| 泛型同步器 | `syncer.Syncer[T,RESP,V]`（`pkg/syncer/syncer.go:40-117`） | 好友/群/群成员/黑名单共用一套 diff 逻辑 |
| 通道 + 单消费者 | `Cmd2Value` + `DoListener`（`pkg/common/cmd.go:27-90`） | 事件串行化，避免业务并发写同一状态 |
| 策略 + 构建标签 | `ws_default.go(!js)` / `ws_js.go(js&&wasm)`、`file_default.go` / `file_js.go` | 平台差异用文件级 build tag 切换，不引入 cgo |

## 1.6 第三方依赖清单

直接依赖（`go.mod`）：

| 依赖 | 版本 | 用途 | 备注 |
|---|---|---|---|
| github.com/coder/websocket | v1.8.13 | WASM 侧 WS | 仅在 `js && wasm` 使用 |
| github.com/gorilla/websocket | v1.4.2 | Native 侧 WS | `ws_default.go` |
| gorm.io/gorm | v1.25.10 | ORM | 全库唯一数据访问方式 |
| gorm.io/driver/sqlite | v1.5.5 | SQLite 驱动 | 间接引入 `mattn/go-sqlite3`（CGO） |
| github.com/openimsdk/protocol | v0.0.73-alpha.12 | sdkws/msg/group/conversation/relation protobuf | 与 Server 共享协议定义 |
| github.com/openimsdk/tools | v0.0.50-alpha.80 | 日志(zap)、errs、mcontext、config | — |
| github.com/google/go-cmp | v0.6.0 | Syncer diff 比较 | — |
| github.com/hashicorp/golang-lru/v2 | v2.0.7 | 用户/会话缓存 | — |
| github.com/patrickmn/go-cache | v2.1.0 | TTL 缓存 | — |
| golang.org/x/image | v0.26.0 | 图片尺寸处理 | 发送图片缩略 |
| golang.org/x/sync | v0.13.0 | errgroup | 并发拉取 |
| github.com/jinzhu/copier | v0.4.0 | 结构体拷贝（MsgStruct→sdkws.MsgData） | — |

间接关键项：`mattn/go-sqlite3 v1.14.22`（CGO）、`go.uber.org/zap v1.24.0`、`google.golang.org/protobuf v1.35.1`、`google.golang.org/grpc`（仅 protocol 依赖链）。

**风险提示**：`openimsdk/protocol`、`openimsdk/tools` 使用 `-alpha` 预发布版本（`v0.0.73-alpha.12`、`v0.0.50-alpha.80`），API 不稳定，YourIM 若长期维护需锁定或 vendor。

## 1.7 构建配置

| 目标 | 命令 | 证据 |
|---|---|---|
| 桌面 | `CGO_ENABLED=1 go build` | `Makefile` build 目标 |
| WASM | `GOOS=js GOARCH=wasm go build ... wasm/cmd/main.go` | `Makefile build-wasm` |
| Android | `gomobile bind -target=android ./open_im_sdk ./open_im_sdk_callback` | `Makefile android`、`docs/gomobile-android-ios-setup.md:79` |
| iOS | `GOARCH=arm64 gomobile bind -target=ios ./open_im_sdk ./open_im_sdk_callback` | `Makefile ios` |
| CI | 仅 `ubuntu-latest` + `cd wasm/cmd && make wasm`；测试另起 server 仓 | `.github/workflows/go-build-test.yml:19-36` |
| 发布 | Android AAR / iOS xcframework | `.github/workflows/sdk-releaser.yml:63-92` |

CI 使用 Go 1.21/1.22 矩阵，而 `go.mod` 要求 `go 1.23.0`/`toolchain go1.24.0` —— **配置不一致**（见 12 章 I-09）。
