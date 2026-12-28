---
title: "Kafka"
description: "AIM 用 Kafka 做消息异步落库与推送管道：topic 划分、消费者组、确认语义与积压排查"
status: IMPLEMENTED
source:
  repository: aim-server
  path: "config/kafka.yml、deploy/standalone/.env.example"
  commit: ee8dafa
lastVerified: 2026-12-28
---

# Kafka

## 1. Topic 与职责

| 变量 | 用途 |
| --- | --- |
| `KAFKA_TO_PG_TOPIC` | 落库管道，消费失败不提交 offset |
| `KAFKA_TO_REDIS_TOPIC` | 会话/Seq/未读缓存更新，按分区独立提交 |
| `KAFKA_TO_PUSH_TOPIC` | 在线下发触发 |
| `KAFKA_TO_OFFLINE_PUSH_TOPIC` | 离线推送 |
| `KAFKA_TO_DLQ_TOPIC` | 死信，反复失败的消息进这里 |

| 消费者组 | 说明 |
| --- | --- |
| `KAFKA_TO_PG_GROUP_ID` | 落库消费组 |
| `KAFKA_TO_REDIS_GROUP_ID` | 缓存消费组 |
| `KAFKA_TO_PUSH_GROUP_ID` / `KAFKA_TO_OFFLINE_PUSH_GROUP_ID` | 推送消费组 |

`toRedis` 与 `toPG` 使用**不同消费者组**，进度独立，允许短暂不一致。

## 2. 语义

- `KAFKA_PRODUCER_ACK` 决定生产端确认级别；生产默认要求可靠（`all` 级别语义），吞吐优先时才降级。
- 消费端：写失败不提交 offset（至少一次），因此**业务侧必须幂等**。
- 顺序：同分区有序；跨分区无全局序，因此跨会话不保证顺序，同会话靠 seq。

## 3. 积压排查

```powershell
# 查看消费组 lag（在 kafka 容器内执行）
kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group <group-id>
```

| 现象 | 判断 |
| --- | --- |
| `toPG` lag 持续增长 | `aim-msgtransfer` 挂了 / PG 写入慢 / 锁等待 |
| `toRedis` 单分区 lag | 该分区消息异常，看日志是否重复报错 |
| DLQ 有量 | 消息本身不可处理（脏数据/反序列化失败） |
| 消息发出但查不到 | 先看 `toPG` 是否消费，再看是否因重复键被幂等收敛 |

## 4. 运维注意

1. Topic 分区数决定并行度，扩分区会改变 key 到分区映射，需评估顺序影响。
2. 不要手工往业务 topic 灌数据，会破坏 seq 与幂等状态。
3. TLS 接入用 `KAFKA_TLS_*` 系列变量，私钥不进镜像。