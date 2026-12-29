---
title: "Demo：表情与贴纸"
description: "AIM 贴纸包列表、详情、安装/卸载/排序、收藏、最近使用、素材地址与发送贴纸消息的真实流程"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/aim_sdk/testdata/p7b_public_api.golden.txt"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：表情与贴纸（CODE_REFERENCE）

贴纸元数据由 AIM API 管理，图片素材全部存对象存储（客户端经 `GET /sticker/file/*path` 或 `/sticker/asset_url` 获取，不依赖服务端本地文件）。截至 SDK Commit `9ec1bc94`，165 个 Go golden 公开方法中没有独立 sticker 方法；贴纸市场 REST 由客户端业务层直接调用，贴纸消息走普通消息发送链路（`CreateFaceMessage(operationID, index int, data string) string` + `SendMessage`）。

## 1. 浏览贴纸包与详情

```bash
curl -X POST 'https://api.aim.alsoapp.com/sticker/packs' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"category":"","keyword":"","sort":"hot","page":1,"pageSize":20}'

curl -X POST 'https://api.aim.alsoapp.com/sticker/pack/detail' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"packID":"<贴纸包ID>"}'

curl -X POST 'https://api.aim.alsoapp.com/sticker/updates' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{}'
```

## 2. 安装、卸载、排序与收藏

```bash
POST /sticker/user/add_pack     {"packID":"<贴纸包ID>"}
POST /sticker/user/remove_pack  {"packID":"<贴纸包ID>"}
POST /sticker/user/reorder_packs {"packIDs":["<p1>","<p2>"]}
POST /sticker/favorite/add      {"assetID":"<贴纸素材ID>"}
POST /sticker/favorite/remove   {"assetID":"<贴纸素材ID>"}
POST /sticker/recent/report     {"assetID":"<贴纸素材ID>"}
```

- 已安装列表：`POST /sticker/user/packs`；收藏列表：`POST /sticker/favorites`；最近使用：`POST /sticker/recent`（请求体字段以 [贴纸 API](/api/rest/sticker) 对应小节为准；无参数接口传 `{}`）。
- 客户端应把已安装贴纸包目录/素材落本地磁盘缓存，支持断网展示与动画；贴纸对象长期保留、不被 15 天清理淘汰。

## 3. 获取素材地址

```bash
curl -X POST 'https://api.aim.alsoapp.com/sticker/asset_url' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"assetID":"<贴纸素材ID>","thumbnail":false}'
```

也可访问 `GET /sticker/file/*path`（兼容历史相对路径：对象存在时 302 到对象存储地址，缺失返回 410）。

## 4. 发送贴纸消息

1. 通过 `CreateFaceMessage(operationID, index, data)` 生成表情消息（`index`/`data` 以真实贴纸消息格式为准，通常包含贴纸素材地址/标识）。
2. `SendMessage(callback, operationID, message, recvID, groupID, offlinePushInfo, isOnlineOnly)` 发送；群聊填 `groupID`，单聊填 `recvID`。
3. 对端通过 `im.message.new` 接收并按贴纸消息气泡渲染（贴纸消息无背景色，保持动效）。

## 5. Web 端范围

Web 端仅同步已安装贴纸状态与在聊天输入面板使用，不开放贴纸市场/管理页面；不要在 Web 自行实现市场入口。

## 6. 约束

- 贴纸消息不能直传服务端本地路径字段；服务端只保留对象存储引用与业务元数据。
- 所有接口字段见 [贴纸 API](/api/rest/sticker)；对象存储链路见 [文件与媒体 Demo](./file-media.md)。