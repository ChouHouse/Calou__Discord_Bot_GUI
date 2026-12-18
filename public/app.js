"use strict";

/* =========================================================================
 * Calou Bot Client — Discord web client for bot accounts.
 * REST goes through the Worker at /api/*, Gateway through the Worker at /gateway.
 * ========================================================================= */

const CDN = "https://cdn.discordapp.com";

const INTENTS = {
  GUILDS: 1 << 0,
  GUILD_MEMBERS: 1 << 1, // privileged
  GUILD_PRESENCES: 1 << 8, // privileged
  GUILD_MESSAGES: 1 << 9,
  GUILD_MESSAGE_TYPING: 1 << 11,
  DIRECT_MESSAGES: 1 << 12,
  DIRECT_MESSAGE_TYPING: 1 << 14,
  MESSAGE_CONTENT: 1 << 15, // privileged
};
const PRIVILEGED = INTENTS.GUILD_MEMBERS | INTENTS.GUILD_PRESENCES | INTENTS.MESSAGE_CONTENT;
const ALL_INTENTS = Object.values(INTENTS).reduce((a, b) => a | b, 0);

const PERM = {
  CREATE_INSTANT_INVITE: 1n << 0n,
  KICK_MEMBERS: 1n << 1n,
  BAN_MEMBERS: 1n << 2n,
  ADMINISTRATOR: 1n << 3n,
  MANAGE_CHANNELS: 1n << 4n,
  MANAGE_GUILD: 1n << 5n,
  ADD_REACTIONS: 1n << 6n,
  VIEW_AUDIT_LOG: 1n << 7n,
  VIEW_CHANNEL: 1n << 10n,
  SEND_MESSAGES: 1n << 11n,
  MANAGE_MESSAGES: 1n << 13n,
  EMBED_LINKS: 1n << 14n,
  ATTACH_FILES: 1n << 15n,
  READ_MESSAGE_HISTORY: 1n << 16n,
  MENTION_EVERYONE: 1n << 17n,
  CONNECT: 1n << 20n,
  SPEAK: 1n << 21n,
  MUTE_MEMBERS: 1n << 22n,
  DEAFEN_MEMBERS: 1n << 23n,
  MOVE_MEMBERS: 1n << 24n,
  CHANGE_NICKNAME: 1n << 26n,
  MANAGE_NICKNAMES: 1n << 27n,
  MANAGE_ROLES: 1n << 28n,
  MANAGE_WEBHOOKS: 1n << 29n,
  MANAGE_THREADS: 1n << 34n,
  MODERATE_MEMBERS: 1n << 40n,
};

const ROLE_PERM_GROUPS = [
  {
    title: "一般伺服器權限",
    items: [
      [PERM.VIEW_CHANNEL, "檢視頻道"],
      [PERM.MANAGE_CHANNELS, "管理頻道"],
      [PERM.MANAGE_ROLES, "管理身分組"],
      [PERM.MANAGE_GUILD, "管理伺服器"],
      [PERM.VIEW_AUDIT_LOG, "檢視稽核日誌"],
      [PERM.MANAGE_WEBHOOKS, "管理 Webhook"],
      [PERM.ADMINISTRATOR, "管理者（擁有全部權限）"],
    ],
  },
  {
    title: "成員權限",
    items: [
      [PERM.CREATE_INSTANT_INVITE, "建立邀請"],
      [PERM.CHANGE_NICKNAME, "更改暱稱"],
      [PERM.MANAGE_NICKNAMES, "管理暱稱"],
      [PERM.KICK_MEMBERS, "踢出成員"],
      [PERM.BAN_MEMBERS, "封鎖成員"],
      [PERM.MODERATE_MEMBERS, "禁言成員"],
    ],
  },
  {
    title: "文字頻道權限",
    items: [
      [PERM.SEND_MESSAGES, "傳送訊息"],
      [PERM.EMBED_LINKS, "嵌入連結"],
      [PERM.ATTACH_FILES, "附加檔案"],
      [PERM.ADD_REACTIONS, "新增反應"],
      [PERM.MENTION_EVERYONE, "提及 @everyone / @here"],
      [PERM.MANAGE_MESSAGES, "管理訊息"],
      [PERM.READ_MESSAGE_HISTORY, "讀取訊息歷史"],
      [PERM.MANAGE_THREADS, "管理討論串"],
    ],
  },
  {
    title: "語音頻道權限",
    items: [
      [PERM.CONNECT, "連接語音"],
      [PERM.SPEAK, "語音說話"],
      [PERM.MUTE_MEMBERS, "將成員靜音"],
      [PERM.DEAFEN_MEMBERS, "讓成員拒聽"],
      [PERM.MOVE_MEMBERS, "移動成員"],
    ],
  },
];

const ROLE_PRESET_COLORS = [
  "#1abc9c", "#2ecc71", "#3498db", "#9b59b6", "#e91e63",
  "#f1c40f", "#e67e22", "#e74c3c", "#95a5a6", "#607d8b",
  "#11806a", "#1f8b4c", "#206694", "#71368a", "#ad1457",
  "#c27c0e", "#a84300", "#992d22", "#979c9f", "#546e7a",
];
const ALL_PERMS = (1n << 64n) - 1n;

const CHANNEL = { TEXT: 0, DM: 1, VOICE: 2, GROUP_DM: 3, CATEGORY: 4, ANNOUNCEMENT: 5, STAGE: 13, FORUM: 15 };
const TEXT_TYPES = [CHANNEL.TEXT, CHANNEL.ANNOUNCEMENT];

const STATUS_LABEL = { online: "線上", idle: "閒置", dnd: "請勿打擾", invisible: "隱形", offline: "離線" };

/* ---------------- icons (Lucide, ISC license) ---------------- */

const ICONS = {
  settings:
    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  hash: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  voice: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  stage: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>',
  announcement: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  forum: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  trash:
    '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
  unplug:
    '<path d="m19 5 3-3"/><path d="m2 22 3-3"/><path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"/><path d="M7.5 13.5 10 11"/><path d="M10.5 16.5 13 14"/><path d="m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z"/>',
  reply: '<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',
  forward: '<polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/>',
  pin: '<line x1="12" x2="12" y1="17" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  poll: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  userMinus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="22" x2="16" y1="11" y2="11"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  micOff: '<line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><line x1="12" x2="12" y1="19" y2="22"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  arrowUp: '<path d="m18 15-6-6-6 6"/>',
  arrowDown: '<path d="m6 9 6 6 6-6"/>',
};

function icon(name, size = 20) {
  const t = document.createElement("template");
  t.innerHTML = `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  return t.content.firstChild;
}

/* ---------------- state ---------------- */

const state = {
  token: null,
  me: null,
  application: null,
  intents: ALL_INTENTS,
  gateway: null,
  guilds: new Map(), // id -> guild (with Maps for channels/roles/members/presences)
  dms: new Map(), // channel id -> { id, recipient }
  users: new Map(), // id -> user
  messages: new Map(), // channel id -> { list: [], hasMore, loading }
  unread: new Map(), // channel id -> count
  typing: new Map(), // channel id -> Map(userId -> timeout)
  current: { guildId: null, channelId: null }, // guildId null = Home (DMs)
  presence: loadJSON("calou.presence", { status: "online", custom: "" }),
  pendingFiles: [],
  membersRequested: new Set(),
  lastTypingSent: 0,
};

/* ---------------- small helpers ---------------- */

const $ = (sel) => document.querySelector(sel);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

// Like replaceChildren, but flattens nested arrays and drops null/false (same rules as h()).
function fill(el, ...children) {
  el.replaceChildren(...children.flat(Infinity).filter((c) => c != null && c !== false));
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function loadJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
}

function toast(text, type = "info", ms = 5000) {
  const el = h("div", { class: `toast ${type}` }, text);
  $("#toasts").append(el);
  setTimeout(() => el.remove(), ms);
}

function snowflakeDate(id) {
  return new Date(Number((BigInt(id) >> 22n) + 1420070400000n));
}

function fmtTime(iso) {
  const d = new Date(iso);
  const now = new Date();
  const time = d.toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === now.toDateString()) return `今天 ${time}`;
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `昨天 ${time}`;
  return `${d.toLocaleDateString("zh-TW")} ${time}`;
}

function avatarUrl(user, size = 64) {
  if (!user) return `${CDN}/embed/avatars/0.png`;
  if (user.avatar) {
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `${CDN}/avatars/${user.id}/${user.avatar}.${ext}?size=${size}`;
  }
  const idx = user.discriminator && user.discriminator !== "0" ? Number(user.discriminator) % 5 : Number((BigInt(user.id) >> 22n) % 6n);
  return `${CDN}/embed/avatars/${idx}.png`;
}

function memberAvatarUrl(guildId, member, user, size = 64) {
  if (member?.avatar) return `${CDN}/guilds/${guildId}/users/${user.id}/avatars/${member.avatar}.png?size=${size}`;
  return avatarUrl(user, size);
}

function bannerUrl(user, size = 600) {
  if (!user?.banner) return null;
  const ext = user.banner.startsWith("a_") ? "gif" : "png";
  return `${CDN}/banners/${user.id}/${user.banner}.${ext}?size=${size}`;
}

function guildIconUrl(g, size = 96) {
  return g.icon ? `${CDN}/icons/${g.id}/${g.icon}.png?size=${size}` : null;
}

function acronym(name) {
  return name
    .split(/\s+/)
    .map((w) => [...w][0] || "")
    .join("")
    .slice(0, 4);
}

function cacheUser(u) {
  if (!u?.id) return u;
  const prev = state.users.get(u.id);
  const merged = prev ? { ...prev, ...u } : u;
  state.users.set(u.id, merged);
  return merged;
}

function displayName(user, guildId) {
  if (!user) return "未知使用者";
  const m = guildId ? state.guilds.get(guildId)?.members.get(user.id) : null;
  return m?.nick || user.global_name || user.username;
}

function statusOf(userId, guildId) {
  if (userId === state.me?.id) return state.gateway?.connected ? state.presence.status : "offline";
  if (guildId) return state.guilds.get(guildId)?.presences.get(userId)?.status || "offline";
  for (const g of state.guilds.values()) {
    const p = g.presences.get(userId);
    if (p && p.status !== "offline") return p.status;
  }
  return "offline";
}

function customStatusOf(userId, guildId) {
  if (userId === state.me?.id) return state.gateway?.connected ? state.presence.custom : "";
  const p = guildId ? state.guilds.get(guildId)?.presences.get(userId) : null;
  const act = p?.activities?.find((a) => a.type === 4) || p?.activities?.[0];
  if (!act) return "";
  if (act.type === 4) return act.state || "";
  const verb = { 0: "正在玩", 1: "直播", 2: "正在聽", 3: "正在看", 5: "競賽中" }[act.type] || "";
  return `${verb} ${act.name}`.trim();
}

function roleColor(guildId, member) {
  const g = state.guilds.get(guildId);
  if (!g || !member) return null;
  const roles = (member.roles || []).map((id) => g.roles.get(id)).filter((r) => r && r.color);
  roles.sort((a, b) => b.position - a.position);
  return roles[0] ? "#" + roles[0].color.toString(16).padStart(6, "0") : null;
}

function avatarEl(src, status, cls = "") {
  return h("span", { class: `av ${cls}` }, h("img", { class: "avatar", src, alt: "", loading: "lazy" }), status ? h("span", { class: `dot ${status}` }) : null);
}

/* ---------------- REST ---------------- */

const ERROR_TEXT = {
  10003: "找不到頻道",
  10006: "無效的邀請連結",
  10007: "找不到此伺服器成員",
  10013: "找不到使用者",
  10026: "找不到此封鎖紀錄",
  50001: "沒有存取權限（Missing Access）",
  50007: "無法傳送訊息給此使用者（可能關閉了私訊或沒有共同伺服器）",
  50013: "機器人缺少權限（Missing Permissions）",
  50035: "表單內容無效",
  40001: "未授權",
};

async function api(method, path, body, retried = false, reason = "") {
  const opts = { method, headers: { Authorization: `Bot ${state.token}` } };
  if (reason && reason.trim()) opts.headers["X-Audit-Log-Reason"] = encodeURIComponent(reason.trim());
  if (body instanceof FormData) opts.body = body;
  else if (body !== undefined) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`/api${path}`, opts);
  if (res.status === 429 && !retried) {
    const j = await res.json().catch(() => ({}));
    await sleep(((j.retry_after ?? Number(res.headers.get("retry-after"))) || 1) * 1000);
    return api(method, path, body, true, reason);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    let msg = ERROR_TEXT[data?.code] || data?.message || `HTTP ${res.status}`;
    if (data?.errors) msg += "：" + flattenErrors(data.errors).join("；");
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function flattenErrors(obj, path = "") {
  if (obj?._errors) return obj._errors.map((e) => `${path} ${e.message}`.trim());
  return Object.entries(obj || {}).flatMap(([k, v]) => flattenErrors(v, path ? `${path}.${k}` : k));
}

/* ---------------- Gateway ---------------- */

class Gateway {
  constructor(token, intents, handlers) {
    this.token = token;
    this.intents = intents;
    this.handlers = handlers;
    this.ws = null;
    this.seq = null;
    this.sessionId = null;
    this.resumeUrl = null;
    this.hbTimer = null;
    this.acked = true;
    this.manual = false;
    this.backoff = 1000;
    this.connected = false;
  }

  connect() {
    this.manual = false;
    clearTimeout(this.retryTimer);
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const resume = this.sessionId && this.resumeUrl ? `?resume=${encodeURIComponent(this.resumeUrl)}` : "";
    this.handlers.state("connecting");
    const ws = new WebSocket(`${proto}//${location.host}/gateway${resume}`);
    this.ws = ws;
    ws.onmessage = (e) => this.onPayload(JSON.parse(e.data));
    ws.onclose = (e) => {
      if (this.ws === ws) this.onClose(e);
    };
  }

  send(op, d) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ op, d }));
  }

  identify() {
    this.send(2, {
      token: this.token,
      intents: this.intents,
      properties: { os: navigator.platform || "web", browser: "Calou Bot Client", device: "Calou Bot Client" },
      presence: presencePayload(),
      large_threshold: 250,
    });
  }

  onPayload(p) {
    if (p.s != null) this.seq = p.s;
    switch (p.op) {
      case 10: // HELLO
        this.startHeartbeat(p.d.heartbeat_interval);
        if (this.sessionId) this.send(6, { token: this.token, session_id: this.sessionId, seq: this.seq });
        else this.identify();
        break;
      case 11: // HEARTBEAT ACK
        this.acked = true;
        break;
      case 1: // heartbeat request
        this.send(1, this.seq);
        break;
      case 7: // RECONNECT
        this.reconnect(true);
        break;
      case 9: // INVALID SESSION
        if (!p.d) this.clearSession();
        setTimeout(() => this.reconnect(!!p.d), 1000 + Math.random() * 4000);
        break;
      case 0:
        if (p.t === "READY") {
          this.sessionId = p.d.session_id;
          this.resumeUrl = p.d.resume_gateway_url;
        }
        if (p.t === "READY" || p.t === "RESUMED") {
          this.connected = true;
          this.backoff = 1000;
          this.handlers.state("connected");
        }
        this.handlers.dispatch(p.t, p.d);
        break;
    }
  }

  startHeartbeat(interval) {
    this.stopHeartbeat();
    this.acked = true;
    const beat = () => {
      if (!this.acked) return this.reconnect(true); // zombie connection
      this.acked = false;
      this.send(1, this.seq);
    };
    this.hbTimer = setTimeout(() => {
      beat();
      this.hbTimer = setInterval(beat, interval);
    }, interval * Math.random());
  }

  stopHeartbeat() {
    clearTimeout(this.hbTimer);
    clearInterval(this.hbTimer);
  }

  clearSession() {
    this.sessionId = null;
    this.seq = null;
    this.resumeUrl = null;
  }

  onClose(e) {
    this.stopHeartbeat();
    this.connected = false;
    if (this.manual) return this.handlers.state("offline");

    const fatal = { 4004: "Token 無效，請重新登入", 4010: "Shard 設定無效", 4011: "需要分片（伺服器太多）", 4012: "API 版本無效", 4013: "Intent 無效" };
    if (fatal[e.code]) {
      this.handlers.state("offline");
      return this.handlers.fatal(e.code, fatal[e.code]);
    }
    if (e.code === 4014) {
      // Privileged intents not enabled in the Developer Portal — retry without them.
      this.intents &= ~PRIVILEGED;
      this.clearSession();
      this.handlers.intentsReduced();
    }
    if ([4007, 4009].includes(e.code)) this.clearSession();

    this.handlers.state("reconnecting");
    this.retryTimer = setTimeout(() => this.connect(), this.backoff);
    this.backoff = Math.min(this.backoff * 2, 30000);
  }

  reconnect(resume) {
    if (!resume) this.clearSession();
    this.stopHeartbeat();
    const old = this.ws;
    this.ws = null;
    try {
      old?.close(4000, "reconnect"); // non-1000 code keeps the session resumable
    } catch {
      /* ignore */
    }
    this.connect();
  }

  disconnect() {
    this.manual = true;
    this.stopHeartbeat();
    clearTimeout(this.retryTimer);
    this.clearSession();
    try {
      this.ws?.close(1000, "bye"); // 1000 ends the session; the bot goes offline
    } catch {
      /* ignore */
    }
  }

  updatePresence() {
    this.send(3, presencePayload());
  }

  requestMembers(guildId) {
    this.send(8, { guild_id: guildId, query: "", limit: 0, presences: !!(this.intents & INTENTS.GUILD_PRESENCES) });
  }
}

