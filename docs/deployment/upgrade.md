---
title: "升级与回滚"
description: "要点：migrateOnStart: true 意味着**启动就会迁移**；因此升级前必须确认迁移已评审、已备份。"
status: IMPLEMENTED
source:
  repository: aim-docs-legacy
  path: "deployment/UPGRADE_AND_ROLLBACK.md"
  commit: UNKNOWN
lastVerified: 2026-12-28
---


> 文档状态：PARTIAL（流程基于真实构建/迁移机制；生产发布动作未在本轮执行）
> 适用范围：发布负责人、运维
> 最后更新时间：2026-12-28

## 1. 升级对象总表

| 对象 | 方式 | 前置 | 回滚 |
| --- | --- | --- | --- |
| AIM Server 镜像 | 替换镜像 + 重启进程 | 备份 DB、确认迁移计划 | 旧镜像 + 向前兼容迁移（见 §3） |
| 数据库迁移 | 随服务启动自动执行 | 全库备份 | **通常不可回滚**，只能向前修复 |
| SDK Core | 新 AAR / XCFramework | CI 产物 + SHA256 | 换回旧产物 |
| Android | APK/AAB | 签名、版本号递增 | 发旧版本包 |
| iOS | Archive/TestFlight | 证书、CA 一致 | 回滚 TestFlight 版本 |
| Web | 静态产物 | `npm run build` 通过 | 保留上一版 `dist` |
| Nginx | reload | `nginx -t` | 回滚配置文件 + reload |
| 契约（API/WS） | 只增不改 | 兼容性评审 | 走子协议大版本 |

## 2. Server 升级步骤

```powershell
# 1) 备份（在数据库主机上，禁止在生产高峰）
pg_dump -h <host> -U aim -d aim -Fc -f aim_before_<version>.dump
# 2) 记录当前状态
docker ps --filter "name=prod-aim" --format "{{.Names}}\t{{.Image}}"
# 3) 拉新镜像并替换（按实际编排执行）
# 4) 观察启动日志：迁移是否完成、是否因缺密钥启动失败
# 5) 健康检查
curl -I https://api.aim.alsoapp.com/third/prometheus
```

要点：`migrateOnStart: true` 意味着**启动就会迁移**；因此升级前必须确认迁移已评审、已备份。

## 3. 数据库回滚限制（必读）

| 情形 | 能否回滚 | 说明 |
| --- | --- | --- |
| 加列（有默认值） | 可保留列，无需回滚 | 旧代码忽略新列 |
| 加索引 | 可 `drop index` | 影响小 |
| 替换约束（如 0036 增加 `SENDING`） | **不建议** | 旧代码不认识 `SENDING` 会重复投递 → 只能向前修复 |
| 数据回填 | 不可逆 | 需备份恢复 |
| 阅后即焚销毁（`content_purged=true`） | 不可逆 | 内容永久丢失 |
| 物理删除消息 | 不可逆 | 只能靠备份 |

## 4. 客户端升级

| 端 | 步骤 | 验证 |
| --- | --- | --- |
| Android | 换 AAR → Clean/Rebuild → 冒烟（登录/收发/媒体/通话/官方账号）→ 发版 | AVD 或真机 |
| iOS | 换 XCFramework → CI 构建 → TestFlight | 真机 |
| Web | `npm ci && npm run build` → 发布 `dist` | 浏览器（注意自签 CA 信任） |

## 5. 兼容矩阵

| 变更 | 兼容要求 |
| --- | --- |
| 新增 REST 字段 | 向后兼容，客户端忽略未知字段 |
| 删除/改义字段 | 禁止；必须新字段 + 旧字段保留一个大版本 |
| 新增 WS 事件 | 兼容；旧客户端忽略 |
| seq 类型 | 永远字符串传输，禁止改回数字 |
| ABI 方法名 | 不得改名；新增用新名 |
| 子协议 | `aim.v1` 不变；不兼容改 `aim.v2` |

## 6. Nginx 变更流程

```bash
cp /etc/nginx/conf.d/aim.conf /etc/nginx/conf.d/aim.conf.bak-$(date +%F)
# 编辑后
nginx -t && nginx -s reload
```

禁止：把测试域名指到生产上游；用请求 Host 决定存储桶；改动 10001 的归属。

## 7. 回滚检查清单

- [ ] 旧镜像/旧产物可用（本地或 registry 保留）
- [ ] 数据库备份可恢复（已演练）
- [ ] 是否有不可逆迁移？（有则放弃回滚，改向前修复）
- [ ] 客户端是否已升级到不兼容版本？
- [ ] 回滚后证书/CA 是否仍匹配
- [ ] 回滚后监控指标恢复

## 8. 发布门禁（建议）

1. CI 通过（构建 + 单测 + 契约快照）。
2. 迁移评审（影响表、锁时长、回滚策略）。
3. 冒烟清单（登录、收发、媒体、通话、官方账号）。
4. 变更记录与回滚方案写入发布说明。

## 9. 相关文档

[../database/MIGRATION_GUIDE.md](../database/migrations) · [DEPLOYMENT_OVERVIEW.md](./overview) · [../release/VERSIONING_AND_RELEASE.md](../release/index)