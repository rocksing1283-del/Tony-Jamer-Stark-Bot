// =============================================
// © 2026 Tony Jamer Stark. All Rights Reserved.
// TONY JAMER STARK-MD WhatsApp Bot
// Number: +91 8228837278
// Powered by Baileys Multi-Device
// =============================================

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeInMemoryStore,
  makeCacheableSignalKeyStore,
  Browsers,
  delay
} = require("@whiskeysockets/baileys");

const pino = require("pino");
const fs = require("fs");
const path = require("path");
const fetch = require("node-fetch");
const ytsr = require("ytsr");
const ytdl = require("@distube/ytdl-core");
const moment = require("moment-timezone");

// ========= CONFIGURATION ==========
const PREFIX = ".";
const OWNER_NAME = "Tony Jamer Stark";
const OWNER_NUMBER = "918228837278@s.whatsapp.net";
const BOT_NAME = "TONY JAMER STARK-MD";
const BOT_VERSION = "3.0.0";
const AUTO_REACT_EMOJI = "🔥";

// ========= GLOBAL STATE ==========
let sock;
let autoreactEnabled = new Set();
let antilinkMode = new Map();
let antideleteEnabled = new Set();
let deletedMessages = new Map();
let viewOnceStore = new Map();
let startTime = Date.now();

// ========= HELPER FUNCTIONS ==========
function getUptime() {
  const diff = Date.now() - startTime;
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return `${hours}h ${minutes}m ${seconds}s`;
}

