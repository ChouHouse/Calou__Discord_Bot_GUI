# Calou Discord Bot GUI

在 **Cloudflare Workers** 上執行的 Discord 機器人網頁版客戶端。用 Bot Token 登入後，就能像一般 Discord 一樣用機器人的身分聊天。

## 功能

| 功能 | 說明 |
| --- | --- |
| 登入 | 輸入 Bot Token，透過 REST API 驗證後連上 Discord Gateway（WebSocket） |
| 伺服器 | 列出機器人所在的伺服器、頻道（依權限過濾）、伺服器資訊（成員數、在線數、頻道數、身分組數），可讓機器人離開伺服器 |
| 伺服器管理 | 踢出成員、封鎖／解除封鎖成員（含刪除歷史訊息時間與稽核日誌原因）、管理黑名單（搜尋、依 ID 封鎖、解除封鎖）、管理禁言名單（禁言、調整時長、解除禁言、搜尋），以及建立伺服器邀請連結（可設定頻道、期限、使用次數、暫時成員） |
| 伺服器人數 | 側欄顯示「成員總數 / 在線人數」，成員列表分「在線 / 離線」並即時更新 |
| 訊息 | 即時收發訊息、上傳檔案、編輯／刪除自己的訊息、往上捲動載入歷史、Markdown／提及／表情符號／嵌入內容顯示、正在輸入提示 |
| 上下線 | 切換 線上／閒置／請勿打擾／隱形、設定自訂狀態，或直接中斷 Gateway 讓機器人完全下線、再重新上線 |
| 個人資料 | 修改使用者名稱、頭像、橫幅與**自我介紹（About Me）** |
| 私訊（DM） | 輸入使用者 ID 或在成員列表點選使用者開啟私訊；別人私訊機器人時自動出現在列表並顯示未讀數與通知 |
| 手機版 | 響應式版面，手機上可用 ☰ 打開伺服器／頻道列表 |

## 架構

```
瀏覽器 (public/)  ──  /api/*    ──►  Worker  ──►  https://discord.com/api/v10/*
                 ──  /gateway  ──►  Worker  ──►  wss://gateway.discord.gg
```

- `src/worker.js`：Cloudflare Worker。
  - `/api/*` 轉送 Discord REST API（瀏覽器因 CORS 無法直接呼叫）。只接受 `Authorization: Bot <token>`，並把 rate-limit 標頭回傳給前端。
  - `/gateway` 轉送 Discord Gateway WebSocket，包含 resume（只允許 `*.discord.gg`）。
  - 其餘路徑由 Workers Static Assets 提供 `public/` 的靜態檔案。
- `public/`：純前端（HTML／CSS／JS，無需建置）。

**Token 不會存在伺服器端。** Worker 只是轉送，Token 存在使用者自己的瀏覽器（預設 `sessionStorage`，勾選「記住我」才存 `localStorage`）。

## Discord 設定

到 [Discord Developer Portal](https://discord.com/developers/applications) → 你的應用程式 → **Bot** → **Privileged Gateway Intents**，開啟：

- **Server Members Intent**：成員列表、成員人數
- **Presence Intent**：成員上線狀態、在線人數
- **Message Content Intent**：讀取伺服器訊息內容

沒開也能登入，程式會自動改用受限模式（成員列表不完整、訊息內容可能是空的）。

邀請機器人進伺服器：登入後點左側的「＋」即可取得邀請連結。

## 本機開發

```bash
npm install
npm run dev        # http://localhost:8787
```

## 部署到 Cloudflare

```bash
npx wrangler login
npm run deploy
```

部署完成後會得到 `https://calou-discord-bot-gui.<你的帳號>.workers.dev`，打開就能用。要改名稱請修改 `wrangler.toml` 的 `name`。

## 安全提醒

- Bot Token 等同機器人的密碼，請勿分享。若外流，請到 Developer Portal → Bot → **Reset Token**。
- 這個網頁任何人都能打開，但沒有 Token 就什麼都做不了；若要限制誰能使用，可以在 Cloudflare 加上 [Access](https://developers.cloudflare.com/cloudflare-one/policies/access/)。
