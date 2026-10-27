// Cloudflare Worker: serves the web client and proxies Discord.
//   /api/*    -> https://discord.com/api/v10/*   (REST, browser cannot call it directly because of CORS)
//   /gateway  -> wss://gateway.discord.gg         (WebSocket relay)
// The bot token is never stored here; the browser sends it on every request.

const DISCORD_API = "https://discord.com/api/v10";
const DEFAULT_GATEWAY = "https://gateway.discord.gg";

// Request headers forwarded to Discord.
const FORWARD_REQ_HEADERS = ["authorization", "content-type", "x-audit-log-reason"];
// Response headers returned to the browser (rate-limit info is useful to the client).
const FORWARD_RES_HEADERS = [
  "content-type",
  "retry-after",
  "x-ratelimit-limit",
  "x-ratelimit-remaining",
  "x-ratelimit-reset",
  "x-ratelimit-reset-after",
  "x-ratelimit-bucket",
  "x-ratelimit-global",
  "x-ratelimit-scope",
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/gateway") return proxyGateway(request, url);
    if (url.pathname.startsWith("/api/")) return proxyRest(request, url);

    return env.ASSETS.fetch(request);
  },
};

async function proxyRest(request, url) {
  const path = url.pathname.slice("/api".length);
  // Only allow a plain path; no protocol-relative or traversal tricks.
  if (!/^\/[A-Za-z0-9@_\-./]*$/.test(path) || path.includes("..")) {
    return json({ message: "Invalid path" }, 400);
  }

  const auth = request.headers.get("authorization") || "";
  if (!/^Bot [A-Za-z0-9._\-]+$/.test(auth)) {
    return json({ message: "Missing or malformed bot token (expected 'Bot <token>')" }, 401);
  }

  const headers = new Headers({ "User-Agent": "DiscordBot (https://github.com/ChouHouse/Calou__Discord_Bot_GUI, 1.0)" });
  for (const h of FORWARD_REQ_HEADERS) {
    const v = request.headers.get(h);
    if (v) headers.set(h, v);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(DISCORD_API + path + url.search, {
    method: request.method,
    headers,
    body: hasBody ? request.body : undefined,
  });

  const resHeaders = new Headers({ "Cache-Control": "no-store" });
  for (const h of FORWARD_RES_HEADERS) {
    const v = upstream.headers.get(h);
    if (v) resHeaders.set(h, v);
  }
  return new Response(upstream.body, { status: upstream.status, headers: resHeaders });
}

async function proxyGateway(request, url) {
  if ((request.headers.get("upgrade") || "").toLowerCase() !== "websocket") {
    return json({ message: "Expected WebSocket upgrade" }, 426);
  }

  // Resuming uses the resume_gateway_url Discord handed out in READY; only accept Discord hosts.
  let base = DEFAULT_GATEWAY;
  const resume = url.searchParams.get("resume");
  if (resume) {
    let host;
    try {
      host = new URL(resume).hostname;
    } catch {
      return json({ message: "Invalid resume url" }, 400);
    }
    if (host !== "discord.gg" && !host.endsWith(".discord.gg")) {
      return json({ message: "Resume host not allowed" }, 400);
    }
    base = "https://" + host;
  }

  const upstreamRes = await fetch(base + "/?v=10&encoding=json", {
    headers: { Upgrade: "websocket" },
  });
  const upstream = upstreamRes.webSocket;
  if (!upstream) return json({ message: "Could not reach Discord gateway" }, 502);

  const [client, server] = Object.values(new WebSocketPair());
  upstream.accept();
  server.accept();

  server.addEventListener("message", (e) => safe(() => upstream.send(e.data)));
  upstream.addEventListener("message", (e) => safe(() => server.send(e.data)));
  server.addEventListener("close", (e) => safe(() => upstream.close(closeCode(e.code), e.reason)));
  upstream.addEventListener("close", (e) => safe(() => server.close(closeCode(e.code), e.reason)));
  server.addEventListener("error", () => safe(() => upstream.close(1011, "client error")));
  upstream.addEventListener("error", () => safe(() => server.close(1011, "upstream error")));

  return new Response(null, { status: 101, webSocket: client });
}

// Reserved codes (1005, 1006, ...) cannot be sent with close(); map them to a normal one.
function closeCode(code) {
  return code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000;
}

function safe(fn) {
  try {
    fn();
  } catch {
    // socket already closed
  }
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