function presencePayload() {
  const { status, custom } = state.presence;
  return {
    since: null,
    afk: false,
    status,
    activities: custom ? [{ name: "Custom Status", type: 4, state: custom }] : [],
  };
}

/* ---------------- Gateway event handling ---------------- */

function normalizeGuild(g) {
  const guild = {
    ...g,
    channels: new Map(),
    roles: new Map(),
    members: new Map(),
    presences: new Map(),
  };
  for (const c of g.channels || []) guild.channels.set(c.id, { ...c, guild_id: g.id });
  for (const r of g.roles || []) guild.roles.set(r.id, r);
  for (const m of g.members || []) {
    cacheUser(m.user);
    guild.members.set(m.user.id, m);
  }
  for (const p of g.presences || []) guild.presences.set(p.user.id, p);
  delete guild.threads;
  return guild;
}

function onDispatch(t, d) {
  switch (t) {
    case "READY":
      state.me = cacheUser(d.user);
      state.application = d.application;
      renderUserPanel();
      break;

    case "GUILD_CREATE": {
      if (d.unavailable) break;
      const prev = state.guilds.get(d.id);
      const g = normalizeGuild(d);
      if (prev) g.approximate_presence_count = prev.approximate_presence_count;
      state.guilds.set(d.id, g);
      state.membersRequested.delete(d.id); // fresh session: member cache was rebuilt
      renderGuilds();
      if (!state.current.channelId) renderEmpty();
      if (state.current.guildId === d.id) {
        renderSidebar();
        renderMembers();
        requestMembersOnce(d.id);
      }
      break;
    }
    case "GUILD_UPDATE": {
      const g = state.guilds.get(d.id);
      if (g) Object.assign(g, { name: d.name, icon: d.icon, owner_id: d.owner_id, description: d.description });
      renderGuilds();
      if (state.current.guildId === d.id) renderSidebar();
      break;
    }
    case "GUILD_DELETE":
      if (d.unavailable) break;
      state.guilds.delete(d.id);
      if (state.current.guildId === d.id) selectGuild(null);
      renderGuilds();
      toast("機器人已離開或被移出一個伺服器", "warn");
      break;

    case "GUILD_ROLE_CREATE":
    case "GUILD_ROLE_UPDATE":
      state.guilds.get(d.guild_id)?.roles.set(d.role.id, d.role);
      if (state.current.guildId === d.guild_id) renderSidebar();
      refreshGuildView(d.guild_id);
      break;
    case "GUILD_ROLE_DELETE":
      state.guilds.get(d.guild_id)?.roles.delete(d.role_id);
      if (state.current.guildId === d.guild_id) renderSidebar();
      refreshGuildView(d.guild_id);
      break;

    case "CHANNEL_CREATE":
    case "CHANNEL_UPDATE":
      if (d.guild_id) {
        state.guilds.get(d.guild_id)?.channels.set(d.id, d);
        if (state.current.guildId === d.guild_id) renderSidebar();
        if (state.current.channelId === d.id) {
          renderChatHeader();
          renderMembers();
        }
      } else if (d.type === CHANNEL.DM) {
        addDm(d);
      }
      break;
    case "CHANNEL_DELETE":
      if (d.guild_id) {
        state.guilds.get(d.guild_id)?.channels.delete(d.id);
        if (state.current.channelId === d.id) selectChannel(null);
        if (state.current.guildId === d.guild_id) renderSidebar();
      }
      break;

    case "GUILD_MEMBER_ADD": {
      const g = state.guilds.get(d.guild_id);
      if (!g) break;
      cacheUser(d.user);
      g.members.set(d.user.id, d);
      g.member_count = (g.member_count || 0) + 1;
      refreshGuildView(d.guild_id);
      break;
    }
    case "GUILD_MEMBER_UPDATE": {
      const g = state.guilds.get(d.guild_id);
      if (!g) break;
      cacheUser(d.user);
      g.members.set(d.user.id, { ...g.members.get(d.user.id), ...d });
      if (d.user.id === state.me.id && state.current.guildId === d.guild_id) renderSidebar(); // own roles changed: visible channels may differ
      refreshGuildView(d.guild_id);
      break;
    }
    case "GUILD_MEMBER_REMOVE": {
      const g = state.guilds.get(d.guild_id);
      if (!g) break;
      g.members.delete(d.user.id);
      g.presences.delete(d.user.id);
      g.member_count = Math.max(0, (g.member_count || 1) - 1);
      refreshGuildView(d.guild_id);
      break;
    }
    case "GUILD_MEMBERS_CHUNK": {
      const g = state.guilds.get(d.guild_id);
      if (!g) break;
      for (const m of d.members) {
        cacheUser(m.user);
        g.members.set(m.user.id, m);
      }
      for (const p of d.presences || []) g.presences.set(p.user.id, p);
      if (d.chunk_index === d.chunk_count - 1) g.membersComplete = true;
      refreshGuildView(d.guild_id);
      break;
    }
    case "PRESENCE_UPDATE": {
      const g = state.guilds.get(d.guild_id);
      if (!g) break;
      if (d.user.username) cacheUser(d.user);
      g.presences.set(d.user.id, d);
      refreshGuildView(d.guild_id, true);
      if (!state.current.guildId) renderSidebar();
      break;
    }

    case "MESSAGE_CREATE":
      onMessageCreate(d);
      break;
    case "MESSAGE_UPDATE": {
      const bucket = state.messages.get(d.channel_id);
      const i = bucket?.list.findIndex((m) => m.id === d.id) ?? -1;
      if (i >= 0) {
        bucket.list[i] = { ...bucket.list[i], ...d };
        if (state.current.channelId === d.channel_id) renderMessages();
      }
      break;
    }
    case "MESSAGE_DELETE": {
      const bucket = state.messages.get(d.channel_id);
      if (!bucket) break;
      bucket.list = bucket.list.filter((m) => m.id !== d.id);
      if (state.current.channelId === d.channel_id) renderMessages();
      break;
    }
    case "MESSAGE_DELETE_BULK": {
      const bucket = state.messages.get(d.channel_id);
      if (!bucket) break;
      const ids = new Set(d.ids);
      bucket.list = bucket.list.filter((m) => !ids.has(m.id));
      if (state.current.channelId === d.channel_id) renderMessages();
      break;
    }

    case "TYPING_START":
      onTyping(d);
      break;
  }
}

function refreshGuildView(guildId, presenceOnly = false) {
  if (state.current.guildId !== guildId) return;
  renderMembersSoon();
  if (!presenceOnly) renderSidebarHeader();
  else renderSidebarHeaderSoon();
}

let membersRenderPending = false;
function renderMembersSoon() {
  if (membersRenderPending) return;
  membersRenderPending = true;
  requestAnimationFrame(() => {
    membersRenderPending = false;
    renderMembers();
  });
}
let headerRenderPending = false;
function renderSidebarHeaderSoon() {
  if (headerRenderPending) return;
  headerRenderPending = true;
  setTimeout(() => {
    headerRenderPending = false;
    renderSidebarHeader();
  }, 500);
}

function onMessageCreate(m) {
  cacheUser(m.author);
  if (m.member && m.guild_id) {
    const g = state.guilds.get(m.guild_id);
    if (g && !g.members.has(m.author.id)) g.members.set(m.author.id, { ...m.member, user: m.author });
  }

  if (!m.guild_id) {
    if (!state.dms.has(m.channel_id)) {
      const recipient = m.author.id !== state.me.id ? m.author : null;
      if (recipient) addDm({ id: m.channel_id, recipients: [recipient] });
      else
        api("GET", `/channels/${m.channel_id}`)
          .then(addDm)
          .catch(() => {});
    } else {
      // move to top of DM list
      const dm = state.dms.get(m.channel_id);
      dm.last = m.id;
      persistDms();
      if (!state.current.guildId) renderSidebar();
    }
  }

  clearTyping(m.channel_id, m.author.id);

  const bucket = state.messages.get(m.channel_id);
  if (bucket && !bucket.list.some((x) => x.id === m.id)) {
    // Replace our optimistic copy if this is the echo of what we just sent.
    const pendingIdx = m.nonce ? bucket.list.findIndex((x) => x.pending && x.nonce === m.nonce) : -1;
    if (pendingIdx >= 0) bucket.list[pendingIdx] = m;
    else bucket.list.push(m);
  }

  if (state.current.channelId === m.channel_id && document.visibilityState === "visible") {
    renderMessages();
  } else if (m.author.id !== state.me.id) {
    state.unread.set(m.channel_id, (state.unread.get(m.channel_id) || 0) + 1);
    renderGuilds();
    if (state.current.guildId === (m.guild_id || null)) renderSidebar();
    if (!m.guild_id) notify(m);
  }
}

function notify(m) {
  toast(`${displayName(m.author)}：${(m.content || "[附件]").slice(0, 80)}`);
  if ("Notification" in window && Notification.permission === "granted" && document.visibilityState !== "visible") {
    new Notification(displayName(m.author), { body: m.content || "[附件]", icon: avatarUrl(m.author) });
  }
}

function onTyping(d) {
  if (d.user_id === state.me?.id) return;
  if (d.member?.user) cacheUser(d.member.user);
  let map = state.typing.get(d.channel_id);
  if (!map) state.typing.set(d.channel_id, (map = new Map()));
  clearTimeout(map.get(d.user_id));
  map.set(
    d.user_id,
    setTimeout(() => clearTyping(d.channel_id, d.user_id), 10000),
  );
  if (state.current.channelId === d.channel_id) renderTyping();
}

function clearTyping(channelId, userId) {
  const map = state.typing.get(channelId);
  if (!map?.has(userId)) return;
  clearTimeout(map.get(userId));
  map.delete(userId);
  if (state.current.channelId === channelId) renderTyping();
}

/* ---------------- DMs ---------------- */

function dmStoreKey() {
  return `calou.dms.${state.me.id}`;
}

function loadDms() {
  for (const dm of loadJSON(dmStoreKey(), [])) {
    cacheUser(dm.recipient);
    state.dms.set(dm.id, dm);
  }
}

function persistDms() {
  saveJSON(dmStoreKey(), [...state.dms.values()]);
}

function addDm(channel) {
  const recipient = channel.recipients?.[0];
  if (!recipient) return null;
  cacheUser(recipient);
  const dm = { id: channel.id, recipient, last: channel.last_message_id || channel.id };
  state.dms.set(channel.id, { ...state.dms.get(channel.id), ...dm });
  persistDms();
  if (!state.current.guildId) renderSidebar();
  return dm;
}

async function openDm(userId) {
  try {
    const ch = await api("POST", "/users/@me/channels", { recipient_id: userId });
    addDm(ch);
    closePopover();
    selectGuild(null);
    selectChannel(ch.id);
  } catch (e) {
    toast(`無法開啟私訊：${e.message}`, "error");
  }
}

/* ---------------- permissions ---------------- */

function guildPermissions(guild, userId = state.me?.id) {
  if (!guild || !userId) return ALL_PERMS;
  if (guild.owner_id === userId) return ALL_PERMS;
  const member = guild.members.get(userId);
  if (!member) return userId === state.me.id ? ALL_PERMS : 0n;
  let base = BigInt(guild.roles.get(guild.id)?.permissions || 0);
  for (const r of member.roles || []) base |= BigInt(guild.roles.get(r)?.permissions || 0);
  if (base & PERM.ADMINISTRATOR) return ALL_PERMS;
  return base;
}

function highestRolePosition(guild, userId) {
  const member = guild?.members.get(userId);
  if (!member) return -1;
  let max = -1;
  for (const id of member.roles || []) {
    const pos = guild.roles.get(id)?.position ?? -1;
    if (pos > max) max = pos;
  }
  return max;
}

function canModerateMember(guild, targetId, permBit) {
  if (!guild || !targetId || targetId === state.me?.id || targetId === guild.owner_id) return false;
  if (!(guildPermissions(guild) & permBit)) return false;
  if (guild.owner_id === state.me?.id) return true;
  if (guild.members.has(state.me?.id) && guild.members.has(targetId)) {
    return highestRolePosition(guild, state.me.id) > highestRolePosition(guild, targetId);
  }
  return true; // let Discord enforce hierarchy if member cache is incomplete
}

function canManageRole(guild, role) {
  if (!guild || !role) return false;
  if (!(guildPermissions(guild) & PERM.MANAGE_ROLES)) return false;
  if (role.id === guild.id) return true; // @everyone permissions can be edited with MANAGE_ROLES
  if (role.managed) return false;
  if (guild.owner_id === state.me?.id) return true;
  if (guild.members.has(state.me?.id)) {
    return highestRolePosition(guild, state.me.id) > role.position;
  }
  return true;
}

