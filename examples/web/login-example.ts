// AIM Web WASM SDK 最小登录与发送文本示例
// 完整度：ILLUSTRATIVE（真实方法来自 aim-core-sdk packages/web/src/client.ts v27.1.0-beta，未在本仓库独立打包运行）
import { AIMClient } from "@aim/sdk-web"

export async function loginAndSend(userID: string, aimToken: string, peerID: string) {
  const client = new AIMClient({
    apiUrl: "https://api.aim.alsoapp.com",
    wsUrl: "wss://ws.aim.alsoapp.com:10001",
    platformID: 5, // Web
  })
  try {
    await client.initialize()
    await client.login({ userID, token: aimToken }) // 真实签名：login(options: LoginOptions)
    const sent = await client.im.sendText(peerID, "你好，来自 Web")
    console.log("sent clientMsgID=", sent.clientMsgID)
  } catch (err) {
    // AIMError 含 code/codeName/message，按真实错误码处理；token 过期先刷新再重连
    console.error("AIM Web error:", err)
  } finally {
    await client.logout().catch(() => undefined)
  }
}