---
title: "02 模块依赖关系"
description: "对每个 internal/* 包，提取其 import 中指向本仓库的其他包（github.com/openimsdk/openim-sdk-core/v3/{internal,pkg,...}），得到下表。命令示例："
status: NOT_VERIFIED
source:
  repository: aim-docs-legacy
  path: "openim-sdk-core-audit/02-module-dependencies.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


## 2.1 依赖采集方法

对每个 `internal/*` 包，提取其 import 中指向本仓库的其他包（`github.com/openimsdk/openim-sdk-core/v3/{internal,pkg,...}`），得到下表。命令示例：

```powershell
foreach ($d in (Get-ChildItem internal -Directory)) {
  Select-String -Path (Get-ChildItem -Recurse -File -Include *.go -Path $d.FullName) `
    -Pattern 'openim-sdk-core/v3/(internal|pkg)/[a-z_/]+' | % { $_.Matches.Value } | Sort-Object -Unique
}
```

## 2.2 实测依赖边

| 源包 | 依赖（本仓库内） |
|---|---|
| `internal/conversation_msg` | `internal/group`、`internal/interaction`、`internal/relation`、`internal/third/file`、`internal/user`、`pkg/api`、`pkg/cache`、`pkg/ccontext`、`pkg/common`、`pkg/constant`、`pkg/content_type`、`pkg/converter`、`pkg/db/db_interface`、`pkg/db/model_struct`、`pkg/page`、`pkg/sdk_params_callback`、`pkg/sdkerrs`、`pkg/server_api_params`、`pkg/syncer`、`pkg/utils` |
| `internal/group` | `pkg/api`、`pkg/cache`、`pkg/common`、`pkg/constant`、`pkg/datafetcher`、`pkg/db/db_interface`、`pkg/db/model_struct`、`pkg/page`、`pkg/sdk_params_callback`、`pkg/sdkerrs`、`pkg/syncer`、`pkg/utils` |
| `internal/relation` | `internal/user`、`pkg/api`、`pkg/common`、`pkg/constant`、`pkg/datafetcher`、`pkg/db/db_interface`、`pkg/db/model_struct`、`pkg/page`、`pkg/sdk_params_callback`、`pkg/sdkerrs`、`pkg/server_api_params`、`pkg/syncer`、`pkg/utils` |
| `internal/user` | `pkg/api`、`pkg/cache`、`pkg/common`、`pkg/constant`、`pkg/db/db_interface`、`pkg/db/model_struct`、`pkg/sdkerrs`、`pkg/syncer`、`pkg/utils` |
| `internal/third` | `internal/third/file`、`pkg/api`、`pkg/ccontext`、`pkg/db/db_interface`、`pkg/db/model_struct` |
| `internal/interaction` | `pkg/ccontext`、`pkg/common`、`pkg/constant`、`pkg/db/db_interface`、`pkg/db/model_struct`、`pkg/sdkerrs`、`pkg/utils` |
| `open_im_sdk` | 全部 `internal/*` + `pkg/ccontext`、`common`、`constant`、`db`、`db/db_interface`、`db/model_struct`、`sdkerrs` |

## 2.3 依赖图

```mermaid
flowchart LR
    SDK["open_im_sdk<br/>(Facade + LoginMgr)"]
    CB["open_im_sdk_callback"]
    conv["conversation_msg<br/>5941 行"]
    grp["group<br/>1772 行"]
    rel["relation<br/>781 行"]
    usr["user<br/>500 行"]
    thd["third / third.file"]
    itr["interaction<br/>2710 行"]
    syn["pkg/syncer"]
    db["pkg/db + db_interface"]
    api["pkg/api"]
    net["pkg/network"]
    cmn["pkg/common (事件队列)"]
    cch["pkg/cache"]
    ctx["pkg/ccontext"]
    wsm["wasm/* (仅 js/wasm)"]

    SDK --> conv & grp & rel & usr & thd & itr & db
    conv --> grp & rel & usr & thd & itr
    conv --> syn & api & cmn
    grp --> syn & api & db
    rel --> usr & syn & api
    usr --> syn & api & cch
    thd --> db & api
    itr --> db & cmn & ctx
    syn --> net
    api --> net
    wsm --> SDK
```

方向说明：箭头表示"调用方 → 被调用方"。**基础设施层不反向依赖业务层**（`pkg/*` 未 import `internal/*`），这是这份代码里唯一守住的架构边界。

## 2.4 依赖健康度评估

### 优点
1. **基础设施纯净**：`pkg/db`、`pkg/network`、`pkg/syncer`、`pkg/common` 均不 import `internal/*`，可被 YourIM 直接复用。
2. **同步逻辑收敛**：好友/群/群成员/黑名单统一走 `syncer.Syncer`，只用一个泛型实现 + 各自的选项（`relation.go:45-151`、`group.go:75-230`）。
3. **网络与业务隔离在接口层**：`interaction.LongConnMgr` 只依赖 `db_interface`（用于 seq），不关心消息语义。

### 问题
1. **业务层横向耦合（P1）**：`conversation_msg` 直接 import 四个业务包，并在 `notification.go:125-132` 按 contentType 数值区间分发通知。新增业务类型必须改会话包，无法插拔。
   ```go
   // internal/conversation_msg/notification.go:125-132
   if msg.ContentType > constant.FriendNotificationBegin && msg.ContentType < constant.FriendNotificationEnd {
       c.relation.DoNotification(ctx, msg)
   } else if msg.ContentType > constant.UserNotificationBegin && ... {
       c.user.DoNotification(ctx, msg)
   } else if msg.ContentType > constant.GroupNotificationBegin && ... {
       c.group.DoNotification(ctx, msg)
   }
   ```
2. **`relation` 反向依赖 `user`（P2）**：好友变更要删用户缓存并触发会话/消息头像更新（`relation.go:53-56, 60-84`），说明"资料更新"这一横切能力没有独立模块，被散落在好友/群/用户三处。
3. **`open_im_sdk` 包成为上帝对象（P2）**：它 import 全部 internal 包，同时承担"门面 + 生命周期编排 + 错误回调 + 反射调用"四种职责。
4. **无编译期依赖约束**：没有 `arch-go`/`depguard` 之类规则，未来改动容易把 `pkg` 反向依赖到 `internal`。

## 2.5 与外部依赖的耦合点

| 耦合点 | 位置 | 影响 |
|---|---|---|
| `sdkws.MsgData` 直接用作发送体与本地模型来源 | `api.go:657-667`（`copier.Copy`） | 协议字段变更会穿透到 SDK 内部；YourIM 若换协议需整层替换 |
| `constant` 中的 reqIdentifier 与 Server 强绑定 | `pkg/constant/constant.go:181-191` | 与 Server 同版本才安全 |
| `errs.CodeError` 作为错误载体 | `caller.go:224-228`、`apicb.go:25` | 错误码空间由 `openimsdk/tools` 定义，无法自定义业务码（除非包装） |
| Gob 编码依赖两端 Go 结构一致 | `interaction/encoder.go:34-51` + server `internal/msggateway/encoder.go` | 跨语言客户端（Rust/Java 自研）无法直接复用 WS 协议 |