function canAssignRole(guild, role) {
  return role && role.id !== guild.id && !role.managed && canManageRole(guild, role);
}

function isTimedOut(member) {
  if (!member?.communication_disabled_until) return false;
  return new Date(member.communication_disabled_until).getTime() > Date.now();
}

function fmtRemaining(iso) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return "已到期";
  const mins = Math.ceil(diff / 60000);
  if (mins < 60) return `剩餘 ${mins} 分鐘`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `剩餘 ${hrs} 小時 ${mins % 60} 分`;
  const days = Math.floor(hrs / 24);
  return `剩餘 ${days} 天 ${hrs % 24} 小時`;
}

// Effective permissions of a member (default: the bot itself) in a guild channel.
function channelPermissions(guild, channel, userId = state.me?.id) {
  if (!guild || !userId) return ALL_PERMS;
  if (guild.owner_id === userId) return ALL_PERMS;
  const member = guild.members.get(userId);
  if (!member) return userId === state.me.id ? ALL_PERMS : 0n; // own member unknown — let Discord decide
  let base = BigInt(guild.roles.get(guild.id)?.permissions || 0);
  for (const r of member.roles) base |= BigInt(guild.roles.get(r)?.permissions || 0);
  if (base & PERM.ADMINISTRATOR) return ALL_PERMS;

  let p = base;
  const ow = channel.permission_overwrites || [];
  const everyone = ow.find((o) => o.id === guild.id);
  if (everyone) p = (p & ~BigInt(everyone.deny)) | BigInt(everyone.allow);
  let allow = 0n;
  let deny = 0n;
  for (const o of ow) {
    if (o.type === 0 && member.roles.includes(o.id)) {
      allow |= BigInt(o.allow);
      deny |= BigInt(o.deny);
    }
  }
  p = (p & ~deny) | allow;
  const own = ow.find((o) => o.type === 1 && o.id === userId);
  if (own) p = (p & ~BigInt(own.deny)) | BigInt(own.allow);
  return p;
}

/* ---------------- rendering: guild rail ---------------- */

function renderGuilds() {
  const rail = $("#guilds");
  const dmUnread = [...state.dms.keys()].reduce((n, id) => n + (state.unread.get(id) || 0), 0);
  fill(
    rail,
    h(
      "button",
      { class: `guild-icon ${state.current.guildId === null ? "active" : ""}`, title: "私人訊息", onclick: () => selectGuild(null) },
      icon("message", 24),
      dmUnread ? h("span", { class: "badge" }, dmUnread) : null,
    ),
    h("div", { class: "guild-sep" }),
    [...state.guilds.values()]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((g) => {
        const unread = [...g.channels.keys()].some((id) => state.unread.get(id));
        const gIcon = guildIconUrl(g);
        return h(
          "button",
          {
            class: `guild-icon ${state.current.guildId === g.id ? "active" : ""} ${unread ? "unread" : ""}`,
            title: g.name,
            onclick: () => selectGuild(g.id),
          },
          gIcon ? h("img", { src: gIcon, alt: g.name }) : acronym(g.name),
        );
      }),
    h("div", { class: "guild-sep" }),
    h("button", { class: "guild-icon invite", title: "邀請機器人加入伺服器", onclick: openInvite }, icon("plus", 24)),
  );
}

/* ---------------- rendering: sidebar ---------------- */

function renderSidebar() {
  renderSidebarHeader();
  const body = $("#sidebar-body");
  const { guildId } = state.current;
  if (!guildId) return renderDmList(body);

  const g = state.guilds.get(guildId);
  if (!g) return fill(body);

  const channels = [...g.channels.values()].filter((c) => c.type !== CHANNEL.CATEGORY && channelPermissions(g, c) & PERM.VIEW_CHANNEL);
  const categories = [...g.channels.values()].filter((c) => c.type === CHANNEL.CATEGORY).sort((a, b) => a.position - b.position);
  const sortCh = (a, b) =>
    (a.type === CHANNEL.VOICE || a.type === CHANNEL.STAGE) - (b.type === CHANNEL.VOICE || b.type === CHANNEL.STAGE) || a.position - b.position;

  const sections = [{ cat: null, list: channels.filter((c) => !c.parent_id).sort(sortCh) }];
  for (const cat of categories) sections.push({ cat, list: channels.filter((c) => c.parent_id === cat.id).sort(sortCh) });

  fill(
    body,
    ...sections.filter((s) => s.list.length).map((s) => [s.cat ? h("div", { class: "category" }, s.cat.name) : null, s.list.map((c) => channelRow(g, c))]),
  );
}

function channelRow(g, c) {
  const isText = TEXT_TYPES.includes(c.type);
  const iconName = { [CHANNEL.VOICE]: "voice", [CHANNEL.STAGE]: "stage", [CHANNEL.ANNOUNCEMENT]: "announcement", [CHANNEL.FORUM]: "forum" }[c.type] || "hash";
  const unread = state.unread.get(c.id);
  const canInvite = !!(channelPermissions(g, c) & PERM.CREATE_INSTANT_INVITE);
  return h(
    "div",
    {
      class: `channel ${state.current.channelId === c.id ? "active" : ""} ${unread ? "unread" : ""} ${isText ? "" : "disabled"}`,
      title: isText ? c.topic || c.name : "此頻道類型不支援文字聊天",
      onclick: isText ? () => selectChannel(c.id) : null,
    },
    icon(iconName, 18),
    h("span", { class: "name" }, c.name),
    unread ? h("span", { class: "pill" }, unread) : null,
    canInvite
      ? h(
          "button",
          {
            class: "icon-btn ch-action",
            title: "建立邀請連結",
            onclick: (e) => {
              e.stopPropagation();
              openCreateInviteModal(g.id, c.id);
            },
          },
          icon("link", 14),
        )
      : null,
  );
}

function renderDmList(body) {
  const dms = [...state.dms.values()].sort((a, b) => (BigInt(b.last || b.id) > BigInt(a.last || a.id) ? 1 : -1));
  const input = h("input", { type: "text", placeholder: "使用者 ID", inputmode: "numeric" });
  const start = () => {
    const id = input.value.trim();
    if (!/^\d{15,22}$/.test(id)) return toast("請輸入正確的使用者 ID（數字）", "warn");
    openDm(id);
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && start());

  fill(
    body,
    h(
      "div",
      { class: "home-tools" },
      h("div", { class: "dm-new" }, input, h("button", { class: "btn primary", onclick: start }, "開始私訊")),
      h("div", { class: "muted small" }, "提示：在成員列表或訊息上點選使用者，也可以直接私訊。"),
    ),
    h("div", { class: "category" }, `私人訊息 — ${dms.length}`),
    dms.length
      ? dms.map((dm) => {
          const u = state.users.get(dm.recipient.id) || dm.recipient;
          const unread = state.unread.get(dm.id);
          return h(
            "div",
            {
              class: `channel ${state.current.channelId === dm.id ? "active" : ""} ${unread ? "unread" : ""}`,
              onclick: () => selectChannel(dm.id),
            },
            avatarEl(avatarUrl(u), statusOf(u.id), "sm"),
            h("span", { class: "name" }, displayName(u)),
            unread ? h("span", { class: "pill" }, unread) : null,
            h(
              "button",
              {
                class: "icon-btn",
                title: "從列表移除",
                onclick: (e) => {
                  e.stopPropagation();
                  state.dms.delete(dm.id);
                  persistDms();
                  if (state.current.channelId === dm.id) selectChannel(null);
                  renderSidebar();
                },
              },
              icon("x", 16),
            ),
          );
        })
      : h("div", { class: "muted small", style: "padding: 8px" }, "尚無私訊。別人私訊機器人時會自動出現在這裡。"),
  );
}

function renderSidebarHeader() {
  const el = $("#sidebar-header");
  const g = state.guilds.get(state.current.guildId);
  if (!g) {
    el.className = "sidebar-header";
    return fill(el, "私人訊息");
  }
  const online = onlineCount(g);
  el.className = "sidebar-header clickable";
  el.onclick = () => openGuildInfo(g.id);
  fill(
    el,
    h("div", { class: "guild-name" }, h("span", {}, g.name), icon("chevron", 18)),
    h(
      "div",
      { class: "counts" },
      h("span", {}, icon("users", 14), (g.member_count ?? "?").toLocaleString(), " 位成員"),
      online != null ? h("span", {}, h("i", { class: "status-dot online" }), online.toLocaleString(), " 在線") : null,
    ),
  );
}

function onlineCount(g) {
  // Exact when we hold every member's presence; otherwise Discord's approximate count.
  if (g.membersComplete && state.intents & INTENTS.GUILD_PRESENCES) {
    let n = 0;
    for (const p of g.presences.values()) if (p.status && p.status !== "offline") n++;
    return n;
  }
  return g.approximate_presence_count ?? null;
}

async function fetchGuildCounts(guildId) {
  try {
    const info = await api("GET", `/guilds/${guildId}?with_counts=true`);
    const g = state.guilds.get(guildId);
    if (!g) return;
    g.approximate_presence_count = info.approximate_presence_count;
    g.approximate_member_count = info.approximate_member_count;
    if (state.current.guildId === guildId) renderSidebarHeader();
  } catch {
    /* non-fatal */
  }
}

/* ---------------- rendering: user panel / presence ---------------- */

function renderUserPanel() {
  const me = state.me;
  if (!me) return;
  const connected = state.gateway?.connected;
  const status = connected ? state.presence.status : "offline";
  fill(
    $("#userpanel"),
    h(
      "div",
      { class: "me", title: "切換狀態", onclick: (e) => openStatusMenu(e.currentTarget) },
      avatarEl(avatarUrl(me), status, "sm"),
      h(
        "div",
        { class: "names" },
        h("div", { class: "u" }, me.global_name || me.username),
        h("div", { class: "s" }, connected ? state.presence.custom || STATUS_LABEL[status] : "已下線"),
      ),
    ),
    h("button", { class: "icon-btn", title: "個人資料設定", onclick: openProfileEditor }, icon("settings")),
    h("button", { class: "icon-btn", title: "登出", onclick: logout }, icon("logout")),
  );
}

function openStatusMenu(anchor) {
  const connected = state.gateway?.connected;
  const set = (status) => {
    state.presence.status = status;
    saveJSON("calou.presence", state.presence);
    if (state.gateway.connected) state.gateway.updatePresence();
    else state.gateway.connect();
    closePopover();
    renderUserPanel();
    renderMembers();
  };
  const customInput = h("input", { type: "text", placeholder: "自訂狀態（例如：值班中）", value: state.presence.custom, maxlength: 128 });
  const applyCustom = () => {
    state.presence.custom = customInput.value.trim();
    saveJSON("calou.presence", state.presence);
    state.gateway.updatePresence();
    closePopover();
    renderUserPanel();
    renderMembers();
    toast("已更新自訂狀態");
  };
  customInput.addEventListener("keydown", (e) => e.key === "Enter" && applyCustom());

  const menu = h(
    "div",
    { class: "popover" },
    ["online", "idle", "dnd", "invisible"].map((s) =>
      h(
        "div",
        { class: "menu-item", onclick: () => set(s) },
        h("span", { class: `dot ${s}` }),
        STATUS_LABEL[s],
        state.presence.status === s && connected ? icon("check", 16) : null,
      ),
    ),
    h("div", { class: "menu-sep" }),
    h(
      "div",
      { style: "padding: 4px" },
      customInput,
      h("button", { class: "btn primary", style: "width:100%; margin-top:6px", onclick: applyCustom }, "設定自訂狀態"),
    ),
    h("div", { class: "menu-sep" }),
    connected
      ? h(
          "div",
          {
            class: "menu-item",
            onclick: () => {
              state.gateway.disconnect();
              closePopover();
            },
          },
          icon("unplug", 16),
          "中斷連線（完全下線）",
        )
      : h(
          "div",
          {
            class: "menu-item",
            onclick: () => {
              state.gateway.connect();
              closePopover();
            },
          },
          icon("power", 16),
          "重新上線",
        ),
  );
  showPopover(menu, anchor, "above");
}

function setConnState(s) {
  const el = $("#conn-state");
  const label = { connecting: "連線中…", connected: "Gateway 已連線", reconnecting: "重新連線中…", offline: "已下線" }[s];
  fill(el, h("i", { class: `status-dot ${s === "connected" ? "online" : "offline"}` }), label);
  el.className = `conn-state ${s === "connected" ? "ok" : s === "offline" ? "bad" : ""}`;
  renderUserPanel();
  renderMembers();
}

/* ---------------- rendering: members ---------------- */

function renderMembers() {
  const panel = $("#members");
  const g = state.guilds.get(state.current.guildId);
  if (!g) return fill(panel);

  // Like Discord: only members who can view the current channel, online ones grouped by their highest hoisted role.
  const channel = g.channels.get(state.current.channelId);
  const items = [...g.members.values()]
    .filter((m) => !channel || channelPermissions(g, channel, m.user.id) & PERM.VIEW_CHANNEL)
    .map((m) => ({ m, u: state.users.get(m.user.id) || m.user, status: statusOf(m.user.id, g.id) }));
  const byName = (a, b) => displayName(a.u, g.id).localeCompare(displayName(b.u, g.id));

  const groups = new Map(); // role id (or "online"/"offline") -> { name, position, list }
  for (const x of items) {
    let key = "offline";
    let name = "離線";
    let position = -Infinity;
    if (x.status !== "offline") {
      const hoisted = (x.m.roles || [])
        .map((id) => g.roles.get(id))
        .filter((r) => r?.hoist)
        .sort((a, b) => b.position - a.position)[0];
      key = hoisted ? hoisted.id : "online";
      name = hoisted ? hoisted.name : "在線";
      position = hoisted ? hoisted.position : -1;
    }
    if (!groups.has(key)) groups.set(key, { name, position, list: [] });
    groups.get(key).list.push(x);
  }
  const sections = [...groups.values()].sort((a, b) => b.position - a.position);
  sections.forEach((sec) => sec.list.sort(byName));

  const LIMIT = 500;
  let budget = LIMIT;
  const row = ({ m, u, status }) =>
    h(
      "div",
      { class: `member ${status === "offline" ? "offline" : ""}`, onclick: (e) => openProfile(u.id, g.id, e.currentTarget) },
      avatarEl(memberAvatarUrl(g.id, m, u), status, "sm"),
      h(
        "div",
        { class: "info" },
        h(
          "div",
          { class: "mname", style: roleColor(g.id, m) ? `color:${roleColor(g.id, m)}` : "" },
          displayName(u, g.id),
          u.bot
            ? h("span", { class: "tag", style: "margin-left:4px;font-size:10px;background:var(--accent);color:#fff;padding:0 4px;border-radius:3px" }, "BOT")
            : null,
        ),
        customStatusOf(u.id, g.id) ? h("div", { class: "mstatus" }, customStatusOf(u.id, g.id)) : null,
      ),
    );

  const hint = !(state.intents & INTENTS.GUILD_MEMBERS)
    ? h("div", { class: "muted small", style: "padding: 8px" }, "未開啟 Server Members Intent，只能顯示部分成員。")
    : !g.membersComplete
      ? h("div", { class: "muted small", style: "padding: 8px" }, "載入成員中…")
      : null;

  fill(
    panel,
    hint,
    sections.map((sec) => {
      const shown = sec.list.slice(0, budget);
      budget -= shown.length;
      return shown.length ? [h("div", { class: "group" }, `${sec.name} — ${sec.list.length}`), shown.map(row)] : null;
    }),
    items.length > LIMIT ? h("div", { class: "muted small", style: "padding: 8px" }, `僅顯示前 ${LIMIT} 位`) : null,
  );
}