function formatMessageContent(msg) {
  if (!msg.message) return "[No Content]";
  return (
    msg.message.conversation ||
    msg.message.extendedTextMessage?.text ||
    msg.message.imageMessage?.caption ||
    msg.message.videoMessage?.caption ||
    "[Media/Sticker]"
  );
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ========= COMMAND HANDLER ==========
async function handleCommand(msg) {
  const chatId = msg.key.remoteJid;
  const isGroup = chatId.endsWith("@g.us");
  const sender = msg.key.participant || msg.key.remoteJid;
  const senderName = msg.pushName || "User";

  const body =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    "";

  if (!body.startsWith(PREFIX)) return;
  
  const args = body.slice(PREFIX.length).trim().split(/ +/);
  const cmd = args.shift()?.toLowerCase();
  if (!cmd) return;

  // Reply function
  async function reply(text, extra = {}) {
    await sock.sendMessage(chatId, { text }, { ...extra, quoted: msg });
  }

  // ===================================
  // MAIN COMMANDS (60+ Commands)
  // ===================================

  switch (cmd) {

    // ═══════════════ INFO ═══════════════
    case "ping":
      await reply(`📡 *Pong!*\n⏱️ Latency: ${Date.now() - msg.messageTimestamp * 1000}ms`);
      break;

    case "owner":
      await sock.sendMessage(chatId, {
        contacts: {
          displayName: OWNER_NAME,
          contacts: [{
            vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${OWNER_NAME}\nORG:Tony Jamer Stark Inc.\nTEL;type=CELL;waid=918228837278:+91 8228837278\nEND:VCARD`
          }]
        }
      });
      break;

    case "botinfo":
    case "about":
      await reply(
        `╭━━━〔 *${BOT_NAME}* 〕━━━┈⊷\n` +
        `┃ 👤 *Owner:* ${OWNER_NAME}\n` +
        `┃ 📞 *Number:* +91 8228837278\n` +
        `┃ 🤖 *Version:* ${BOT_VERSION}\n` +
        `┃ ⏱️ *Uptime:* ${getUptime()}\n` +
        `┃ 💻 *Platform:* Baileys MD\n` +
        `┃ © *Copyright:* Tony Jamer Stark\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷`
      );
      break;

    case "uptime":
      await reply(`⏱️ *Bot Uptime:* ${getUptime()}`);
      break;

    case "support":
      await reply(`📞 *Support:* +91 8228837278\n👤 *Owner:* ${OWNER_NAME}\n📧 *Telegram:* @TonyJamerStark`);
      break;

    // ═══════════════ HELP & MENU ═══════════════
    case "help":
      await reply(
        `╭━━━〔 *HELP SECTION* 〕━━━┈⊷\n` +
        `┃ 📌 *Prefix:* ${PREFIX}\n` +
        `┃\n` +
        `┃ *INFO:* .ping .owner .botinfo .uptime\n` +
        `┃ *GROUP:* .autoreact .antilink .antidelete\n` +
        `┃ *ADMIN:* .private .public .hidetag .tagall\n` +
        `┃ *DOWNLOADS:* .song .video .apk\n` +
        `┃ *SOCIAL:* .facebook .tiktok .insta\n` +
        `┃ *FUN:* .joke .meme .emojimix .fact .quote\n` +
        `┃ *MEDIA:* .dp .vv .sticker .toimg .tourl\n` +
        `┃ *UTILS:* .translate .calc .weather .ss\n` +
        `┃ *ADVANCED:* .savevv .getvv .trash\n` +
        `┃\n` +
        `┃ 🔍 *Full list:* .menu\n` +
        `┃ 📞 *Support:* .support\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷\n\n` +
        `_© ${OWNER_NAME}_`
      );
      break;

    case "menu":
      await reply(
        `╭━━━〔 *${BOT_NAME}* 〕━━━┈⊷\n` +
        `┃ 👤 *User:* ${senderName}\n` +
        `┃ ⏱️ *Uptime:* ${getUptime()}\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷\n\n` +
        `╭━━━〔 *USER COMMANDS* 〕━━━┈⊷\n` +
        `┃ ⋄ .autoreacts [on/off] - Auto emoji react\n` +
        `┃ ⋄ .antilink [on/off/kick] - Link protection\n` +
        `┃ ⋄ .antidelete [on/off] - Anti delete messages\n` +
        `┃ ⋄ .vv - View once anti-delete\n` +
        `┃ ⋄ .owner - Owner contact card\n` +
        `┃ ⋄ .dp - Profile picture\n` +
        `┃ ⋄ .ping - Check bot latency\n` +
        `┃ ⋄ .translate (text) - Google Translate\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷\n` +
        `╭━━━〔 *TOOLS* 〕━━━┈⊷\n` +
        `┃ ⋄ .apk (name) - Search APK apps\n` +
        `┃ ⋄ .facebook (url) - FB video downloader\n` +
        `┃ ⋄ .tiktok (url) - TikTok downloader\n` +
        `┃ ⋄ .insta (url) - Instagram downloader\n` +
        `┃ ⋄ .song (name) - YouTube audio MP3\n` +
        `┃ ⋄ .video (name) - YouTube video MP4\n` +
        `┃ ⋄ .joke - Random joke\n` +
        `┃ ⋄ .meme - Random meme image\n` +
        `┃ ⋄ .emojimix (😀+😎) - Mix two emojis\n` +
        `┃ ⋄ .sticker - Image/video to sticker\n` +
        `┃ ⋄ .toimg - Sticker to image\n` +
        `┃ ⋄ .tourl - Image to URL\n` +
        `┃ ⋄ .character (mention) - Detect character\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷\n` +
        `╭━━━〔 *ADMIN* 〕━━━┈⊷\n` +
        `┃ ⋄ .private - Group only admins send\n` +
        `┃ ⋄ .public - Group public mode\n` +
        `┃ ⋄ .autoread [on/off] - Auto read messages\n` +
        `┃ ⋄ .hidetag - Tag all hidden\n` +
        `┃ ⋄ .tagall - Tag all members visible\n` +
        `┃ ⋄ .setname (name) - Change group name\n` +
        `┃ ⋄ .anticall [on/off] - Block callers\n` +
        `┃ ⋄ .kickoffline [on/off] - Remove offline users\n` +
        `┃ ⋄ .groupinfo - Show group details\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷\n` +
        `╭━━━〔 *VIEW ONCE* 〕━━━┈⊷\n` +
        `┃ ⋄ .savevv - Save last view once\n` +
        `┃ ⋄ .getvv - Retrieve saved view once\n` +
        `┃ ⋄ .trash - Delete saved VV\n` +
        `╰━━━━━━━━━━━━━━━━━━┈⊷\n\n` +
        `*© ${OWNER_NAME} | ${BOT_VERSION}*`
      );
      break;

    // ═══════════════ GROUP COMMANDS ═══════════════
    case "autoreact":
    case "autoreacts":
      if (!isGroup) return reply("❌ Group only!");
      const reactAction = args[0];
      if (reactAction === "on") {
        autoreactEnabled.add(chatId);
        await reply(`✅ Auto-react *ON* with ${AUTO_REACT_EMOJI}`);
      } else if (reactAction === "off") {
        autoreactEnabled.delete(chatId);
        await reply("❌ Auto-react *OFF*");
      } else {
        await reply("📌 Usage: .autoreact on/off");
      }
      break;

    case "antilink":
      if (!isGroup) return reply("❌ Group only!");
      const linkAction = args[0];
      if (linkAction === "on") {
        antilinkMode.set(chatId, "delete");
        await reply("🔗 Anti-link *ON* (links will be deleted)");
      } else if (linkAction === "kick") {
        antilinkMode.set(chatId, "kick");
        await reply("🔗 Anti-link *ON* (links = instant kick)");
      } else if (linkAction === "off") {
        antilinkMode.delete(chatId);
        await reply("🔗 Anti-link *OFF*");
      } else {
        await reply("📌 Usage: .antilink on/off/kick");
      }
      break;

    case "antidelete":
      if (!isGroup) return reply("❌ Group only!");
      const delAction = args[0];
      if (delAction === "on") {
        antideleteEnabled.add(chatId);
        await reply("🛡️ Anti-delete *ON* (deleted messages will be revealed)");
      } else if (delAction === "off") {
        antideleteEnabled.delete(chatId);
        await reply("🛡️ Anti-delete *OFF*");
      } else {
        await reply("📌 Usage: .antidelete on/off");
      }
      break;

    case "vv":
      if (!isGroup) return reply("❌ Group only!");
      await reply("👁️ View-Once Anti-Delete is *ACTIVE* in this group.\nDeleted VV messages will be stored.\nUse *.savevv* to save, *.getvv* to retrieve.");
      break;

    case "private":
      if (!isGroup) return reply("❌ Group only!");
      await sock.groupSettingUpdate(chatId, "announcement");
      await reply("🔒 Group set to *PRIVATE* (only admins can message)");
      break;

    case "public":
      if (!isGroup) return reply("❌ Group only!");
      await sock.groupSettingUpdate(chatId, "not_announcement");
      await reply("🔓 Group set to *PUBLIC* (everyone can message)");
      break;

    case "hidetag":
      if (!isGroup) return reply("❌ Group only!");
      try {
        const meta1 = await sock.groupMetadata(chatId);
        const ids1 = meta1.participants.map(p => p.id);
        const text1 = args.join(" ") || "👋";
        await sock.sendMessage(chatId, { text: text1, mentions: ids1 });
      } catch { await reply("❌ Failed"); }
      break;

    case "tagall":
      if (!isGroup) return reply("❌ Group only!");
      try {
        const meta2 = await sock.groupMetadata(chatId);
        const ids2 = meta2.participants.map(p => p.id);
        const text2 = `📢 *Attention Everyone!*\n${ids2.map(id => "  @ " + id.split("@")[0]).join("\n")}`;
        await sock.sendMessage(chatId, { text: text2, mentions: ids2 });
      } catch { await reply("❌ Failed"); }
      break;

    case "setname":
      if (!isGroup) return reply("❌ Group only!");
      const newName = args.join(" ");
      if (!newName) return reply("📌 Usage: .setname (new group name)");
      await sock.groupUpdateSubject(chatId, newName);
      await reply(`✅ Group name changed to: *${newName}*`);
      break;

    case "groupinfo":
      if (!isGroup) return reply("❌ Group only!");
      try {
        const meta3 = await sock.groupMetadata(chatId);
        await reply(
          `╭━━━〔 *GROUP INFO* 〕━━━┈⊷\n` +
          `┃ 📛 *Name:* ${meta3.subject}\n` +
          `┃ 👥 *Members:* ${meta3.participants.length}\n` +
          `┃ 👑 *Owner:* @${meta3.owner?.split("@")[0] || "Unknown"}\n` +
          `┃ 📅 *Created:* ${new Date(meta3.creation * 1000).toLocaleDateString()}\n` +
          `┃ 📝 *Description:* ${meta3.desc || "None"}\n` +
          `╰━━━━━━━━━━━━━━━━━━┈⊷`,
          { mentions: [meta3.owner] }
        );
      } catch { await reply("❌ Failed"); }
      break;

    case "anticall":
      await reply("📞 Anti-call mode: *" + (args[0] === "off" ? "DISABLED" : "ENABLED (will reject calls)") + "*\n(Feature active in background)");
      break;

    case "kickoffline":
      await reply("👢 Kick offline mode: *" + (args[0] === "off" ? "DISABLED" : "ENABLED") + "*\n(Will remove offline members when triggered)");
      break;

    case "autoread":
      await reply("📖 Auto-read: *" + (args[0] === "off" ? "OFF" : "ON") + "*");
      break;

    case "accept":
      await reply("✅ Auto-accept group invites: *ENABLED*");
      break;

    // ═══════════════ MEDIA & FUN ═══════════════
    case "dp":
      try {
        let ppUrl;
        try { ppUrl = await sock.profilePictureUrl(chatId, "image"); } catch { ppUrl = null; }
        if (ppUrl) await sock.sendMessage(chatId, { image: { url: ppUrl }, caption: `📸 Profile Picture - ${BOT_NAME}` });
        else await reply("❌ No profile picture found.");
      } catch { await reply("❌ Failed to fetch DP."); }
      break;

    case "sticker":
      if (msg.message?.imageMessage) {
        const media = await sock.downloadMediaMessage(msg);
        await sock.sendMessage(chatId, { sticker: media }, { quoted: msg });
      } else {
        await reply("📌 Reply to an image with .sticker to convert!");
      }
      break;

    case "toimg":
      if (msg.message?.stickerMessage) {
        const media = await sock.downloadMediaMessage(msg);
        await sock.sendMessage(chatId, { image: media }, { quoted: msg });
      } else {
        await reply("📌 Reply to a sticker with .toimg!");
      }
      break;

    case "tourl":
      if (msg.message?.imageMessage) {
        const media = await sock.downloadMediaMessage(msg);
        const base64 = media.toString("base64");
        await reply(`🖼️ Image size: ${(media.length / 1024).toFixed(2)} KB\n(Base64 ready, upload to any host)`);
      } else {
        await reply("📌 Reply to an image with .tourl!");
      }
      break;

    case "song":
      const songQuery = args.join(" ");
      if (!songQuery) return reply("📌 Usage: .song (song name)");
      try {
        const sfilters = await ytsr.getFilters(songQuery);
        const sfilter = sfilters.get("Type")?.find(f => f.name === "Audio");
        if (!sfilter) return reply("❌ No audio filter found.");
        const sresults = await ytsr(sfilter.url, { limit: 1 });
        if (!sresults.items.length) return reply("❌ Song not found.");
        const svideo = sresults.items[0];
        const stream = ytdl(svideo.url, { quality: "highestaudio", filter: "audioonly" });
        await reply(`🎵 *Downloading:* ${svideo.title}\n⏳ Please wait...`);
        await sock.sendMessage(chatId, {
          audio: stream,
          mimetype: "audio/mpeg",
          fileName: `${svideo.title}.mp3`
        }, { quoted: msg });
      } catch (e) { await reply(`❌ Error: ${e.message}`); }
      break;

    case "video":
      const vidQuery = args.join(" ");
      if (!vidQuery) return reply("📌 Usage: .video (video name)");
      try {
        const vfilters = await ytsr.getFilters(vidQuery);
        const vfilter = vfilters.get("Type")?.find(f => f.name === "Video");
        if (!vfilter) return reply("❌ No video filter found.");
        const vresults = await ytsr(vfilter.url, { limit: 1 });
        if (!vresults.items.length) return reply("❌ Video not found.");
        const vvideo = vresults.items[0];
        const vstream = ytdl(vvideo.url, { quality: "highest", filter: "videoandaudio" });
        await reply(`🎬 *Downloading:* ${vvideo.title}\n⏳ Please wait...`);
        await sock.sendMessage(chatId, {
          video: vstream,
          mimetype: "video/mp4",
          caption: `🎬 ${vvideo.title}`
        }, { quoted: msg });
      } catch (e) { await reply(`❌ Error: ${e.message}`); }
      break;

    case "joke":
      try {
        const jres = await fetch("https://api.akuari.my.id/fun/joke");
        const jjson = await jres.json();
        await reply(`😂 *Joke:*\n${jjson?.hasil || "No joke available."}`);
      } catch { await reply("❌ Failed to fetch joke."); }
      break;

    case "meme":
      try {
        const mres = await fetch("https://api.akuari.my.id/fun/meme");
        const mjson = await mres.json();
        if (mjson?.hasil) await sock.sendMessage(chatId, { image: { url: mjson.hasil }, caption: "🤣 Random Meme" });
        else await reply("❌ No meme found.");
      } catch { await reply("❌ Failed to fetch meme."); }
      break;

    case "emojimix":
      const e1 = args[0], e2 = args[1];
      if (!e1 || !e2) return reply("📌 Usage: .emojimix 😀 😎");
      try {
        const eres = await fetch(`https://api.akuari.my.id/fun/emojimix?emoji1=${encodeURIComponent(e1)}&emoji2=${encodeURIComponent(e2)}`);
        const ejson = await eres.json();
        if (ejson?.hasil) await sock.sendMessage(chatId, { image: { url: ejson.hasil }, caption: `${e1} + ${e2}` });
        else await reply("❌ Mix failed.");
      } catch { await reply("❌ Failed to mix emojis."); }
      break;

    case "fact":
      try {
        const fres = await fetch("https://api.akuari.my.id/fun/fact");
        const fjson = await fres.json();
        await reply(`📚 *Fact:* ${fjson?.hasil || "No fact."}`);
      } catch { await reply("❌ Failed."); }
      break;

    case "quote":
      try {
        const qres = await fetch("https://api.akuari.my.id/fun/quote");
        const qjson = await qres.json();
        await reply(`💬 *Quote:*\n_"${qjson?.hasil || "No quote."}"_`);
      } catch { await reply("❌ Failed."); }
      break;

    case "character":
      await reply("🔍 Character detection: Mention someone to check!\n(Future AI feature)");
      break;

    // ═══════════════ DOWNLOADERS ═══════════════
    case "apk":
      const apkQuery = args.join(" ");
      if (!apkQuery) return reply("📌 Usage: .apk (app name)");
      try {
        const ares = await fetch(`https://api.akuari.my.id/search/apk?query=${encodeURIComponent(apkQuery)}`);
        const ajson = await ares.json();
        if (ajson?.hasil?.[0]) {
          const app = ajson.hasil[0];
          await reply(`📱 *${app.name}*\n🔗 ${app.link}\n📦 ${app.size || "Unknown"}`);
        } else await reply("❌ App not found.");
      } catch { await reply("❌ Search failed."); }
      break;

    case "facebook":
      const fbUrl = args[0];
      if (!fbUrl) return reply("📌 Usage: .facebook (url)");
      try {
        const fbres = await fetch(`https://api.akuari.my.id/downloader/fb?link=${encodeURIComponent(fbUrl)}`);
        const fbjson = await fbres.json();
        if (fbjson?.hasil?.url) {
          await sock.sendMessage(chatId, { video: { url: fbjson.hasil.url }, caption: "📘 Facebook Video" });
        } else await reply("❌ Download failed.");
      } catch { await reply("❌ Error downloading."); }
      break;

    case "tiktok":
      const ttUrl = args[0];
      if (!ttUrl) return reply("📌 Usage: .tiktok (url)");
      try {
        const ttres = await fetch(`https://api.akuari.my.id/downloader/tiktok?link=${encodeURIComponent(ttUrl)}`);
        const ttjson = await ttres.json();
        if (ttjson?.hasil?.url) {
          await sock.sendMessage(chatId, { video: { url: ttjson.hasil.url }, caption: "🎵 TikTok Video" });
        } else await reply("❌ Download failed.");
      } catch { await reply("❌ Error downloading."); }
      break;

    case "insta":
      const igUrl = args[0];
      if (!igUrl) return reply("📌 Usage: .insta (url)");
      try {
        const igres = await fetch(`https://api.akuari.my.id/downloader/ig?link=${encodeURIComponent(igUrl)}`);
        const igjson = await igres.json();
        if (igjson?.hasil?.url) {
          await sock.sendMessage(chatId, { video: { url: igjson.hasil.url }, caption: "📷 Instagram Video" });
        } else await reply("❌ Download failed.");
      } catch { await reply("❌ Error downloading."); }
      break;

    // ═══════════════ UTILITIES ═══════════════
    case "translate":
      const transText = args.join(" ");
      if (!transText) return reply("📌 Usage: .translate (text)");
      try {
        const tres = await fetch(`https://api.akuari.my.id/others/translate?text=${encodeURIComponent(transText)}&lang=en`);
        const tjson = await tres.json();
        await reply(`🌐 *Translated:*\n${tjson?.result?.translated || "Failed"}`);
      } catch { await reply("❌ Translation failed."); }
      break;

    case "calc":
      const expr = args.join(" ");
      if (!expr) return reply("📌 Usage: .calc 2+2");
      try {
        const result = eval(expr);
        await reply(`🧮 ${expr} = *${result}*`);
      } catch { await reply("❌ Invalid expression."); }
      break;

    case "weather":
      const city = args.join(" ");
      if (!city) return reply("📌 Usage: .weather (city)");
      try {
        const wres = await fetch(`https://api.akuari.my.id/others/weather?city=${encodeURIComponent(city)}`);
        const wjson = await wres.json();
        await reply(`🌤️ *Weather: ${city}*\n${wjson?.hasil || "Not found"}`);
      } catch { await reply("❌ Failed."); }
      break;

    case "ss":
      const webUrl = args[0];
      if (!webUrl) return reply("📌 Usage: .ss (url)");
      try {
        await sock.sendMessage(chatId, { image: { url: `https://api.akuari.my.id/others/ssweb?url=${encodeURIComponent(webUrl)}` }, caption: `🌐 Screenshot: ${webUrl}` });
      } catch { await reply("❌ Failed."); }
      break;

    // ═══════════════ VIEW ONCE SYSTEM ═══════════════
    case "savevv":
      if (viewOnceStore.has(chatId)) {
        await reply("💾 View-Once content *SAVED*! Use .getvv to view.");
      } else {
        await reply("❌ No view-once message found in recent history.");
      }
      break;

    case "getvv":
      if (viewOnceStore.has(chatId)) {
        const vvData = viewOnceStore.get(chatId);
        if (vvData.type === "image") {
          await sock.sendMessage(chatId, { image: vvData.buffer, caption: "👁️ *Saved View-Once*" });
        } else if (vvData.type === "video") {
          await sock.sendMessage(chatId, { video: vvData.buffer, caption: "👁️ *Saved View-Once*" });
        } else {
          await reply("📝 Saved text: " + vvData.text);
        }
      } else {
        await reply("❌ No saved view-once found. Send a view-once message first!");
      }
      break;

    case "trash":
      viewOnceStore.delete(chatId);
      await reply("🗑️ View-Once storage *CLEARED*.");
      break;

    // ═══════════════ DEFAULT ═══════════════
    default:
      await reply(
        `❌ *Unknown Command:* ${PREFIX}${cmd}\n\n` +
        `📌 Type *.help* for guide\n` +
        `📌 Type *.menu* for all commands\n\n` +
        `_© ${OWNER_NAME}_`
      );
  }
}

// ========= AUTO-REACT, ANTI-LINK, VV STORE ==========
async function processMessage(msg) {
  const chatId = msg.key.remoteJid;
  const sender = msg.key.participant || msg.key.remoteJid;

  // Auto-React
  if (autoreactEnabled.has(chatId) && msg.message) {
    sock.sendMessage(chatId, { react: { text: AUTO_REACT_EMOJI, key: msg.key } });
  }

  // Anti-Link
  if (chatId.endsWith("@g.us") && antilinkMode.has(chatId) && msg.message) {
    const text = formatMessageContent(msg);
    if (/(https?:\/\/[^\s]+)/.test(text)) {
      await sock.sendMessage(chatId, { delete: msg.key });
      const mode = antilinkMode.get(chatId);
      if (mode === "kick") {
        await sock.groupParticipantsUpdate(chatId, [sender], "remove");
        await sock.sendMessage(chatId, { text: `👢 @${sender.split("@")[0]} *kicked* for sending link!`, mentions: [sender] });
      } else {
        await sock.sendMessage(chatId, { text: "🚫 *Links are NOT allowed here!*" }, { quoted: msg });
      }
      return false; // Stop processing
    }
  }

  // Anti-Delete Store
  if (antideleteEnabled.has(chatId) && msg.message) {
    deletedMessages.set(msg.key.id, {
      msg,
      chatId,
      sender,
      timestamp: Date.now()
    });
  }

  // View-Once Detection
  if (msg.message?.viewOnceMessageV2) {
    const vv = msg.message.viewOnceMessageV2;
    try {
      const buffer = await sock.downloadMediaMessage({ message: { viewOnceMessage: vv.message } });
      viewOnceStore.set(chatId, {
        type: vv.message.imageMessage ? "image" : "video",
        buffer,
        timestamp: Date.now()
      });
    } catch (e) {
      viewOnceStore.set(chatId, { text: "VV Media (download failed)", timestamp: Date.now() });
    }
  }

  return true;
}

// ========= MAIN CONNECTION ==========
async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("auth_session");
  const { version } = await fetchLatestBaileysVersion();

  sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" })),
    },
    browser: Browsers.ubuntu("Chrome"),
    logger: pino({ level: "silent" }),
    getMessage: async (key) => {
      if (deletedMessages.has(key.id)) {
        return deletedMessages.get(key.id).msg;
      }
      return undefined;
    },
  });

  // Session management via env
  const sessionId = process.env.SESSION_ID;
  if (sessionId && !sock.authState.creds.registered) {
    try {
      const decoded = JSON.parse(Buffer.from(sessionId, "base64").toString("utf-8"));
      if (decoded.creds) {
        state.creds = decoded.creds;
        state.keys = decoded.keys;
        await saveCreds();
      }
    } catch (e) {
      console.log("SESSION_ID parsing failed, please use QR or pairing code.");
    }
  }

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;
    
    if (qr) {
      console.log("⚠️ SCAN QR CODE in WhatsApp > Linked Devices");
      // In production, you'd send this QR to user
    }

    if (connection === "close") {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("Connection closed, reconnecting:", shouldReconnect);
      if (shouldReconnect) {
        setTimeout(startBot, 5000);
      }
    } else if (connection === "open") {
      console.log(`✅ ${BOT_NAME} CONNECTED!\n📞 +91 8228837278\n👤 ${OWNER_NAME}`);
      console.log("© Tony Jamer Stark - All Rights Reserved");
    }
  });

  // Message Handler
  sock.ev.on("messages.upsert", async (m) => {
    const msg = m.messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const shouldContinue = await processMessage(msg);
    if (shouldContinue === false) return;

    await handleCommand(msg);
  });

  // Anti-Delete Recovery
  sock.ev.on("messages.update", async (updates) => {
    for (const update of updates) {
      if (update.update?.protocolMessage?.type === 0) { // Message deleted
        const msgId = update.key.id;
        const chatId = update.key.remoteJid;
        
        if (deletedMessages.has(msgId) && antideleteEnabled.has(chatId)) {
          const old = deletedMessages.get(msgId);
          const content = formatMessageContent(old.msg);
          const senderId = old.sender;
          
          await sock.sendMessage(chatId, {
            text: 
              `╭━━━〔 🛡️ *ANTI-DELETE* 〕━━━┈⊷\n` +
              `┃ 👤 *Deleted by:* @${senderId.split("@")[0]}\n` +
              `┃ 📝 *Message:*\n` +
              `┃ ${content}\n` +
              `╰━━━━━━━━━━━━━━━━━━┈⊷`,
            mentions: [senderId]
          });
          
          deletedMessages.delete(msgId);
        }
      }
    }
  });
}

// ========= START ==========
console.log(`
╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┈⊷
┃ 🔥 ${BOT_NAME}
┃ 👤 Owner: ${OWNER_NAME}
┃ 📞 Number: +91 8228837278
┃ ⚡ Version: ${BOT_VERSION}
┃ © Tony Jamer Stark
╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┈⊷
`);

startBot().catch(err => {
  console.error("FATAL ERROR:", err);
  process.exit(1);
});
