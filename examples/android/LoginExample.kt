// AIM Android SDK 最小登录与发送文本示例
// 完整度：ILLUSTRATIVE（真实方法来自 aim-sdk v27.1.0-beta AIMClient.kt / AIMCore.kt，未在本仓库独立编译）
// 前置：接入项目真实 AAR（GitHub Actions 产物），在协程中调用
package com.example.aimdemo

import im.aim.sdk.AIMClient
import im.aim.sdk.AIMConfig
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class LoginExample(private val scope: CoroutineScope) {
    private var client: AIMClient? = null

    fun start(userID: String, aimToken: String, peerID: String, tlsCaPem: String?) {
        scope.launch(Dispatchers.IO) {
            try {
                val cfg = AIMConfig(
                    apiUrl = "https://api.aim.alsoapp.com",
                    wsUrl = "wss://ws.aim.alsoapp.com:10001",
                    platformID = 2, // Android
                    systemType = "Android",
                    tlsCaPem = tlsCaPem, // 内置 AIM 自签根证书 PEM；勿在生产关闭 TLS 校验
                )
                val c = AIMClient.create(cfg)
                client = c
                c.login(userID, aimToken)       // 真实签名：suspend fun login(userID: String, token: String): AIMIdentity
                c.im.sendText(peerID, "你好，来自 Android") // 真实签名：suspend fun sendText(recvID: String, text: String): AIMMessage
            } catch (e: Exception) {
                // SDK 抛出异常或返回错误码时按真实错误类型处理，不要吞掉
                e.printStackTrace()
            }
        }
    }

    fun close() {
        scope.launch(Dispatchers.IO) { client?.logout() }
    }
}