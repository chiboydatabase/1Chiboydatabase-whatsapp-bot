const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require("@adiwajshing/baileys")
const P = require("pino")
const express = require("express")

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth_info")
  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
    logger: P({ level: "silent" })
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "close") {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      if (shouldReconnect) startBot()
    } else if (connection === "open") {
      console.log("✅ WhatsApp bot connected")
    }
  })

  // Listen for messages
  sock.ev.on("messages.upsert", async (m) => {
    const msg = m.messages[0]
    if (!msg.message) return
    const from = msg.key.remoteJid
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text

    if (text && text.toLowerCase() === ".menu") {
      const uptime = process.uptime()
      const hours = Math.floor(uptime / 3600)
      const minutes = Math.floor((uptime % 3600) / 60)
      const seconds = Math.floor(uptime % 60)

      const menu = `╔═▶𝐂𝐘𝐁𝐄𝐑𝐒𝐏𝐀𝐂𝐄 𝐕𝟏◀═╗  
║ ➤ User: Moses n  
║ ➤ Bot: ᖫ chibot 𝙼𝙳 💚ᖭ   
║ ➤ Uptime: ${hours} hours, ${minutes} minutes, ${seconds} seconds  
║ ➤ Owner: chiboydatabase 
║ ➤ Channel: https://chat.whatsapp.com/K9PmHiOJHGpHSfpSSzfSds?mode=ac_t
╟─▶ 𝐌𝐄𝐍𝐔𝐒 ◀─╢  
║ • .allmenu  
║ • .ownermenu  
║ • .groupmenu  
║ • .logomenu  
║ • .downloadmenu  
║ • .othermenu  
╚═════════════════╝`

      await sock.sendMessage(from, { text: menu }, { quoted: msg })
    }
  })
}

// Start bot
startBot()

// Keep alive server for Render
const app = express()
app.get("/", (req, res) => res.send("WhatsApp Bot is running..."))
app.listen(3000, () => console.log("Server running on 3000"))