/* ---------------- selection ---------------- */

function selectGuild(guildId) {
  state.current.guildId = guildId;
  state.current.channelId = null;
  const app = $("#app");
  app.classList.toggle("no-members", !guildId);

  if (guildId) {
    const g = state.guilds.get(guildId);
    fetchGuildCounts(guildId);
    requestMembersOnce(guildId);
    // open the first readable text channel
    const first =
      g &&
      [...g.channels.values()]
        .filter((c) => TEXT_TYPES.includes(c.type) && channelPermissions(g, c) & PERM.VIEW_CHANNEL)
        .sort((a, b) => a.position - b.position)[0];
    renderGuilds();
    renderSidebar();
    renderMembers();
    selectChannel(first?.id || null);
  } else {
    renderGuilds();
    renderSidebar();
    renderMembers();
    selectChannel(null);
  }
}

function requestMembersOnce(guildId) {
  if (!(state.intents & INTENTS.GUILD_MEMBERS) || !state.gateway?.connected || state.membersRequested.has(guildId)) return;
  state.membersRequested.add(guildId);
  state.gateway.requestMembers(guildId);
}

function currentChannel() {
  const { guildId, channelId } = state.current;
  if (!channelId) return null;
  if (guildId) return state.guilds.get(guildId)?.channels.get(channelId) || null;
  const dm = state.dms.get(channelId);
  return dm ? { id: dm.id, type: CHANNEL.DM, recipient: dm.recipient } : null;
}

async function selectChannel(channelId) {
  state.current.channelId = channelId;
  state.unread.delete(channelId);
  $("#app").classList.remove("show-nav");
  state.pendingFiles = [];
  renderFiles();
  renderGuilds();
  renderSidebar();
  renderChatHeader();
  renderTyping();
  renderMembers();

  const input = $("#message-input");
  const ch = currentChannel();
  if (!ch) {
    input.disabled = true;
    $("#send-btn").disabled = true;
    input.placeholder = "選擇一個頻道開始聊天";
    renderEmpty();
    return;
  }

  const g = state.guilds.get(state.current.guildId);
  const perms = g ? channelPermissions(g, ch) : ALL_PERMS;
  const canSend = !!(perms & PERM.SEND_MESSAGES);
  input.disabled = !canSend;
  $("#send-btn").disabled = !canSend;
  input.placeholder = canSend ? `傳訊息到 ${ch.type === CHANNEL.DM ? "@" + displayName(ch.recipient) : "#" + ch.name}` : "你沒有在此頻道發言的權限";
  if (canSend && matchMedia("(min-width: 721px)").matches) input.focus();

  if (!state.messages.has(channelId)) {
    state.messages.set(channelId, { list: [], hasMore: true, loading: false });
    fill($("#messages"), h("div", { class: "load-more" }, "載入訊息中…"));
    if (g && !(perms & PERM.READ_MESSAGE_HISTORY)) {
      state.messages.get(channelId).hasMore = false;
    } else {
      await loadMessages(channelId);
    }
  }
  if (state.current.channelId === channelId) renderMessages(true);
}

async function loadMessages(channelId, before) {
  const bucket = state.messages.get(channelId);
  if (!bucket || bucket.loading || !bucket.hasMore) return 0;
  bucket.loading = true;
  try {
    const q = before ? `&before=${before}` : "";
    const list = await api("GET", `/channels/${channelId}/messages?limit=50${q}`);
    list.forEach((m) => cacheUser(m.author));
    bucket.list = [...list.reverse(), ...bucket.list];
    bucket.hasMore = list.length === 50;
    return list.length;
  } catch (e) {
    bucket.hasMore = false;
    toast(`無法載入訊息：${e.message}`, "error");
    return 0;
  } finally {
    bucket.loading = false;
  }
}

/* ---------------- rendering: chat ---------------- */

function renderChatHeader() {
  const ch = currentChannel();
  const title = $("#chat-title");
  const topic = $("#chat-topic");
  if (!ch) {
    title.textContent = state.current.guildId ? "" : "私人訊息";
    topic.textContent = "";
    return;
  }
  if (ch.type === CHANNEL.DM) {
    title.textContent = "@" + displayName(ch.recipient);
    topic.textContent = ch.recipient.username;
  } else {
    title.textContent = "# " + ch.name;
    topic.textContent = ch.topic || "";
  }
}

function renderEmpty() {
  const isHome = !state.current.guildId;
  fill(
    $("#messages"),
    h(
      "div",
      { class: "empty-state" },
      h("h2", {}, isHome ? "私人訊息" : "沒有可用的文字頻道"),
      h("p", {}, isHome ? "從左側選擇對話，或輸入使用者 ID 開始新的私訊。" : "機器人在這個伺服器沒有可以查看的文字頻道。"),
      state.guilds.size === 0
        ? h(
            "p",
            {},
            "機器人目前不在任何伺服器中。",
            h("br"),
            h("button", { class: "btn primary", onclick: openInvite, style: "margin-top: 12px" }, "邀請機器人加入伺服器"),
          )
        : null,
    ),
  );
}

function renderMessages(forceBottom = false) {
  const box = $("#messages");
  const channelId = state.current.channelId;
  const bucket = state.messages.get(channelId);
  if (!bucket) return;
  const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  const guildId = state.current.guildId;

  const nodes = [];
  if (bucket.hasMore) nodes.push(h("div", { class: "load-more" }, bucket.loading ? "載入中…" : "往上捲動載入更早的訊息"));
  else nodes.push(h("div", { class: "empty-state", style: "margin-top: 24px" }, h("h2", {}, "對話的開頭"), h("p", {}, "這裡是此頻道最早的訊息。")));

  let prev = null;
  for (const m of bucket.list) {
    const grouped =
      prev &&
      prev.author.id === m.author.id &&
      !m.referenced_message &&
      new Date(m.timestamp) - new Date(prev.timestamp) < 7 * 60 * 1000 &&
      [0, 19].includes(m.type ?? 0) &&
      [0, 19].includes(prev.type ?? 0);
    nodes.push(messageEl(m, grouped, guildId));
    prev = m;
  }
  fill(box, ...nodes);
  if (forceBottom || nearBottom) box.scrollTop = box.scrollHeight;
}

function messageEl(m, grouped, guildId) {
  const author = state.users.get(m.author.id) || m.author;
  const member = guildId ? state.guilds.get(guildId)?.members.get(author.id) : null;
  const color = roleColor(guildId, member);
  const mine = author.id === state.me.id;
  const mentioned = m.mentions?.some((u) => u.id === state.me.id) || m.mention_everyone;

  const showProfile = (e) => openProfile(author.id, guildId, e.currentTarget);
  if (SYSTEM_MESSAGES[m.type]) return systemMessageEl(m, guildId, showProfile);

  let parts = messageParts(m, guildId);
  for (const snap of m.message_snapshots || []) {
    parts.push(h("div", { class: "forward" }, h("div", { class: "forward-label" }, icon("forward", 14), "已轉發"), messageParts(snap.message, guildId)));
  }
  if (!parts.length) {
    // Discord blanks guild message content only when the bot lacks Message Content Intent (own messages, DMs and mentions are exempt).
    const missingIntent = guildId && !(state.intents & INTENTS.MESSAGE_CONTENT) && !mine && !mentioned;
    const note = m.pending ? "傳送中…" : missingIntent ? "（無法讀取內容 — 需要 Message Content Intent）" : "（此訊息類型目前無法顯示）";
    parts = [h("div", { class: "content empty" }, note)];
  }
  if (m.edited_timestamp) {
    const edited = h("span", { class: "edited" }, " (已編輯)");
    const text = parts.find((el) => el.classList.contains("content"));
    text ? text.append(edited) : parts.push(edited);
  }

  return h(
    "div",
    { class: `msg ${grouped ? "" : "head"} ${m.pending ? "pending" : ""} ${mentioned ? "mentioned" : ""}`, "data-id": m.id },
    h(
      "div",
      { class: "gutter" },
      grouped
        ? h("div", { class: "time" }, new Date(m.timestamp).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }))
        : h("img", { class: "avatar", src: memberAvatarUrl(guildId, member, author), alt: "", onclick: showProfile, loading: "lazy" }),
    ),
    h(
      "div",
      { class: "body" },
      m.referenced_message
        ? h(
            "div",
            { class: "reply-ref" },
            icon("reply", 14),
            h("b", {}, displayName(m.referenced_message.author, guildId)),
            " ",
            (m.referenced_message.content || "[附件]").slice(0, 100),
          )
        : null,
      grouped
        ? null
        : h(
            "div",
            { class: "meta" },
            h("span", { class: "author", style: color ? `color:${color}` : "", onclick: showProfile }, displayName(author, guildId)),
            author.bot ? h("span", { class: "tag" }, "BOT") : null,
            h("span", { class: "ts", title: new Date(m.timestamp).toLocaleString("zh-TW") }, fmtTime(m.timestamp)),
          ),
      parts,
    ),
    mine && !m.pending
      ? h(
          "div",
          { class: "actions" },
          h("button", { class: "icon-btn", title: "編輯", onclick: () => editMessage(m) }, icon("pencil", 16)),
          h("button", { class: "icon-btn danger", title: "刪除", onclick: () => deleteMessage(m) }, icon("trash", 16)),
        )
      : null,
  );
}

// Content, attachments, embeds, stickers and poll of a message (or of a forwarded snapshot). Empty array if nothing displayable.
function messageParts(m, guildId) {
  const embeds = m.embeds || [];
  // Like Discord, hide a bare GIF/image link when its preview is shown.
  const content = (m.content || "").trim();
  const linkOnly = embeds.length === 1 && ["gifv", "image"].includes(embeds[0].type) && content === embeds[0].url;
  return [
    content && !linkOnly ? h("div", { class: "content", html: renderMarkdown(m.content, guildId) }) : null,
    attachmentsEl(m),
    embeds.map(embedEl),
    (m.sticker_items || []).map((s) =>
      h("img", {
        src: `${CDN}/stickers/${s.id}.${s.format_type === 4 ? "gif" : "png"}?size=160`,
        alt: s.name,
        title: s.name,
        style: "width:160px;height:160px",
      }),
    ),
    m.poll ? pollEl(m.poll) : null,
  ]
    .flat()
    .filter(Boolean);
}

function pollEl(poll) {
  const counts = new Map((poll.results?.answer_counts || []).map((c) => [c.id, c.count]));
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  const ended = poll.results?.is_finalized || (poll.expiry && new Date(poll.expiry) < new Date());
  return h(
    "div",
    { class: "poll" },
    h("div", { class: "poll-q" }, icon("poll", 16), poll.question?.text || "投票"),
    poll.answers.map((a) => {
      const n = counts.get(a.answer_id) || 0;
      const pct = total ? Math.round((n / total) * 100) : 0;
      return h(
        "div",
        { class: "poll-a" },
        h("span", { class: "poll-bar", style: `width:${pct}%` }),
        h("span", { class: "poll-text" }, a.poll_media?.emoji?.name ? a.poll_media.emoji.name + " " : "", a.poll_media?.text || ""),
        h("span", { class: "poll-n" }, `${n} 票 · ${pct}%`),
      );
    }),
    h("div", { class: "small muted" }, `共 ${total} 票`, ended ? " · 已結束" : poll.expiry ? ` · ${fmtTime(poll.expiry)} 結束` : ""),
  );
}

// System message types rendered as a single line, e.g. "Karomu 釘選了一則訊息".
const SYSTEM_MESSAGES = {
  1: ["arrowRight", "將某人加入了群組"],
  2: ["arrowRight", "將某人移出了群組"],
  3: ["message", "開始了通話"],
  4: ["pencil", (m) => `變更了頻道名稱：${m.content}`],
  6: ["pin", "在此頻道釘選了一則訊息"],
  7: ["arrowRight", "加入了伺服器"],
  8: ["users", "加成了伺服器"],
  9: ["users", "加成了伺服器，伺服器達到 1 級"],
  10: ["users", "加成了伺服器，伺服器達到 2 級"],
  11: ["users", "加成了伺服器，伺服器達到 3 級"],
  12: ["announcement", (m) => `追蹤了 ${m.content}`],
  18: ["forum", (m) => `建立了討論串：${m.content}`],
  46: ["poll", "的投票已結束"],
};

function systemMessageEl(m, guildId, showProfile) {
  const [iconName, text] = SYSTEM_MESSAGES[m.type];
  return h(
    "div",
    { class: "msg head system", "data-id": m.id },
    h("div", { class: "gutter" }, icon(iconName, 18)),
    h(
      "div",
      { class: "body" },
      h("span", { class: "author", onclick: showProfile }, displayName(state.users.get(m.author.id) || m.author, guildId)),
      " ",
      typeof text === "function" ? text(m) : text,
      " ",
      h("span", { class: "ts" }, fmtTime(m.timestamp)),
    ),
  );
}

function attachmentsEl(m) {
  if (!m.attachments?.length) return null;
  return h(
    "div",
    { class: "attachments" },
    m.attachments.map((a) => {
      const type = a.content_type || "";
      if (type.startsWith("image/"))
        return h(
          "a",
          { href: a.url, target: "_blank", rel: "noopener noreferrer" },
          h("img", { src: a.proxy_url || a.url, alt: a.filename, loading: "lazy", ...imageBox(a) }),
        );
      if (type.startsWith("video/")) return h("video", { src: a.url, controls: true, preload: "metadata" });
      return h(
        "a",
        { class: "file", href: a.url, target: "_blank", rel: "noopener noreferrer" },
        icon("paperclip", 16),
        a.filename,
        ` (${(a.size / 1024).toFixed(1)} KB)`,
      );
    }),
  );
}

// Reserve an image's display size before it loads (max 400x300, keeps aspect ratio) so the chat doesn't jump.
function imageBox(media) {
  if (!media?.width || !media?.height) return {};
  const scale = Math.min(1, 400 / media.width, 300 / media.height);
  return { class: "sized", style: `width:${Math.round(media.width * scale)}px;aspect-ratio:${media.width}/${media.height}` };
}

