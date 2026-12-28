---
title: "AIM 官方账号平台部署说明"
description: "---"
status: NOT_VERIFIED
source:
  repository: v27.1.0-beta-official-account-reports
  path: "AIM_OFFICIAL_ACCOUNT_DEPLOYMENT_NOTES.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> **本轮未执行任何部署**：没有构建生产镜像、没有 `docker compose up`、没有执行生产库迁移、没有 push。
> 本文只写「要上线时按什么顺序做、必须检查什么」，以及本机验证时的真实命令。

---

## 1. 部署形态（沿用现状，不新增组件）

- Server：单容器（`prod-aim-server-api-01`），一个进程组内含 API / WS Gateway / RPC / push / 定时任务。
  编排在 `deploy/standalone/docker-compose.yml`，镜像 `${AIM_SERVER_IMAGE}`，环境变量走 `.env`。
- 迁移：容器启动时由 `POSTGRES_MIGRATE_ON_START`（默认 true）自动执行，新迁移 `0033` 会被自动应用。
- PostgreSQL / Redis / Kafka / RustFS：外部独立部署，地址与凭证由 `.env` 注入。
- 统一入口：Nginx（`prod-aim-nginx-01`）代理 api/ws/file/rtc。

**不需要新增**：消息队列、调度器、搜索集群、独立管理后台容器。

---

## 2. 服务端上线步骤

1. 构建镜像（现有 CI 流程，不在本任务范围）：
   ```bash
   docker build -f deploy/standalone/Dockerfile -t $AIM_SERVER_IMAGE .
   ```
2. 备份数据库（迁移前必须）：
   ```bash
   pg_dump -Fc "$POSTGRES_DSN" > aim-$(date +%Y%m%d-%H%M).dump
   ```
3. 应用迁移（二选一）：
   - 由 `entrypoint.sh` 在容器启动时自动执行（默认行为）；
   - 或先单独跑一次迁移再启动，避免多副本同时迁移：
     ```bash
     docker run --rm --env-file .env $AIM_SERVER_IMAGE /opt/aim/aim-server -migrate-only
     ```
     （若镜像未提供该参数，则依赖 `POSTGRES_MIGRATE_ON_START=true`，并**先停旧容器**避免并发迁移。）
4. 启动：
   ```bash
   docker compose -f deploy/standalone/docker-compose.yml up -d
   docker logs -f prod-aim-server-api-01
   ```
5. 迁移后校验（必须）：
   ```sql
   select count(*) from im_official_account;                       -- 至少 1（oa_aim_team）
   select official_account_id, username, category, verification_status, im_user_id
     from im_official_account where official_account_id = 'oa_aim_team';
   select count(*) from im_official_account_member;                 -- 至少 1（AIM Team OWNER）
   ```

> `0033` 全部为 `create table if not exists` + `on conflict do nothing/update`，重复执行安全；
> 但**仍然不要**在未备份的生产库上首次执行。

---

## 3. 回滚

`0033` 只新增表，不修改既有表，因此：

- **代码回滚**：直接回退镜像 tag 即可，旧版本不读写 `im_official_*`，功能消失但系统正常。
- **数据回滚**（仅测试库用，生产需评估）：
  ```sql
  drop table if exists im_official_account_auto_reply, im_official_account_menu,
    im_official_account_report, im_official_account_audit_log,
    im_official_account_broadcast_delivery, im_official_account_broadcast,
    im_official_account_post, im_official_account_verification_record,
    im_official_account_verification, im_official_account_follower,
    im_official_account_member, im_official_account;
  ```
  注意：`oa_aim_team` 的 `im_user_id` 指向 `u_aim_team`，**删除官方账号表不影响 AIM Team 的既有安全通知**。

---

## 4. 配置项

官方账号平台**没有新增必需环境变量**，全部复用现有：

| 变量 | 用途 |
| --- | --- |
| `POSTGRES_*` / `POSTGRES_DSN` | 12 张新表所在库 |
| `REDIS_*` | 既有缓存（官方身份解析缓存使用进程内 60s 缓存，不依赖 Redis） |
| `S3_*` / `S3_PUBLIC_ENDPOINT` | 官方账号头像、内容图片、菜单图 |
| `SHARE_SECRET` / `IM_ADMIN_USER` | 平台管理员判定（`CheckAdmin`） |

