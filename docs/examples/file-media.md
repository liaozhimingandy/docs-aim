---
title: "Demo：文件与媒体"
description: "AIM 对象上传授权、表单上传、发送图片/语音/视频消息、下载与获取文件访问地址的完整流程，说明 file.aim.alsoapp.com 代理访问"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "internal/api/router.go; aim-core-sdk/aim_sdk/testdata/p7b_public_api.golden.txt"
  commit: "docs-aim generated"
lastVerified: 2026-12-29
---

# Demo：文件与媒体（CODE_REFERENCE）

## 1. 上传链路

客户端 **不直接访问 RustFS**。统一流程是：调用 AIM API 获取上传授权（`url`/`file`/`formData`/`header`）→ 按授权向对象地址上传 → 调用 complete 接口确认 → 发送媒体消息。对象存储桶固定绑定项目名 `aim`，域名由代理层处理，外部经 `file.aim.alsoapp.com` 访问；自签 CA 已内嵌到各端。

### 1.1 申请表单直传授权

```bash
curl -X POST 'https://api.aim.alsoapp.com/object/initiate_form_data' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"photo.jpg","size":182400,"contentType":"image/jpeg","group":"chat","millisecond":0,"absolute":false}'
```

响应 `data`：`id`、`url`、`file`、`header[]`、`formData{}`、`expires`、`successCodes[]`。

### 1.2 POST 上传

按返回的 `url` 发 `multipart/form-data`：依次带上 `formData` 中全部键值、`header` 指定请求头，文件字段名为 `file`；HTTP 状态码在 `successCodes` 内即成功。

```bash
curl -X POST "$UPLOAD_URL" \
  -F "key=$FORM_KEY" -F "policy=$FORM_POLICY" \
  -F "x-amz-signature=$FORM_SIGNATURE" \
  -F "file=@photo.jpg"
```

### 1.3 完成上传

```bash
curl -X POST 'https://api.aim.alsoapp.com/object/complete_form_data' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"id":"<上一步返回的 id>","urlPrefix":""}'
```

响应 `data.url` 为对象可访问地址（经文件域代理）。大文件可改用分片：`POST /object/part_limit`、`/object/part_size`、`/object/initiate_multipart_upload`、`/object/auth_sign`、`/object/complete_multipart_upload`（字段见 [文件 API](/api/rest/file)）。

### 1.4 获取/刷新访问地址

```bash
curl -X POST 'https://api.aim.alsoapp.com/object/access_url' \
  -H "token: $AIM_TOKEN" -H 'Content-Type: application/json' \
  -d '{"name":"<对象名>","query":{"download":"0"}}'
```

对象读取也可走 `GET /object/*name`（302 重定向到预签名地址）或 `file.aim.alsoapp.com` 文件域；客户端应缓存对象名/稳定地址并按需刷新预签名 URL。

## 2. 发送媒体消息

先上传得到对象 URL，再生成并发送消息：

| 类型 | SDK Go 真实方法（golden） |
| --- | --- |
| 图片 | `CreateImageMessageByURL(operationID, sourcePath, sourcePicture, bigPicture, snapshotPicture)` 或 `CreateImageMessage(operationID, imagePath)` |
| 语音 | `CreateSoundMessageByURL(operationID, soundBaseInfo)` 或 `CreateSoundMessage(operationID, soundPath, duration)` |
| 视频 | `CreateVideoMessageByURL(operationID, videoBaseInfo)` 或 `CreateVideoMessage(operationID, videoPath, videoType, duration, snapshotPath)` |
| 文件 | `CreateFileMessageByURL(operationID, fileBaseInfo)` 或 `CreateFileMessage(operationID, filePath, fileName)` |

生成后用 `SendMessage(callback SendMsgCallBack, operationID, message, recvID, groupID, offlinePushInfo, isOnlineOnly)` 发送；上传进度可通过 `UploadFile(callback Base, operationID, req string, progress UploadFileCallback)` 获取。REST 层最终仍通过 `POST /msg/send_msg` 发送。

接收端展示要求：图片等比缩小自适应；视频封面等比自适应、点击全屏播放；首次查看落本地磁盘缓存以支持断网查看，长按可保存到公共目录；媒体 URL 失效时应通过对象名重新获取访问地址，而非把预签名 URL 当缓存键。

## 3. 下载文件

- 使用消息中的对象 URL / 通过 `/object/access_url` 重新换取；经 `file.aim.alsoapp.com` 代理下载，不直连 RustFS。
- 聊天图片/视频/语音等对象默认保留 15 天，表情包与头像分组长期保留；过期对象返回 410/不存在时提示重新发送。

## 4. 注意事项

- 上传授权的 `expires` 到期后必须重新申请；`successCodes` 以接口返回为准，不要硬编码仅 200。
- 客户端需校验证书链（内置 AIM 自签根证书）；不要在生产包关闭 TLS 校验。
- 图片必须压缩/等比缩放后再上传，避免原图直传造成流量与存储浪费。