function embedEl(e) {
  const color = e.color ? `border-left-color:#${e.color.toString(16).padStart(6, "0")}` : "";
  const img = e.image?.proxy_url || e.image?.url || (e.type === "image" ? e.thumbnail?.proxy_url || e.thumbnail?.url : null);
  if (e.type === "image" && img)
    return h("div", { class: "attachments" }, h("img", { src: img, alt: "", loading: "lazy", ...imageBox(e.image || e.thumbnail) }));
  if (e.type === "gifv" && e.video)
    return h(
      "div",
      { class: "attachments" },
      h("video", { src: e.video.proxy_url || e.video.url, autoplay: true, loop: true, muted: true, playsinline: true, ...imageBox(e.video) }),
    );
  // Video links (YouTube etc.): show the thumbnail, linked to the video.
  const thumb = !img && e.type === "video" && e.thumbnail ? e.thumbnail : null;
  if (!e.title && !e.description && !img && !thumb && !e.fields?.length) return null;
  return h(
    "div",
    { class: "embed", style: color },
    e.author?.name ? h("div", { class: "small" }, e.author.name) : null,
    e.title ? h("div", { class: "e-title" }, e.url ? h("a", { href: e.url, target: "_blank", rel: "noopener noreferrer" }, e.title) : e.title) : null,
    e.description ? h("div", { class: "e-desc", html: renderMarkdown(e.description) }) : null,
    (e.fields || []).map((f) =>
      h("div", { style: "margin-top:6px" }, h("div", { class: "e-title small" }, f.name), h("div", { class: "e-desc", html: renderMarkdown(f.value) })),
    ),
    img ? h("img", { src: img, alt: "", loading: "lazy", ...imageBox(e.image || e.thumbnail) }) : null,
    thumb
      ? h(
          "a",
          { href: e.url || e.video?.url, target: "_blank", rel: "noopener noreferrer" },
          h("img", { src: thumb.proxy_url || thumb.url, alt: "", loading: "lazy", ...imageBox(thumb) }),
        )
      : null,
    e.footer?.text ? h("div", { class: "small muted", style: "margin-top:6px" }, e.footer.text) : null,
  );
}

function renderMarkdown(text, guildId) {
  const slots = [];
  const keep = (html) => `\u0000${slots.push(html) - 1}\u0000`;
  let s = escapeHtml(text);

  s = s.replace(/```(?:[\w+-]*\n)?([\s\S]*?)```/g, (_, c) => keep(`<pre><code>${c.replace(/^\n|\n$/g, "")}</code></pre>`));
  s = s.replace(/`([^`\n]+)`/g, (_, c) => keep(`<code>${c}</code>`));

  // links (escaped text: stop before an escaped '>' of <https://...>)
  s = s.replace(/https?:\/\/[^\s<\u0000]+/g, (url) => {
    let tail = "";
    const cut = url.search(/&gt;|&quot;|&#39;/);
    if (cut >= 0) {
      tail = url.slice(cut);
      url = url.slice(0, cut);
    }
    return keep(`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`) + tail;
  });

  s = s.replace(/&lt;(a?):(\w+):(\d+)&gt;/g, (_, a, name, id) =>
    keep(`<img class="emoji" src="${CDN}/emojis/${id}.${a ? "gif" : "png"}?size=48" alt=":${name}:" title=":${name}:">`),
  );
  s = s.replace(/&lt;@!?(\d+)&gt;/g, (_, id) =>
    keep(`<span class="mention">@${escapeHtml(displayName(state.users.get(id) || { username: id }, guildId))}</span>`),
  );
  s = s.replace(/&lt;@&amp;(\d+)&gt;/g, (_, id) => {
    const r = guildId && state.guilds.get(guildId)?.roles.get(id);
    return keep(`<span class="mention">@${escapeHtml(r?.name || "未知身分組")}</span>`);
  });
  s = s.replace(/&lt;#(\d+)&gt;/g, (_, id) => {
    let name = id;
    for (const g of state.guilds.values()) if (g.channels.has(id)) name = g.channels.get(id).name;
    return keep(`<span class="mention">#${escapeHtml(name)}</span>`);
  });
  s = s.replace(/&lt;t:(\d+)(?::\w)?&gt;/g, (_, t) => keep(`<span class="mention">${new Date(Number(t) * 1000).toLocaleString("zh-TW")}</span>`));
  s = s.replace(/@(everyone|here)/g, (_, w) => keep(`<span class="mention">@${w}</span>`));

  s = s
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/__([^_]+)__/g, "<u>$1</u>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/\|\|([^|]+)\|\|/g, '<span class="spoiler" onclick="this.classList.toggle(\'shown\')">$1</span>')
    .replace(/^&gt; (.*)$/gm, "<blockquote>$1</blockquote>");

  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[Number(i)]);
}

function renderTyping() {
  const el = $("#typing");
  const map = state.typing.get(state.current.channelId);
  const names = map ? [...map.keys()].map((id) => displayName(state.users.get(id), state.current.guildId)) : [];
  el.textContent = names.length === 0 ? "" : names.length > 3 ? "好幾個人正在輸入…" : `${names.join("、")} 正在輸入…`;
}

/* ---------------- sending / editing ---------------- */

async function sendMessage() {
  const input = $("#message-input");
  const content = input.value;
  const channelId = state.current.channelId;
  const files = state.pendingFiles;
  if (!channelId || (!content.trim() && !files.length)) return;
  if (content.length > 2000) return toast("訊息不能超過 2000 字", "warn");

  const nonce = String(Date.now()) + Math.floor(Math.random() * 1000);
  const bucket = state.messages.get(channelId);
  const optimistic = {
    id: "pending-" + nonce,
    nonce,
    pending: true,
    author: state.me,
    content,
    timestamp: new Date().toISOString(),
    attachments: [],
    embeds: [],
    channel_id: channelId,
  };
  bucket?.list.push(optimistic);
  input.value = "";
  autoGrow();
  state.pendingFiles = [];
  renderFiles();
  renderMessages(true);

  try {
    let body;
    const payload = { content, nonce, enforce_nonce: true };
    if (files.length) {
      body = new FormData();
      body.append("payload_json", JSON.stringify({ ...payload, attachments: files.map((f, i) => ({ id: i, filename: f.name })) }));
      files.forEach((f, i) => body.append(`files[${i}]`, f, f.name));
    } else body = payload;
    const msg = await api("POST", `/channels/${channelId}/messages`, body);
    if (bucket) {
      const i = bucket.list.indexOf(optimistic);
      const already = bucket.list.some((m) => m.id === msg.id);
      if (i >= 0) already ? bucket.list.splice(i, 1) : (bucket.list[i] = msg);
    }
  } catch (e) {
    if (bucket) bucket.list = bucket.list.filter((m) => m !== optimistic);
    input.value = content;
    toast(`傳送失敗：${e.message}`, "error");
  }
  if (state.current.channelId === channelId) renderMessages(true);
}

async function deleteMessage(m) {
  if (!confirm("確定要刪除這則訊息嗎？")) return;
  try {
    await api("DELETE", `/channels/${m.channel_id}/messages/${m.id}`);
  } catch (e) {
    toast(`刪除失敗：${e.message}`, "error");
  }
}

function editMessage(m) {
  const ta = h("textarea", { maxlength: 2000 }, m.content || "");
  const close = openModal(
    h("h2", {}, "編輯訊息"),
    ta,
    h(
      "div",
      { class: "actions" },
      h("button", { class: "btn", onclick: () => close() }, "取消"),
      h(
        "button",
        {
          class: "btn primary",
          onclick: async () => {
            try {
              await api("PATCH", `/channels/${m.channel_id}/messages/${m.id}`, { content: ta.value });
              close();
            } catch (e) {
              toast(`編輯失敗：${e.message}`, "error");
            }
          },
        },
        "儲存",
      ),
    ),
  );
  ta.focus();
}

function renderFiles() {
  fill(
    $("#file-list"),
    ...state.pendingFiles.map((f, i) =>
      h(
        "span",
        { class: "file-chip" },
        icon("paperclip", 12),
        f.name,
        h(
          "button",
          {
            type: "button",
            title: "移除",
            onclick: () => {
              state.pendingFiles.splice(i, 1);
              renderFiles();
            },
          },
          icon("x", 12),
        ),
      ),
    ),
  );
}

function autoGrow() {
  const ta = $("#message-input");
  ta.style.height = "auto";
  ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
}

/* ---------------- popovers / modals ---------------- */

function showPopover(el, anchor, where = "right") {
  closePopover();
  const root = $("#popover-root");
  root.append(el);
  const r = anchor.getBoundingClientRect();
  const pw = el.offsetWidth;
  const ph = el.offsetHeight;
  let left = where === "above" ? r.left : r.right + 8;
  let top = where === "above" ? r.top - ph - 8 : r.top;
  if (left + pw > innerWidth - 8) left = Math.max(8, r.left - pw - 8);
  if (left < 8) left = 8;
  top = Math.max(8, Math.min(top, innerHeight - ph - 8));
  el.style.left = left + "px";
  el.style.top = top + "px";
  setTimeout(() => document.addEventListener("mousedown", outsideClose), 0);
}

function outsideClose(e) {
  if (!$("#popover-root").contains(e.target)) closePopover();
}

function closePopover() {
  fill($("#popover-root"));
  document.removeEventListener("mousedown", outsideClose);
}

function openModal(...children) {
  const backdrop = h("div", { class: "modal-backdrop" }, h("div", { class: "modal", role: "dialog" }, ...children));
  const close = () => {
    backdrop.remove();
    document.removeEventListener("keydown", onKey);
  };
  const onKey = (e) => e.key === "Escape" && close();
  backdrop.addEventListener("mousedown", (e) => e.target === backdrop && close());
  document.addEventListener("keydown", onKey);
  $("#modal-root").append(backdrop);
  return close;
}

async function openProfile(userId, guildId, anchor) {
  let user = state.users.get(userId);
  const g = guildId ? state.guilds.get(guildId) : null;
  const member = g?.members.get(userId);
  const status = statusOf(userId, guildId);

  const build = (u) => {
    const banner = bannerUrl(u);
    const roles = (member?.roles || [])
      .map((id) => g.roles.get(id))
      .filter(Boolean)
      .sort((a, b) => b.position - a.position);
    return h(
      "div",
      { class: "popover profile-card" },
      h("div", {
        class: "banner",
        style: banner ? `background-image:url('${banner}')` : u.accent_color ? `background:#${u.accent_color.toString(16).padStart(6, "0")}` : "",
      }),
      h(
        "div",
        { class: "pc-body" },
        avatarEl(memberAvatarUrl(guildId, member, u, 128), status),
        h(
          "h3",
          {},
          displayName(u, guildId),
          u.bot
            ? h(
                "span",
                {
                  class: "tag",
                  style: "margin-left:6px;font-size:10px;background:var(--accent);color:#fff;padding:1px 4px;border-radius:3px;vertical-align:middle",
                },
                "BOT",
              )
            : null,
        ),
        h("div", { class: "sub" }, u.username, u.discriminator && u.discriminator !== "0" ? `#${u.discriminator}` : ""),
        h("div", { class: "sub" }, `${STATUS_LABEL[status]}${customStatusOf(userId, guildId) ? " · " + customStatusOf(userId, guildId) : ""}`),
        h(
          "div",
          { class: "section" },
          h("b", {}, "使用者 ID"),
          h("code", { style: "cursor:pointer", title: "點擊複製", onclick: () => navigator.clipboard?.writeText(u.id).then(() => toast("已複製 ID")) }, u.id),
        ),
        h("div", { class: "section" }, h("b", {}, "帳號建立於"), snowflakeDate(u.id).toLocaleDateString("zh-TW")),
        member?.joined_at ? h("div", { class: "section" }, h("b", {}, "加入伺服器於"), new Date(member.joined_at).toLocaleDateString("zh-TW")) : null,
        isTimedOut(member)
          ? h(
              "div",
              { class: "section timeout-badge" },
              icon("micOff", 14),
              ` 禁言中（${fmtRemaining(member.communication_disabled_until)}）`,
            )
          : null,
        roles.length || (g && member && guildPermissions(g) & PERM.MANAGE_ROLES)
          ? h(
              "div",
              { class: "section" },
              h(
                "div",
                { class: "section-head" },
                h("b", {}, "身分組"),
                g && member && guildPermissions(g) & PERM.MANAGE_ROLES
                  ? h(
                      "button",
                      {
                        class: "icon-btn",
                        style: "padding:2px 4px",
                        title: "編輯成員身分組",
                        onclick: () => {
                          closePopover();
                          openMemberRolesModal(g.id, u);
                        },
                      },
                      icon("pencil", 13),
                    )
                  : null,
              ),
              roles.length
                ? h(
                    "div",
                    { class: "roles" },
                    roles.map((r) =>
                      h(
                        "span",
                        { class: "role" },
                        h("i", { style: `background:${r.color ? "#" + r.color.toString(16).padStart(6, "0") : "var(--offline)"}` }),
                        r.name,
                      ),
                    ),
                  )
                : h("div", { class: "muted small" }, "尚未指派身分組"),
            )
          : null,
        u.id !== state.me.id && !u.bot ? h("button", { class: "btn primary", onclick: () => openDm(u.id) }, icon("message", 16), "傳送私訊") : null,
        g && u.id !== state.me.id && u.id !== g.owner_id
          ? h(
              "div",
              { class: "pc-actions" },
              member && canModerateMember(g, u.id, PERM.MODERATE_MEMBERS)
                ? isTimedOut(member)
                  ? h(
                      "button",
                      {
                        class: "btn",
                        onclick: async () => {
                          closePopover();
                          await clearTimeoutMember(g.id, u);
                        },
                      },
                      icon("clock", 15),
                      "解除禁言",
                    )
                  : h(
                      "button",
                      {
                        class: "btn",
                        onclick: () => {
                          closePopover();
                          openTimeoutModal(g.id, u);
                        },
                      },
                      icon("micOff", 15),
                      "禁言",
                    )
                : null,
              member && canModerateMember(g, u.id, PERM.KICK_MEMBERS)
                ? h(
                    "button",
                    {
                      class: "btn",
                      onclick: () => {
                        closePopover();
                        openKickModal(g.id, u);
                      },
                    },
                    icon("userMinus", 15),
                    "踢出",
                  )
                : null,
              canModerateMember(g, u.id, PERM.BAN_MEMBERS)
                ? h(
                    "button",
                    {
                      class: "btn danger",
                      onclick: () => {
                        closePopover();
                        openBanModal(g.id, u);
                      },
                    },
                    icon("ban", 15),
                    "封鎖",
                  )
                : null,
            )
          : null,
      ),
    );
  };

  if (!user) user = { id: userId, username: userId };
  showPopover(build(user), anchor);
  // Fetch full user (banner/accent) once.
  if (!user.fetched) {
    try {
      const full = await api("GET", `/users/${userId}`);
      user = cacheUser({ ...full, fetched: true });
      if ($("#popover-root .profile-card")) showPopover(build(user), anchor);
    } catch {
      /* keep partial */
    }
  }
}