对象存储要求：
- 桶仍是项目固定的 `aim`，**不随域名变化**；官方账号资源按 `group_name` 归类（建议 `official/avatar`、`official/post`），
  以便沿用既有的分层保留策略（头像长期保留，内容按业务策略）。
- 落库只存 `object_key`/`asset_id`，**不得**写短期签名 URL。

---

## 5. 客户端发布顺序（重要）

官方账号依赖新内核，**旧内核调用 `official.*` 会得到 `unknown_method`**。因此：

1. **先上服务端**（新增接口对旧客户端无影响，可安全先行）。
2. **再发客户端**（Android AAR 已含 `official.*`；iOS 未验证，暂不应发布）。
3. Android 发布前检查：
   - `core/aim-sdk/libs/aim-sdk-release.aar` 的 SHA256 与 `aim-sdk-release.SHA256SUMS` 首行一致
     （本轮值 `ae98cf00ca3c53217fd98a6680bb43f9cad57f2e9d6422af408e2d910e824762`）；
   - APK 内 `lib/arm64-v8a/libaim_sdk.so` 含 `/official/accounts` 字符串（本轮实测为真）。

---

## 6. 本机（开发机）验证用的真实命令

服务端：

```powershell
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
cd D:\temp\im\workspace\aim-server
go build ./...; go vet ./internal/api ./internal/rpc/msg ./pkg/officialaccount
go test ./pkg/officialaccount/ -count=1
$env:AIM_TEST_DSN="postgres://postgres:postgres@127.0.0.1:55433/aim_team_test?sslmode=disable"
go test ./internal/api -run TestOfficialAccount -count=1 -v
go test ./pkg/common/storage/database/pg -run TestMigrateEmptyDatabase -count=1 -v
```

Android 内核与 AAR（顺序不能颠倒）：

```powershell
# 1) Go 侧生成 .so（NDK 路径含空格，必须用 8.3 短路径）
cd D:\temp\im\workspace\aim-core-sdk
$env:PATH="D:\temp\im\go-win\go\bin;"+$env:PATH
$env:ANDROID_HOME="D:\PROGRA~1\Android\SDK"
$env:ANDROID_NDK_HOME="D:\PROGRA~1\Android\SDK\ndk\27.0.12077973"
pwsh -File scripts\build-android-abi.ps1

# 2) 打 AAR
cd platforms\android
$env:JAVA_HOME="D:\Program Files\Android\Android Studio\jbr"
& "D:\temp\im\tools\gradle-9.9.4\bin\gradle.bat" --no-daemon -q :aim-sdk:assembleRelease

# 3) 换入 Android 工程 + 更新校验清单
Copy-Item aim-sdk\build\outputs\aar\aim-sdk-release.aar D:\temp\im\chat\core\aim-sdk\libs\ -Force

# 4) 构建 APK
cd D:\temp\im\chat
& "D:\temp\im\tools\gradle-9.9.4\bin\gradle.bat" --no-daemon -q :feature:official:testDebugUnitTest :app:assembleDebug
```

Web（云主机）：

```bash
cd /home/user/aim-web
npx tsc --noEmit && npm run build && npx vitest run tests/unit/officialAccount.test.ts
```

---

## 7. 上线前必须补的检查（当前缺口）

| 项 | 说明 |
| --- | --- |
| 真实客户端登录后的业务流 | 本轮只在编译/单测层验证，未跑「登录 → 搜索 → 关注 → 私聊」 |
| Push | 广播目前只写台账，用户端不会收到提醒 |
| 限流 | `/official/*` 是否被网关限流覆盖需确认 |
| iOS | 未编译，禁止发布 |
| Web wasm | 仍是旧内核，Web 走 REST；如要统一，需重建 wasm 后切换 |
| Nginx | 无需新增 location（`/official` 在既有 API 路由内），但要确认 `/api/official/*`（如走前缀重写）已透传 |