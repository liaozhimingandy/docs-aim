// AIM iOS SDK 最小登录与发送文本示例
// 完整度：ILLUSTRATIVE（真实方法来自 AIMSDK v27.1.0-beta AIMClient.swift，未在本仓库独立编译）
// 前置：接入项目真实 XCFramework，按 App 生命周期持有 AIMClient
import Foundation
import AIMSDK

@MainActor
final class LoginExample {
    private var client: AIMClient?

    func start(userID: String, aimToken: String, peerID: String, tlsCaPem: String?) async {
        do {
            let config = AIMConfig(
                apiURL: "https://api.aim.alsoapp.com",
                wsURL: "wss://ws.aim.alsoapp.com:10001",
                platformID: 2, // iOS
                systemType: "iOS",
                tlsCaPem: tlsCaPem // 项目内置 AIM 自签根证书 PEM；勿在生产关闭 TLS 校验
            )
            let c = try await AIMClient(config: config)
            client = c
            _ = try await c.auth.login(userID: userID, token: aimToken)
            let msg = try await c.im.sendText(recvID: peerID, text: "你好，来自 iOS")
            print("sent clientMsgID=\(msg.clientMsgID)")
        } catch {
            // AIMError 含真实 errCode/errMsg，按业务提示与重试策略处理
            print("AIM error: \(error)")
        }
    }

    func close() async {
        try? await client?.auth.logout()
    }
}