function openInvite() {
  const id = state.application?.id || state.me?.id;
  const basePerms = 68608n; // VIEW_CHANNEL | SEND_MESSAGES | READ_MESSAGE_HISTORY
  const modPerms = PERM.CREATE_INSTANT_INVITE | PERM.KICK_MEMBERS | PERM.BAN_MEMBERS | PERM.MODERATE_MEMBERS | PERM.MANAGE_ROLES;
  const buildUrl = (withMod) =>
    `https://discord.com/oauth2/authorize?client_id=${id}&scope=bot%20applications.commands&permissions=${withMod ? basePerms | modPerms : basePerms}`;
  const urlInput = h("input", { type: "text", value: buildUrl(false), readonly: true, onclick: (e) => e.target.select() });
  const linkBtn = h("a", { class: "btn primary", href: buildUrl(false), target: "_blank", rel: "noopener noreferrer", style: "text-decoration:none" }, "開啟邀請連結");
  const modCheck = h("input", {
    type: "checkbox",
    onchange: () => {
      const u = buildUrl(modCheck.checked);
      urlInput.value = u;
      linkBtn.href = u;
    },
  });
  openModal(
    h("h2", {}, "邀請機器人加入伺服器"),
    h("p", { class: "muted" }, "用你的 Discord 帳號開啟此連結，選擇要加入的伺服器（需要「管理伺服器」權限）。預設權限：檢視頻道、傳送訊息、讀取訊息歷史。"),
    h("label", { class: "check" }, modCheck, " 額外勾選管理權限（建立邀請、踢出、封鎖、禁言、管理身分組）"),
    urlInput,
    h("div", { class: "actions" }, linkBtn),
  );
}

function openGuildInfo(guildId) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const owner = state.users.get(g.owner_id);
  const textCount = [...g.channels.values()].filter((c) => TEXT_TYPES.includes(c.type)).length;
  const voiceCount = [...g.channels.values()].filter((c) => c.type === CHANNEL.VOICE || c.type === CHANNEL.STAGE).length;
  const gIcon = guildIconUrl(g, 128);
  const online = onlineCount(g);

  const close = openModal(
    h(
      "div",
      { class: "row" },
      gIcon
        ? h("img", { class: "preview-avatar", src: gIcon, alt: "" })
        : h("div", { class: "preview-avatar", style: "display:grid;place-items:center;font-size:24px;font-weight:700" }, acronym(g.name)),
      h("div", {}, h("h2", {}, g.name), h("div", { class: "muted small" }, "ID：", g.id)),
    ),
    g.description ? h("p", {}, g.description) : null,
    h(
      "div",
      { class: "stat-grid" },
      h("div", { class: "stat" }, h("b", {}, (g.member_count ?? "?").toLocaleString()), h("span", {}, "成員總數")),
      h("div", { class: "stat" }, h("b", { style: "color:var(--online)" }, online != null ? online.toLocaleString() : "?"), h("span", {}, "在線人數")),
      h("div", { class: "stat" }, h("b", {}, textCount), h("span", {}, "文字頻道")),
      h("div", { class: "stat" }, h("b", {}, voiceCount), h("span", {}, "語音頻道")),
      h("div", { class: "stat" }, h("b", {}, g.roles.size), h("span", {}, "身分組")),
      h("div", { class: "stat" }, h("b", { style: "font-size:15px" }, snowflakeDate(g.id).toLocaleDateString("zh-TW")), h("span", {}, "建立日期")),
    ),
    h(
      "p",
      { class: "muted small" },
      "擁有者：",
      owner ? displayName(owner, g.id) : g.owner_id,
      g.joined_at ? ` · 機器人加入於 ${new Date(g.joined_at).toLocaleDateString("zh-TW")}` : "",
    ),
    h(
      "div",
      { class: "guild-mod-actions" },
      h(
        "button",
        {
          class: "btn",
          onclick: () => {
            close();
            openCreateInviteModal(g.id);
          },
        },
        icon("link", 16),
        "建立邀請連結",
      ),
      guildPermissions(g) & PERM.BAN_MEMBERS
        ? h(
            "button",
            {
              class: "btn",
              onclick: () => {
                close();
                openBansModal(g.id);
              },
            },
            icon("shield", 16),
            "黑名單（封鎖）",
          )
        : null,
      guildPermissions(g) & PERM.MODERATE_MEMBERS
        ? h(
            "button",
            {
              class: "btn",
              onclick: () => {
                close();
                openTimeoutsModal(g.id);
              },
            },
            icon("micOff", 16),
            "禁言名單",
          )
        : null,
      guildPermissions(g) & PERM.MANAGE_ROLES
        ? h(
            "button",
            {
              class: "btn",
              onclick: () => {
                close();
                openRolesModal(g.id);
              },
            },
            icon("tag", 16),
            "管理身分組",
          )
        : null,
    ),
    h(
      "div",
      { class: "actions" },
      h(
        "button",
        {
          class: "btn danger",
          onclick: async () => {
            if (!confirm(`確定要讓機器人離開「${g.name}」嗎？`)) return;
            try {
              await api("DELETE", `/users/@me/guilds/${g.id}`);
              close();
            } catch (e) {
              toast(`離開失敗：${e.message}`, "error");
            }
          },
        },
        "離開伺服器",
      ),
      h("button", { class: "btn", onclick: () => close() }, "關閉"),
    ),
  );
}

/* ---------------- moderation & invites ---------------- */

function openKickModal(guildId, user) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const name = displayName(user, guildId);
  const reasonInput = h("input", { type: "text", placeholder: "選填（會記錄在伺服器稽核日誌）", maxlength: 512 });
  const submitBtn = h("button", { class: "btn danger" }, icon("userMinus", 16), "確認踢出");
  const close = openModal(
    h("h2", {}, `踢出成員：${name}`),
    h("p", { class: "muted small" }, `確定要將 ${name}（ID：${user.id}）從「${g.name}」踢出嗎？對方之後仍可透過邀請連結重新加入。`),
    h("label", {}, "原因（Audit Log）"),
    reasonInput,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "取消"), submitBtn),
  );
  submitBtn.onclick = async () => {
    submitBtn.disabled = true;
    try {
      await api("DELETE", `/guilds/${guildId}/members/${user.id}`, undefined, false, reasonInput.value);
      g.members.delete(user.id);
      g.presences.delete(user.id);
      refreshGuildView(guildId);
      toast(`已踢出 ${name}`);
      close();
    } catch (e) {
      toast(`踢出失敗：${e.message}`, "error");
      submitBtn.disabled = false;
    }
  };
  reasonInput.focus();
}

function openBanModal(guildId, user, onSuccess) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const name = user.username ? displayName(user, guildId) : user.id;
  const delSelect = h(
    "select",
    {},
    h("option", { value: "0" }, "不刪除任何訊息"),
    h("option", { value: "3600" }, "過去 1 小時"),
    h("option", { value: "21600" }, "過去 6 小時"),
    h("option", { value: "43200" }, "過去 12 小時"),
    h("option", { value: "86400" }, "過去 1 天"),
    h("option", { value: "259200" }, "過去 3 天"),
    h("option", { value: "604800" }, "過去 7 天"),
  );
  const reasonInput = h("input", { type: "text", placeholder: "選填（會記錄在伺服器稽核日誌）", maxlength: 512 });
  const submitBtn = h("button", { class: "btn danger" }, icon("ban", 16), "確認封鎖");
  const close = openModal(
    h("h2", {}, `封鎖成員：${name}`),
    h("p", { class: "muted small" }, `確定要將 ${name}（ID：${user.id}）從「${g.name}」封鎖嗎？封鎖後對方將無法再加入此伺服器。`),
    h("label", {}, "刪除該使用者的歷史訊息"),
    delSelect,
    h("label", {}, "原因（Audit Log）"),
    reasonInput,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "取消"), submitBtn),
  );
  submitBtn.onclick = async () => {
    submitBtn.disabled = true;
    try {
      await api(
        "PUT",
        `/guilds/${guildId}/bans/${user.id}`,
        { delete_message_seconds: Number(delSelect.value) },
        false,
        reasonInput.value,
      );
      g.members.delete(user.id);
      g.presences.delete(user.id);
      refreshGuildView(guildId);
      toast(`已封鎖 ${name}`);
      close();
      if (onSuccess) onSuccess();
    } catch (e) {
      toast(`封鎖失敗：${e.message}`, "error");
      submitBtn.disabled = false;
    }
  };
  reasonInput.focus();
}

async function openBansModal(guildId) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  let allBans = [];
  const countEl = h("div", { class: "muted small" }, "載入中…");
  const filterInput = h("input", { type: "text", placeholder: "搜尋名稱、ID 或原因…", oninput: () => renderList() });
  const listEl = h("div", { class: "ban-list" }, h("div", { class: "muted small", style: "padding:8px 0" }, "載入黑名單中…"));
  const banIdInput = h("input", { type: "text", placeholder: "輸入要加入黑名單的使用者 ID", inputmode: "numeric" });
  const banByIdBtn = h("button", { class: "btn danger" }, icon("ban", 15), "封鎖");

  const close = openModal(
    h("h2", {}, `黑名單（封鎖名單）— ${g.name}`),
    h("div", { class: "dm-new" }, banIdInput, banByIdBtn),
    filterInput,
    countEl,
    listEl,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "關閉")),
  );

  const renderList = () => {
    const q = filterInput.value.trim().toLowerCase();
    const filtered = q
      ? allBans.filter(
          (b) =>
            (b.user.username || "").toLowerCase().includes(q) ||
            (b.user.global_name || "").toLowerCase().includes(q) ||
            (b.user.id || "").includes(q) ||
            (b.reason || "").toLowerCase().includes(q),
        )
      : allBans;
    countEl.textContent = allBans.length ? `共 ${allBans.length} 筆${q ? `，符合篩選 ${filtered.length} 筆` : ""}` : "共 0 筆";
    if (!filtered.length) {
      return fill(listEl, h("div", { class: "muted small", style: "padding:12px 0" }, q ? "找不到符合條件的封鎖紀錄。" : "目前黑名單是空的。"));
    }
    fill(
      listEl,
      filtered.map((b) =>
        h(
          "div",
          { class: "ban-row" },
          avatarEl(avatarUrl(b.user), null, "sm"),
          h(
            "div",
            { class: "ban-info" },
            h("div", { class: "ban-name" }, displayName(b.user), " ", h("span", { class: "muted small" }, b.user.id)),
            b.reason ? h("div", { class: "muted small" }, `原因：${b.reason}`) : h("div", { class: "muted small" }, "未填寫原因"),
          ),
          h(
            "button",
            {
              class: "btn",
              onclick: async () => {
                if (!confirm(`確定要將 ${displayName(b.user)} 移出黑名單（解除封鎖）嗎？`)) return;
                try {
                  await api("DELETE", `/guilds/${guildId}/bans/${b.user.id}`);
                  toast(`已解除封鎖 ${displayName(b.user)}`);
                  loadBans();
                } catch (e) {
                  toast(`解除封鎖失敗：${e.message}`, "error");
                }
              },
            },
            "解除封鎖",
          ),
        ),
      ),
    );
  };

  const loadBans = async () => {
    fill(listEl, h("div", { class: "muted small", style: "padding:8px 0" }, "載入黑名單中…"));
    try {
      allBans = await api("GET", `/guilds/${guildId}/bans?limit=1000`);
      allBans.forEach((b) => cacheUser(b.user));
      renderList();
    } catch (e) {
      countEl.textContent = "";
      fill(listEl, h("div", { class: "error small" }, `無法載入黑名單：${e.message}`));
    }
  };

  const triggerBanById = () => {
    const id = banIdInput.value.trim();
    if (!/^\d{15,22}$/.test(id)) return toast("請輸入正確的使用者 ID（數字）", "warn");
    const u = state.users.get(id) || { id };
    close();
    openBanModal(guildId, u, () => openBansModal(guildId));
  };
  banByIdBtn.onclick = triggerBanById;
  banIdInput.addEventListener("keydown", (e) => e.key === "Enter" && triggerBanById());

  loadBans();
}

async function clearTimeoutMember(guildId, user, reason = "") {
  const g = state.guilds.get(guildId);
  const name = user.username ? displayName(user, guildId) : user.id;
  try {
    const updated = await api("PATCH", `/guilds/${guildId}/members/${user.id}`, { communication_disabled_until: null }, false, reason);
    if (g) {
      const prev = g.members.get(user.id);
      if (prev) g.members.set(user.id, { ...prev, ...updated, communication_disabled_until: null });
    }
    refreshGuildView(guildId);
    toast(`已解除禁言 ${name}`);
    return true;
  } catch (e) {
    toast(`解除禁言失敗：${e.message}`, "error");
    return false;
  }
}

function openTimeoutModal(guildId, user, onSuccess) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const name = user.username ? displayName(user, guildId) : user.id;
  const durSelect = h(
    "select",
    {},
    h("option", { value: "60" }, "60 秒"),
    h("option", { value: "300" }, "5 分鐘"),
    h("option", { value: "600", selected: true }, "10 分鐘"),
    h("option", { value: "3600" }, "1 小時"),
    h("option", { value: "86400" }, "1 天"),
    h("option", { value: "604800" }, "1 週"),
    h("option", { value: "2419200" }, "28 天（上限）"),
  );
  const reasonInput = h("input", { type: "text", placeholder: "選填（會記錄在伺服器稽核日誌）", maxlength: 512 });
  const submitBtn = h("button", { class: "btn danger" }, icon("micOff", 16), "確認禁言");
  const close = openModal(
    h("h2", {}, `禁言成員：${name}`),
    h("p", { class: "muted small" }, `禁言期間 ${name}（ID：${user.id}）將無法在「${g.name}」發言、新增反應或加入語音頻道。`),
    h("label", {}, "禁言時長"),
    durSelect,
    h("label", {}, "原因（Audit Log）"),
    reasonInput,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "取消"), submitBtn),
  );
  submitBtn.onclick = async () => {
    submitBtn.disabled = true;
    const until = new Date(Date.now() + Number(durSelect.value) * 1000).toISOString();
    try {
      const updated = await api(
        "PATCH",
        `/guilds/${guildId}/members/${user.id}`,
        { communication_disabled_until: until },
        false,
        reasonInput.value,
      );
      if (updated?.user) cacheUser(updated.user);
      const prev = g.members.get(user.id);
      g.members.set(user.id, { ...prev, ...updated, communication_disabled_until: updated?.communication_disabled_until ?? until });
      refreshGuildView(guildId);
      toast(`已禁言 ${name}（${durSelect.selectedOptions[0].textContent}）`);
      close();
      if (onSuccess) onSuccess();
    } catch (e) {
      toast(`禁言失敗：${e.message}`, "error");
      submitBtn.disabled = false;
    }
  };
  reasonInput.focus();
}

