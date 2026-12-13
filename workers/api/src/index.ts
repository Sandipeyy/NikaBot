interface StatusStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface Database {
  prepare(query: string): {
    bind(...values: unknown[]): {
      first<T = Record<string, unknown>>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
}

interface Env {
  APP_NAME?: string;
  APP_ORIGIN: string;
  DISCORD_CLIENT_ID: string;
  DISCORD_CLIENT_SECRET: string;
  DISCORD_REDIRECT_URI: string;
  SESSION_SECRET: string;
  DB: Database;
  STATUS_INGEST_TOKEN?: string;
  STATUS_KV?: StatusStore;
  BOT_SETTINGS_URL?: string;
  BOT_SETTINGS_TOKEN?: string;
}

type Session = {
  user_id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  access_token: string;
  expires_at: number;
};

type StoredHeartbeat = {
  state: "operational";
  checkedAt: string;
  guildIds: string[];
};

const baseHeaders = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

function apiResponse(data: unknown, env: Env, status = 200): Response {
  return Response.json(data, {
    status,
    headers: {
      ...baseHeaders,
      "access-control-allow-origin": env.APP_ORIGIN,
      "access-control-allow-credentials": "true",
      vary: "Origin",
    },
  });
}

function cookieValue(request: Request, name: string): string | null {
  const cookies = request.headers.get("cookie") ?? "";
  const item = cookies.split(";").map((part) => part.trim()).find((part) => part.startsWith(name + "="));
  return item ? decodeURIComponent(item.slice(name.length + 1)) : null;
}

function makeCookie(name: string, value: string, maxAge: number): string {
  return `${name}=${encodeURIComponent(value)}; HttpOnly; Secure; SameSite=None; Path=/; Max-Age=${maxAge}`;
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function digest(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}



function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(value: string): Uint8Array {
  const bytes = new Uint8Array(value.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function tokenKey(secret: string): Promise<CryptoKey> {
  const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}

async function encryptToken(value: string, secret: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await tokenKey(secret);
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(value),
  );
  return toHex(iv) + ":" + toHex(new Uint8Array(encrypted));
}

async function decryptToken(value: string, secret: string): Promise<string> {
  const [ivHex, encryptedHex] = value.split(":");
  if (!ivHex || !encryptedHex) throw new Error("Invalid stored token.");
  const key = await tokenKey(secret);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromHex(ivHex) },
    key,
    fromHex(encryptedHex),
  );
  return new TextDecoder().decode(decrypted);
}

async function matchesSecret(received: string, expected: string): Promise<boolean> {
  const [left, right] = await Promise.all([digest(received), digest(expected)]);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function sessionFor(request: Request, env: Env): Promise<Session | null> {
  const token = cookieValue(request, "nika_session");
  if (!token) return null;
  const key = await digest(env.SESSION_SECRET + ":" + token);
  return env.DB.prepare(
    "SELECT user_id, username, global_name, avatar, access_token, expires_at FROM sessions WHERE session_hash = ? AND expires_at > ?",
  ).bind(key, Date.now()).first<Session>();
}

async function readHeartbeat(store?: StatusStore): Promise<StoredHeartbeat | null> {
  if (!store) return null;
  const raw = await store.get("bot:heartbeat");
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as StoredHeartbeat;
    const checked = Date.parse(value.checkedAt);
    if (value.state !== "operational" || !Number.isFinite(checked)) return null;
    if (Date.now() - checked > 180_000 || checked > Date.now() + 30_000) return null;
    return value;
  } catch {
    return null;
  }
}

async function discordRequest<T>(path: string, accessToken: string): Promise<T> {
  const response = await fetch("https://discord.com/api/v10" + path, {
    headers: { authorization: "Bearer " + accessToken },
  });
  if (!response.ok) throw new Error("Discord API request failed.");
  return response.json() as Promise<T>;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      if (request.headers.get("origin") !== env.APP_ORIGIN) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": env.APP_ORIGIN,
          "access-control-allow-credentials": "true",
          "access-control-allow-methods": "GET, POST, PUT, OPTIONS",
          "access-control-allow-headers": "content-type",
          vary: "Origin",
        },
      });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return apiResponse({ ok: true, service: env.APP_NAME ?? "NikaBot API", status: "available" }, env);
    }

    if (request.method === "GET" && url.pathname === "/status") {
      const now = new Date().toISOString();
      const heartbeat = await readHeartbeat(env.STATUS_KV);
      return Response.json({
        checkedAt: now,
        services: [
          { id: "bot", name: "NikaBot", state: heartbeat ? "operational" : "unknown", checkedAt: heartbeat?.checkedAt ?? null },
          { id: "api", name: "Website API", state: "operational", checkedAt: now },
        ],
      }, { headers: { ...baseHeaders, "access-control-allow-origin": env.APP_ORIGIN } });
    }

    if (request.method === "GET" && url.pathname === "/auth/discord") {
      const state = randomToken();
      const verifier = randomToken();
      const digestBytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
      const challenge = btoa(String.fromCharCode(...new Uint8Array(digestBytes)))
        .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      await env.DB.prepare("INSERT INTO oauth_states (state, verifier, expires_at) VALUES (?, ?, ?)")
        .bind(state, verifier, Date.now() + 600_000).run();
      const redirect = new URL("https://discord.com/oauth2/authorize");
      redirect.searchParams.set("client_id", env.DISCORD_CLIENT_ID);
      redirect.searchParams.set("redirect_uri", env.DISCORD_REDIRECT_URI);
      redirect.searchParams.set("response_type", "code");
      redirect.searchParams.set("scope", "identify guilds");
      redirect.searchParams.set("state", state);
      redirect.searchParams.set("code_challenge", challenge);
      redirect.searchParams.set("code_challenge_method", "S256");
      return new Response(null, {
        status: 302,
        headers: {
          location: redirect.toString(),
          "set-cookie": makeCookie("nika_oauth_state", state, 600),
          "cache-control": "no-store",
        },
      });
    }

    if (request.method === "GET" && url.pathname === "/auth/callback") {
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const stateCookie = cookieValue(request, "nika_oauth_state");
      if (!code || !state || !stateCookie || state !== stateCookie) {
        return new Response("Invalid sign-in request.", { status: 400 });
      }
      const saved = await env.DB.prepare(
        "SELECT verifier FROM oauth_states WHERE state = ? AND expires_at > ?",
      ).bind(state, Date.now()).first<{ verifier: string }>();
      await env.DB.prepare("DELETE FROM oauth_states WHERE state = ?").bind(state).run();
      if (!saved) return new Response("Sign-in request expired. Please try again.", { status: 400 });

      const tokenResponse = await fetch("https://discord.com/api/v10/oauth2/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: env.DISCORD_CLIENT_ID,
          client_secret: env.DISCORD_CLIENT_SECRET,
          grant_type: "authorization_code",
          code,
          redirect_uri: env.DISCORD_REDIRECT_URI,
          code_verifier: saved.verifier,
        }),
      });
      if (!tokenResponse.ok) return new Response("Discord sign-in failed. Please try again.", { status: 502 });
      const tokenData = await tokenResponse.json() as { access_token: string; expires_in: number };
      const profile = await discordRequest<{
        id: string; username: string; global_name: string | null; avatar: string | null;
      }>("/users/@me", tokenData.access_token);

      const sessionToken = randomToken();
      const expiresAt = Date.now() + Math.min(tokenData.expires_in, 604800) * 1000;
      const sessionHash = await digest(env.SESSION_SECRET + ":" + sessionToken);
      const encryptedAccessToken = await encryptToken(tokenData.access_token, env.SESSION_SECRET);
      await env.DB.prepare(
        "INSERT INTO sessions (session_hash, user_id, username, global_name, avatar, access_token, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
      ).bind(sessionHash, profile.id, profile.username, profile.global_name, profile.avatar, encryptedAccessToken, expiresAt).run();

      const headers = new Headers({ location: env.APP_ORIGIN + "/dashboard", "cache-control": "no-store" });
      headers.append("set-cookie", makeCookie("nika_session", sessionToken, Math.floor((expiresAt - Date.now()) / 1000)));
      headers.append("set-cookie", makeCookie("nika_oauth_state", "", 0));
      return new Response(null, { status: 302, headers });
    }

    if (request.method === "GET" && url.pathname === "/api/me") {
      const session = await sessionFor(request, env);
      if (!session) return apiResponse({ authenticated: false }, env, 401);
      return apiResponse({
        authenticated: true,
        user: { id: session.user_id, username: session.username, globalName: session.global_name, avatar: session.avatar },
      }, env);
    }

    if (request.method === "GET" && url.pathname === "/api/guilds") {
      const session = await sessionFor(request, env);
      if (!session) return apiResponse({ error: "Sign in to continue." }, env, 401);
      try {
        const guilds = await discordRequest<Array<{
          id: string; name: string; icon: string | null; owner: boolean; permissions: string;
        }>>("/users/@me/guilds", await decryptToken(session.access_token, env.SESSION_SECRET));
        const manageable = guilds.filter((guild) => {
          const permissions = BigInt(guild.permissions);
          return guild.owner || (permissions & 0x8n) === 0x8n || (permissions & 0x20n) === 0x20n;
        });
        const heartbeat = await readHeartbeat(env.STATUS_KV);
        const botGuilds = new Set(heartbeat?.guildIds ?? []);
        return apiResponse({
          guilds: manageable.map((guild) => ({
            id: guild.id, name: guild.name, icon: guild.icon, owner: guild.owner,
            botPresent: heartbeat ? botGuilds.has(guild.id) : null,
          })),
        }, env);
      } catch {
        return apiResponse({ error: "Couldn't load your Discord servers. Please sign in again." }, env, 502);
      }
    }

    const settingsRoute = url.pathname.match(/^\/api\/guilds\/(\d{17,20})\/settings$/);
    if (settingsRoute && (request.method === "GET" || request.method === "PUT")) {
      const session = await sessionFor(request, env);
      if (!session) return apiResponse({ error: "Sign in to continue." }, env, 401);
      if (!env.BOT_SETTINGS_URL || !env.BOT_SETTINGS_TOKEN) {
        return apiResponse({ error: "Server settings are not connected yet." }, env, 503);
      }
      if (request.method === "PUT" && request.headers.get("origin") !== env.APP_ORIGIN) {
        return apiResponse({ error: "Forbidden" }, env, 403);
      }

      const guildId = settingsRoute[1];
      try {
        const accessToken = await decryptToken(session.access_token, env.SESSION_SECRET);
        const guilds = await discordRequest<Array<{ id: string; owner: boolean; permissions: string }>>(
          "/users/@me/guilds", accessToken,
        );
        const guild = guilds.find((item) => item.id === guildId);
        if (!guild) return apiResponse({ error: "You don't have access to this server." }, env, 403);
        const permissions = BigInt(guild.permissions);
        const canManage = guild.owner || (permissions & 0x8n) === 0x8n || (permissions & 0x20n) === 0x20n;
        if (!canManage) return apiResponse({ error: "Manage Server permission is required." }, env, 403);

        let payload: string | undefined;
        if (request.method === "PUT") {
          let body: unknown;
          try { body = await request.json(); } catch {
            return apiResponse({ error: "Invalid JSON." }, env, 400);
          }
          payload = JSON.stringify(body);
          if (payload.length > 12000 || !body || typeof body !== "object" || Array.isArray(body)) {
            return apiResponse({ error: "Invalid settings payload." }, env, 400);
          }
        }

        const endpoint = env.BOT_SETTINGS_URL.replace(/\/+$/, "") +
          "/internal/guilds/" + guildId + "/settings";
        const botResponse = await fetch(endpoint, {
          method: request.method,
          headers: {
            authorization: "Bearer " + env.BOT_SETTINGS_TOKEN,
            ...(payload ? { "content-type": "application/json" } : {}),
          },
          body: payload,
        });
        const responseText = await botResponse.text();
        let responseBody: unknown;
        try {
          responseBody = JSON.parse(responseText);
        } catch {
          return apiResponse(
            { error: "The bot settings service returned an unreadable response. Check that the bot service is running the dashboard API update." },
            env,
            502,
          );
        }
        if (!responseBody || typeof responseBody !== "object" || Array.isArray(responseBody)) {
          return apiResponse({ error: "The bot settings service returned an invalid response." }, env, 502);
        }
        return apiResponse(responseBody, env, botResponse.status);
      } catch {
        return apiResponse({ error: "Couldn't reach the bot or verify your Discord permissions." }, env, 502);
      }
    }

    if (request.method === "POST" && url.pathname === "/api/logout") {
      if (request.headers.get("origin") !== env.APP_ORIGIN) return apiResponse({ error: "Forbidden" }, env, 403);
      const token = cookieValue(request, "nika_session");
      if (token) {
        const key = await digest(env.SESSION_SECRET + ":" + token);
        await env.DB.prepare("DELETE FROM sessions WHERE session_hash = ?").bind(key).run();
      }
      return new Response(null, {
        status: 204,
        headers: {
          "set-cookie": makeCookie("nika_session", "", 0),
          "access-control-allow-origin": env.APP_ORIGIN,
          "access-control-allow-credentials": "true",
          "cache-control": "no-store",
        },
      });
    }

    if (request.method === "POST" && url.pathname === "/internal/heartbeat") {
      if (!env.STATUS_KV || !env.STATUS_INGEST_TOKEN) return apiResponse({ error: "Status storage is not configured." }, env, 503);
      const authorization = request.headers.get("authorization") ?? "";
      const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      if (!supplied || !(await matchesSecret(supplied, env.STATUS_INGEST_TOKEN))) {
        return apiResponse({ error: "Unauthorized" }, env, 401);
      }
      let body: { state?: string; guild_ids?: string[] };
      try {
        body = await request.json() as { state?: string; guild_ids?: string[] };
      } catch {
        return apiResponse({ error: "Invalid JSON" }, env, 400);
      }
      if (body.state !== "operational" || !Array.isArray(body.guild_ids) ||
          body.guild_ids.length > 5000 ||
          body.guild_ids.some((id) => typeof id !== "string" || !/^\d{17,20}$/.test(id))) {
        return apiResponse({ error: "Invalid heartbeat" }, env, 400);
      }
      const heartbeat: StoredHeartbeat = {
        state: "operational",
        checkedAt: new Date().toISOString(),
        guildIds: body.guild_ids,
      };
      await env.STATUS_KV.put("bot:heartbeat", JSON.stringify(heartbeat), { expirationTtl: 86400 });
      return apiResponse({ accepted: true }, env);
    }

    return apiResponse({ error: "Not found" }, env, 404);
  },
};