function openTimeoutsModal(guildId) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const countEl = h("div", { class: "muted small" });
  const filterInput = h("input", { type: "text", placeholder: "搜尋名稱或 ID…", oninput: () => renderList() });
  const listEl = h("div", { class: "ban-list" });
  const idInput = h("input", { type: "text", placeholder: "輸入要禁言的使用者 ID", inputmode: "numeric" });
  const addBtn = h("button", { class: "btn danger" }, icon("micOff", 15), "禁言");
  const refreshBtn = h("button", { class: "btn" }, "重新整理成員");

  const close = openModal(
    h("h2", {}, `禁言名單 — ${g.name}`),
    !(state.intents & INTENTS.GUILD_MEMBERS)
      ? h("p", { class: "muted small", style: "margin-top:0" }, "未開啟 Server Members Intent，清單可能不完整；你仍可直接輸入使用者 ID 進行禁言或解除。")
      : null,
    h("div", { class: "dm-new" }, idInput, addBtn),
    filterInput,
    countEl,
    listEl,
    h("div", { class: "actions" }, refreshBtn, h("button", { class: "btn", onclick: () => close() }, "關閉")),
  );

  const renderList = () => {
    const q = filterInput.value.trim().toLowerCase();
    const muted = [...g.members.values()]
      .filter((m) => isTimedOut(m))
      .map((m) => ({ m, u: state.users.get(m.user.id) || m.user }))
      .sort((a, b) => new Date(a.m.communication_disabled_until) - new Date(b.m.communication_disabled_until));
    const filtered = q
      ? muted.filter(
          ({ u }) =>
            (displayName(u, guildId) || "").toLowerCase().includes(q) ||
            (u.username || "").toLowerCase().includes(q) ||
            (u.id || "").includes(q),
        )
      : muted;

    countEl.textContent = `目前共 ${muted.length} 位禁言中${q ? `，符合篩選 ${filtered.length} 位` : ""}`;
    if (!filtered.length) {
      return fill(listEl, h("div", { class: "muted small", style: "padding:12px 0" }, q ? "找不到符合條件的禁言成員。" : "目前沒有被禁言的成員。"));
    }
    fill(
      listEl,
      filtered.map(({ m, u }) =>
        h(
          "div",
          { class: "ban-row" },
          avatarEl(memberAvatarUrl(guildId, m, u), statusOf(u.id, guildId), "sm"),
          h(
            "div",
            { class: "ban-info" },
            h("div", { class: "ban-name" }, displayName(u, guildId), " ", h("span", { class: "muted small" }, u.id)),
            h("div", { class: "muted small" }, `${fmtRemaining(m.communication_disabled_until)}（至 ${fmtTime(m.communication_disabled_until)}）`),
          ),
          h(
            "button",
            {
              class: "btn",
              onclick: () => {
                close();
                openTimeoutModal(guildId, u, () => openTimeoutsModal(guildId));
              },
            },
            "調整",
          ),
          h(
            "button",
            {
              class: "btn",
              onclick: async () => {
                if (!confirm(`確定要解除禁言 ${displayName(u, guildId)} 嗎？`)) return;
                if (await clearTimeoutMember(guildId, u)) renderList();
              },
            },
            "解除",
          ),
        ),
      ),
    );
  };

  refreshBtn.onclick = async () => {
    refreshBtn.disabled = true;
    try {
      const members = await api("GET", `/guilds/${guildId}/members?limit=1000`);
      for (const m of members) {
        cacheUser(m.user);
        g.members.set(m.user.id, m);
      }
      renderList();
      toast(`已更新 ${members.length} 位成員資料`);
    } catch (e) {
      toast(`更新成員失敗：${e.message}`, "error");
    } finally {
      refreshBtn.disabled = false;
    }
  };

  const triggerTimeoutById = () => {
    const id = idInput.value.trim();
    if (!/^\d{15,22}$/.test(id)) return toast("請輸入正確的使用者 ID（數字）", "warn");
    const u = state.users.get(id) || { id };
    close();
    openTimeoutModal(guildId, u, () => openTimeoutsModal(guildId));
  };
  addBtn.onclick = triggerTimeoutById;
  idInput.addEventListener("keydown", (e) => e.key === "Enter" && triggerTimeoutById());

  renderList();
}

function openCreateInviteModal(guildId, defaultChannelId) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const invitable = [...g.channels.values()]
    .filter((c) => c.type !== CHANNEL.CATEGORY && channelPermissions(g, c) & PERM.CREATE_INSTANT_INVITE)
    .sort((a, b) => a.position - b.position);
  const allNonCat = [...g.channels.values()].filter((c) => c.type !== CHANNEL.CATEGORY).sort((a, b) => a.position - b.position);
  const choices = invitable.length ? invitable : allNonCat;

  if (!choices.length) {
    return toast("這個伺服器沒有可建立邀請連結的頻道", "warn");
  }

  const chSelect = h(
    "select",
    {},
    choices.map((c) =>
      h(
        "option",
        { value: c.id, selected: c.id === (defaultChannelId || state.current.channelId) },
        c.type === CHANNEL.VOICE || c.type === CHANNEL.STAGE ? `🔊 ${c.name}` : `# ${c.name}`,
      ),
    ),
  );
  const maxAgeSelect = h(
    "select",
    {},
    h("option", { value: "1800" }, "30 分鐘"),
    h("option", { value: "3600" }, "1 小時"),
    h("option", { value: "21600" }, "6 小時"),
    h("option", { value: "43200" }, "12 小時"),
    h("option", { value: "86400" }, "1 天"),
    h("option", { value: "604800", selected: true }, "7 天"),
    h("option", { value: "0" }, "永不過期"),
  );
  const maxUsesSelect = h(
    "select",
    {},
    h("option", { value: "0", selected: true }, "無限制"),
    h("option", { value: "1" }, "1 次"),
    h("option", { value: "5" }, "5 次"),
    h("option", { value: "10" }, "10 次"),
    h("option", { value: "25" }, "25 次"),
    h("option", { value: "50" }, "50 次"),
    h("option", { value: "100" }, "100 次"),
  );
  const tempCheck = h("input", { type: "checkbox" });
  const uniqueCheck = h("input", { type: "checkbox", checked: true });
  const reasonInput = h("input", { type: "text", placeholder: "選填（會記錄在伺服器稽核日誌）", maxlength: 512 });
  const resultEl = h("div", { class: "invite-result hidden" });
  const createBtn = h("button", { class: "btn primary" }, icon("link", 16), "產生邀請連結");

  const close = openModal(
    h("h2", {}, `建立邀請連結 — ${g.name}`),
    h("label", {}, "目標頻道"),
    chSelect,
    h(
      "div",
      { class: "form-grid" },
      h("div", {}, h("label", {}, "有效期限"), maxAgeSelect),
      h("div", {}, h("label", {}, "最大使用次數"), maxUsesSelect),
    ),
    h("label", { class: "check" }, tempCheck, " 暫時成員身分（離線且無身分組時自動移出）"),
    h("label", { class: "check" }, uniqueCheck, " 建立新的不重複連結"),
    h("label", {}, "原因（Audit Log）"),
    reasonInput,
    resultEl,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "關閉"), createBtn),
  );

  createBtn.onclick = async () => {
    createBtn.disabled = true;
    try {
      const inv = await api(
        "POST",
        `/channels/${chSelect.value}/invites`,
        {
          max_age: Number(maxAgeSelect.value),
          max_uses: Number(maxUsesSelect.value),
          temporary: tempCheck.checked,
          unique: uniqueCheck.checked,
        },
        false,
        reasonInput.value,
      );
      const url = `https://discord.gg/${inv.code}`;
      const input = h("input", { type: "text", value: url, readonly: true, onclick: (e) => e.target.select() });
      resultEl.classList.remove("hidden");
      fill(
        resultEl,
        h("label", { style: "margin-top:0" }, "已產生的邀請連結"),
        h(
          "div",
          { class: "invite-copy-row" },
          input,
          h(
            "button",
            {
              class: "btn primary",
              onclick: () => navigator.clipboard?.writeText(url).then(() => toast("已複製邀請連結")),
            },
            icon("copy", 15),
            "複製",
          ),
        ),
        inv.expires_at ? h("div", { class: "muted small", style: "margin-top:6px" }, `到期時間：${fmtTime(inv.expires_at)}`) : null,
      );
      toast("已建立邀請連結");
    } catch (e) {
      toast(`建立邀請連結失敗：${e.message}`, "error");
    } finally {
      createBtn.disabled = false;
    }
  };
}

/* ---------------- role management ---------------- */

function openRolesModal(guildId) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const filterInput = h("input", { type: "text", placeholder: "搜尋身分組名稱…", oninput: () => renderList() });
  const countEl = h("div", { class: "muted small" });
  const listEl = h("div", { class: "role-mgr-list" });
  const createBtn = h(
    "button",
    {
      class: "btn primary",
      onclick: () => {
        close();
        openRoleEditorModal(guildId, null, () => openRolesModal(guildId));
      },
    },
    icon("plus", 16),
    "新增身分組",
  );

  const close = openModal(
    h("div", { class: "modal-head-row" }, h("h2", {}, `管理身分組 — ${g.name}`), createBtn),
    filterInput,
    countEl,
    listEl,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "關閉")),
  );

  const moveRole = async (role, delta, allSorted) => {
    const idx = allSorted.findIndex((r) => r.id === role.id);
    const swap = allSorted[idx + delta];
    if (!swap || swap.id === g.id || !canManageRole(g, role) || !canManageRole(g, swap)) return;
    try {
      const updated = await api("PATCH", `/guilds/${guildId}/roles`, [
        { id: role.id, position: swap.position },
        { id: swap.id, position: role.position },
      ]);
      if (Array.isArray(updated)) {
        for (const r of updated) g.roles.set(r.id, r);
      }
      refreshGuildView(guildId);
      renderList();
      toast(`已調整「${role.name}」順序`);
    } catch (e) {
      toast(`調整順序失敗：${e.message}`, "error");
    }
  };

  const renderList = () => {
    const q = filterInput.value.trim().toLowerCase();
    const allSorted = [...g.roles.values()].sort((a, b) => b.position - a.position);
    const filtered = q ? allSorted.filter((r) => r.name.toLowerCase().includes(q) || r.id.includes(q)) : allSorted;

    // Count cached members per role
    const counts = new Map();
    for (const m of g.members.values()) {
      for (const rid of m.roles || []) counts.set(rid, (counts.get(rid) || 0) + 1);
    }

    countEl.textContent = `共 ${allSorted.length} 個身分組${q ? `，符合篩選 ${filtered.length} 個` : ""}`;
    if (!filtered.length) {
      return fill(listEl, h("div", { class: "muted small", style: "padding:12px 0" }, "找不到符合條件的身分組。"));
    }

    fill(
      listEl,
      filtered.map((r) => {
        const isEveryone = r.id === g.id;
        const editable = canManageRole(g, r);
        const colorHex = r.color ? "#" + r.color.toString(16).padStart(6, "0") : null;
        const idx = allSorted.findIndex((x) => x.id === r.id);
        const canUp = !q && !isEveryone && editable && idx > 0 && canManageRole(g, allSorted[idx - 1]);
        const canDown = !q && !isEveryone && editable && idx >= 0 && idx < allSorted.length - 1 && allSorted[idx + 1].id !== g.id && canManageRole(g, allSorted[idx + 1]);
        const badges = [];
        if (r.hoist) badges.push("分開顯示");
        if (r.mentionable) badges.push("可提及");
        if (r.managed) badges.push("整合管理");
        if (BigInt(r.permissions || 0) & PERM.ADMINISTRATOR) badges.push("管理者");
        const memberCnt = isEveryone ? (g.member_count ?? g.members.size) : (counts.get(r.id) || 0);

        return h(
          "div",
          { class: `role-mgr-row ${editable ? "" : "locked"}` },
          h("span", { class: "role-swatch", style: `background:${colorHex || "var(--offline)"}` }),
          h(
            "div",
            { class: "role-mgr-info" },
            h("div", { class: "role-mgr-name", style: colorHex ? `color:${colorHex}` : "" }, r.name),
            h(
              "div",
              { class: "muted small" },
              `${memberCnt} 位成員`,
              badges.length ? ` · ${badges.join(" / ")}` : "",
              !editable ? " · 權限層級不足" : "",
            ),
          ),
          !isEveryone && editable
            ? h(
                "div",
                { class: "role-order-btns" },
                h("button", { class: "icon-btn", title: "上移", disabled: !canUp, onclick: () => moveRole(r, -1, allSorted) }, icon("arrowUp", 14)),
                h("button", { class: "icon-btn", title: "下移", disabled: !canDown, onclick: () => moveRole(r, 1, allSorted) }, icon("arrowDown", 14)),
              )
            : null,
          h(
            "button",
            {
              class: "btn",
              disabled: !editable,
              onclick: () => {
                close();
                openRoleEditorModal(guildId, r, () => openRolesModal(guildId));
              },
            },
            icon("pencil", 14),
            "編輯",
          ),
        );
      }),
    );
  };

  renderList();
}

function openRoleEditorModal(guildId, role, onBack) {
  const g = state.guilds.get(guildId);
  if (!g) return;
  const isNew = !role;
  const isEveryone = !isNew && role.id === g.id;
  const initColor = role?.color ? "#" + role.color.toString(16).padStart(6, "0") : "";
  let selectedColor = initColor; // "" = default (0)

  const nameInput = h("input", {
    type: "text",
    value: isNew ? "新身分組" : role.name,
    maxlength: 100,
    disabled: isEveryone,
    placeholder: "輸入身分組名稱",
  });
  const colorPicker = h("input", { type: "color", class: "color-picker", value: initColor || "#99aab5" });
  const colorHexInput = h("input", { type: "text", value: initColor, placeholder: "預設（無顏色）", maxlength: 7 });
  const previewPill = h("span", { class: "role-preview-pill" });

  const updatePreview = () => {
    const label = nameInput.value.trim() || "身分組預覽";
    fill(previewPill, h("i", { style: `background:${selectedColor || "var(--offline)"}` }), label);
    previewPill.style.color = selectedColor || "var(--text-strong)";
  };
  const setColor = (hex) => {
    selectedColor = hex;
    colorHexInput.value = hex;
    if (/^#[0-9a-fA-F]{6}$/.test(hex)) colorPicker.value = hex;
    updatePreview();
  };

  nameInput.addEventListener("input", updatePreview);
  colorPicker.addEventListener("input", () => setColor(colorPicker.value.toLowerCase()));
  colorHexInput.addEventListener("input", () => {
    const v = colorHexInput.value.trim();
    if (!v) {
      selectedColor = "";
      updatePreview();
    } else if (/^#?[0-9a-fA-F]{6}$/.test(v)) {
      const norm = (v.startsWith("#") ? v : "#" + v).toLowerCase();
      selectedColor = norm;
      colorPicker.value = norm;
      updatePreview();
    }
  });

  const hoistCheck = h("input", { type: "checkbox", checked: !!role?.hoist, disabled: isEveryone });
  const mentionCheck = h("input", { type: "checkbox", checked: !!role?.mentionable, disabled: isEveryone });

  let permBits = BigInt(role?.permissions || 0);
  const permCheckboxes = new Map();
  const permsSection = h(
    "div",
    { class: "perm-groups" },
    ROLE_PERM_GROUPS.map((grp) =>
      h(
        "div",
        { class: "perm-group" },
        h("div", { class: "perm-group-title" }, grp.title),
        h(
          "div",
          { class: "perm-grid" },
          grp.items.map(([bit, label]) => {
            const cb = h("input", {
              type: "checkbox",
              checked: !!(permBits & bit),
              onchange: () => {
                if (cb.checked) permBits |= bit;
                else permBits &= ~bit;
              },
            });
            permCheckboxes.set(bit, cb);
            return h("label", { class: "check perm-item" }, cb, " ", label);
          }),
        ),
      ),
    ),
  );

  const reasonInput = h("input", { type: "text", placeholder: "選填（會記錄在伺服器稽核日誌）", maxlength: 512 });
  const saveBtn = h("button", { class: "btn primary" }, isNew ? "建立身分組" : "儲存變更");

  updatePreview();

  const close = openModal(
    h("h2", {}, isNew ? "新增身分組" : `編輯身分組：${role.name}`),
    h("div", { class: "role-preview-bar" }, "預覽：", previewPill),
    h("label", {}, "身分組名稱"),
    nameInput,
    !isEveryone
      ? [
          h("label", {}, "身分組顏色"),
          h(
            "div",
            { class: "color-controls" },
            colorPicker,
            colorHexInput,
            h("button", { class: "btn", type: "button", onclick: () => setColor("") }, "預設顏色"),
          ),
          h(
            "div",
            { class: "color-swatches" },
            ROLE_PRESET_COLORS.map((hex) =>
              h("button", {
                type: "button",
                class: "swatch-btn",
                style: `background:${hex}`,
                title: hex,
                onclick: () => setColor(hex),
              }),
            ),
          ),
          h("label", { class: "check" }, hoistCheck, " 將此身分組成員與其他線上成員分開顯示（Hoist）"),
          h("label", { class: "check" }, mentionCheck, " 允許任何人 @提及 此身分組"),
        ]
      : null,
    h("label", {}, "權限設定"),
    permsSection,
    h("label", {}, "原因（Audit Log）"),
    reasonInput,
    h(
      "div",
      { class: "actions" },
      !isNew && !isEveryone
        ? h(
            "button",
            {
              class: "btn danger",
              style: "margin-right:auto",
              onclick: async () => {
                if (!confirm(`確定要刪除身分組「${role.name}」嗎？此操作無法復原。`)) return;
                try {
                  await api("DELETE", `/guilds/${guildId}/roles/${role.id}`, undefined, false, reasonInput.value);
                  g.roles.delete(role.id);
                  refreshGuildView(guildId);
                  toast(`已刪除身分組「${role.name}」`);
                  close();
                  if (onBack) onBack();
                } catch (e) {
                  toast(`刪除失敗：${e.message}`, "error");
                }
              },
            },
            icon("trash", 15),
            "刪除身分組",
          )
        : null,
      h(
        "button",
        {
          class: "btn",
          onclick: () => {
            close();
            if (onBack) onBack();
          },
        },
        "返回",
      ),
      saveBtn,
    ),
  );

  saveBtn.onclick = async () => {
    const name = nameInput.value.trim();
    if (!isEveryone && !name) return toast("請輸入身分組名稱", "warn");
    const colorInt = selectedColor && /^#[0-9a-fA-F]{6}$/.test(selectedColor) ? parseInt(selectedColor.slice(1), 16) : 0;
    const payload = isEveryone
      ? { permissions: permBits.toString() }
      : {
          name,
          color: colorInt,
          hoist: hoistCheck.checked,
          mentionable: mentionCheck.checked,
          permissions: permBits.toString(),
        };

    saveBtn.disabled = true;
    try {
      const saved = isNew
        ? await api("POST", `/guilds/${guildId}/roles`, payload, false, reasonInput.value)
        : await api("PATCH", `/guilds/${guildId}/roles/${role.id}`, payload, false, reasonInput.value);
      if (saved?.id) g.roles.set(saved.id, saved);
      refreshGuildView(guildId);
      if (state.current.guildId === guildId) renderSidebar();
      toast(isNew ? `已建立身分組「${saved.name}」` : `已更新身分組「${saved.name}」`);
      close();
      if (onBack) onBack();
    } catch (e) {
      toast(`${isNew ? "建立" : "儲存"}身分組失敗：${e.message}`, "error");
      saveBtn.disabled = false;
    }
  };
  if (!isEveryone) nameInput.focus();
}

function openMemberRolesModal(guildId, user) {
  const g = state.guilds.get(guildId);
  const member = g?.members.get(user.id);
  if (!g || !member) return;
  const name = displayName(user, guildId);
  const currentSet = new Set(member.roles || []);
  const allRoles = [...g.roles.values()].filter((r) => r.id !== g.id).sort((a, b) => b.position - a.position);
  const selected = new Set(currentSet);
  const reasonInput = h("input", { type: "text", placeholder: "選填（會記錄在伺服器稽核日誌）", maxlength: 512 });
  const saveBtn = h("button", { class: "btn primary" }, "儲存身分組");

  const listEl = h(
    "div",
    { class: "ban-list" },
    allRoles.length
      ? allRoles.map((r) => {
          const assignable = canAssignRole(g, r);
          const colorHex = r.color ? "#" + r.color.toString(16).padStart(6, "0") : null;
          const cb = h("input", {
            type: "checkbox",
            checked: selected.has(r.id),
            disabled: !assignable,
            onchange: () => {
              if (cb.checked) selected.add(r.id);
              else selected.delete(r.id);
            },
          });
          return h(
            "label",
            { class: `check member-role-row ${assignable ? "" : "locked"}` },
            cb,
            h("span", { class: "role-swatch", style: `background:${colorHex || "var(--offline)"}` }),
            h("span", { class: "role-mgr-name", style: colorHex ? `color:${colorHex}` : "" }, r.name),
            !assignable ? h("span", { class: "muted small", style: "margin-left:auto" }, r.managed ? "整合身分組" : "無法調整") : null,
          );
        })
      : h("div", { class: "muted small", style: "padding:12px 0" }, "此伺服器尚無其他身分組。"),
  );

  const close = openModal(
    h("h2", {}, `調整身分組：${name}`),
    listEl,
    h("label", {}, "原因（Audit Log）"),
    reasonInput,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "取消"), saveBtn),
  );

  saveBtn.onclick = async () => {
    saveBtn.disabled = true;
    try {
      const updated = await api("PATCH", `/guilds/${guildId}/members/${user.id}`, { roles: [...selected] }, false, reasonInput.value);
      g.members.set(user.id, { ...member, ...updated, roles: updated?.roles ?? [...selected] });
      refreshGuildView(guildId);
      toast(`已更新 ${name} 的身分組`);
      close();
    } catch (e) {
      toast(`更新身分組失敗：${e.message}`, "error");
      saveBtn.disabled = false;
    }
  };
}

async function openProfileEditor() {
  const me = state.me;
  let app = null;
  try {
    app = await api("GET", "/applications/@me");
    state.application = app;
  } catch (e) {
    toast(`無法讀取應用程式資料：${e.message}`, "warn");
  }

  let newAvatar; // undefined = unchanged, null = remove, string = data URI
  let newBanner;
  const avatarImg = h("img", { class: "preview-avatar", src: avatarUrl(me, 128), alt: "" });
  const bannerBox = h("div", { class: "preview-banner", style: bannerUrl(me) ? `background-image:url('${bannerUrl(me)}')` : "" });
  const nameInput = h("input", { type: "text", value: me.username, maxlength: 32 });
  const bio = h("textarea", { maxlength: 400, placeholder: "介紹一下這個機器人…（支援 Discord Markdown）" }, app?.description || "");
  const counter = h("div", { class: "counter" }, `${bio.value.length}/400`);
  bio.addEventListener("input", () => (counter.textContent = `${bio.value.length}/400`));

  const pick = (onData) => {
    const fi = h("input", { type: "file", accept: "image/png,image/jpeg,image/gif,image/webp" });
    fi.onchange = () => {
      const f = fi.files[0];
      if (!f) return;
      if (f.size > 8 * 1024 * 1024) return toast("圖片不能超過 8MB", "warn");
      const r = new FileReader();
      r.onload = () => onData(r.result);
      r.readAsDataURL(f);
    };
    fi.click();
  };

  const saveBtn = h("button", { class: "btn primary" }, "儲存變更");
  const close = openModal(
    h("h2", {}, "個人資料設定"),
    h("p", { class: "muted small" }, "「自我介紹」就是機器人個人檔案上的 About Me（Developer Portal 中的 Application Description）。"),
    h("label", {}, "頭像"),
    h(
      "div",
      { class: "row" },
      avatarImg,
      h(
        "button",
        {
          class: "btn",
          onclick: () =>
            pick((d) => {
              newAvatar = d;
              avatarImg.src = d;
            }),
        },
        "上傳頭像",
      ),
      h(
        "button",
        {
          class: "btn",
          onclick: () => {
            newAvatar = null;
            avatarImg.src = avatarUrl({ ...me, avatar: null });
          },
        },
        "移除",
      ),
    ),
    h("label", {}, "橫幅"),
    bannerBox,
    h(
      "div",
      { class: "row", style: "margin-top:8px" },
      h(
        "button",
        {
          class: "btn",
          onclick: () =>
            pick((d) => {
              newBanner = d;
              bannerBox.style.backgroundImage = `url('${d}')`;
            }),
        },
        "上傳橫幅",
      ),
      h(
        "button",
        {
          class: "btn",
          onclick: () => {
            newBanner = null;
            bannerBox.style.backgroundImage = "";
          },
        },
        "移除",
      ),
    ),
    h("label", {}, "使用者名稱"),
    nameInput,
    h("div", { class: "muted small", style: "margin-top:4px" }, "Discord 限制機器人每小時最多改名 2 次。"),
    h("label", {}, "自我介紹（About Me）"),
    bio,
    counter,
    h("div", { class: "actions" }, h("button", { class: "btn", onclick: () => close() }, "取消"), saveBtn),
  );

  saveBtn.onclick = async () => {
    saveBtn.disabled = true;
    const errors = [];
    const userPatch = {};
    if (nameInput.value.trim() && nameInput.value.trim() !== me.username) userPatch.username = nameInput.value.trim();
    if (newAvatar !== undefined) userPatch.avatar = newAvatar;
    if (newBanner !== undefined) userPatch.banner = newBanner;
    if (Object.keys(userPatch).length) {
      try {
        state.me = cacheUser(await api("PATCH", "/users/@me", userPatch));
      } catch (e) {
        errors.push(`個人檔案：${e.message}`);
      }
    }
    if (app && bio.value !== (app.description || "")) {
      try {
        state.application = await api("PATCH", "/applications/@me", { description: bio.value });
      } catch (e) {
        errors.push(`自我介紹：${e.message}`);
      }
    }
    saveBtn.disabled = false;
    renderUserPanel();
    if (errors.length) errors.forEach((m) => toast(m, "error", 8000));
    else {
      toast("已儲存個人資料");
      close();
    }
  };
}

/* ---------------- login / logout ---------------- */

function storedToken() {
  try {
    return sessionStorage.getItem("calou.token") || localStorage.getItem("calou.token");
  } catch {
    return null;
  }
}

async function login(token, remember) {
  token = token.trim().replace(/^Bot\s+/i, "");
  state.token = token;
  const me = await api("GET", "/users/@me");
  if (!me.bot) throw new Error("這不是 Bot Token");
  try {
    if (remember) localStorage.setItem("calou.token", token);
    else sessionStorage.setItem("calou.token", token);
  } catch {
    /* storage unavailable — stay logged in for this page only */
  }
  state.me = cacheUser(me);
  loadDms();

  $("#login").classList.add("hidden");
  $("#app").classList.remove("hidden");
  renderUserPanel();
  selectGuild(null);

  state.gateway = new Gateway(token, state.intents, {
    dispatch: onDispatch,
    state: setConnState,
    fatal: (code, msg) => {
      toast(`Gateway 錯誤 ${code}：${msg}`, "error", 10000);
      if (code === 4004) logout();
    },
    intentsReduced: () => {
      state.intents = state.gateway.intents;
      toast("此機器人未開啟特權 Intent（Members / Presence / Message Content），已改用受限模式。請到 Developer Portal 開啟以使用完整功能。", "warn", 12000);
    },
  });
  state.gateway.connect();

  if ("Notification" in window && Notification.permission === "default") Notification.requestPermission().catch(() => {});
}

function logout() {
  state.gateway?.disconnect();
  try {
    sessionStorage.removeItem("calou.token");
    localStorage.removeItem("calou.token");
  } catch {
    /* ignore */
  }
  location.reload();
}

/* ---------------- wiring ---------------- */

$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = $("#login-btn");
  btn.disabled = true;
  $("#login-error").textContent = "";
  try {
    await login($("#token-input").value, $("#remember").checked);
  } catch (err) {
    state.token = null;
    $("#login-error").textContent = err.status === 401 ? "Token 無效" : `登入失敗：${err.message}`;
  } finally {
    btn.disabled = false;
  }
});

$("#composer").addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage();
});

$("#message-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    sendMessage();
  }
});

$("#message-input").addEventListener("input", () => {
  autoGrow();
  const now = Date.now();
  const id = state.current.channelId;
  if (id && now - state.lastTypingSent > 8000) {
    state.lastTypingSent = now;
    api("POST", `/channels/${id}/typing`).catch(() => {});
  }
});

$("#file-input").addEventListener("change", (e) => {
  for (const f of e.target.files) {
    if (f.size > 10 * 1024 * 1024) toast(`${f.name} 超過 10MB 上限`, "warn");
    else state.pendingFiles.push(f);
  }
  e.target.value = "";
  renderFiles();
});

// Stay pinned to the newest message while images (or other media) finish loading.
let stickToBottom = true;
$("#messages").addEventListener("scroll", (e) => {
  const box = e.currentTarget;
  stickToBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 120;
});
$("#messages").addEventListener(
  "load",
  (e) => {
    const box = $("#messages");
    if (stickToBottom && e.target.tagName === "IMG") box.scrollTop = box.scrollHeight;
  },
  true,
);

$("#messages").addEventListener("scroll", async (e) => {
  const box = e.currentTarget;
  if (box.scrollTop > 80) return;
  const channelId = state.current.channelId;
  const bucket = state.messages.get(channelId);
  if (!bucket?.hasMore || bucket.loading || !bucket.list.length) return;
  const oldest = bucket.list.find((m) => !m.pending);
  const prevHeight = box.scrollHeight;
  const n = await loadMessages(channelId, oldest.id);
  if (state.current.channelId !== channelId) return;
  renderMessages();
  if (n) box.scrollTop = box.scrollHeight - prevHeight;
});

$("#menu-toggle").addEventListener("click", (e) => {
  e.stopPropagation();
  $("#app").classList.toggle("show-nav");
});
$("#chat").addEventListener("click", () => $("#app").classList.remove("show-nav"));
$("#members-toggle").addEventListener("click", () => {
  const app = $("#app");
  if (matchMedia("(max-width: 1100px)").matches) app.classList.toggle("show-members");
  else if (state.current.guildId) app.classList.toggle("no-members");
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && state.current.channelId) {
    state.unread.delete(state.current.channelId);
    renderGuilds();
    if (state.messages.has(state.current.channelId)) renderMessages();
  }
});

// auto-login
{
  const saved = storedToken();
  if (saved) {
    $("#token-input").value = saved;
    let remembered = false;
    try {
      remembered = !!localStorage.getItem("calou.token");
    } catch {
      /* ignore */
    }
    login(saved, remembered).catch((err) => {
      $("#login-error").textContent = `自動登入失敗：${err.message}`;
      state.token = null;
    });
  }
}
