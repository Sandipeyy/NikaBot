interface StatusStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

export interface Env {
  APP_NAME?: string;
  STATUS_INGEST_TOKEN?: string;
  STATUS_KV?: StatusStore;
}

type StoredHeartbeat = {
  state: "operational";
  checkedAt: string;
};

const headers = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
};

const publicHeaders = {
  ...headers,
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
};

async function matchesSecret(received: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [left, right] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(received)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const a = new Uint8Array(left);
  const b = new Uint8Array(right);
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a[index] ^ b[index];
  }
  return difference === 0;
}

async function readHeartbeat(store?: StatusStore): Promise<StoredHeartbeat | null> {
  if (!store) return null;
  const raw = await store.get("bot:heartbeat");
  if (!raw) return null;

  try {
    const value = JSON.parse(raw) as StoredHeartbeat;
    const checked = Date.parse(value.checkedAt);
    if (value.state !== "operational" || !Number.isFinite(checked)) return null;
    if (Date.now() - checked > 90_000 || checked > Date.now() + 30_000) return null;
    return value;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: publicHeaders });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return Response.json(
        { ok: true, service: env.APP_NAME ?? "NikaBot API", status: "available" },
        { headers },
      );
    }

    if (request.method === "GET" && url.pathname === "/status") {
      const now = new Date().toISOString();
      const heartbeat = await readHeartbeat(env.STATUS_KV);
      return Response.json(
        {
          checkedAt: now,
          services: [
            {
              id: "bot",
              name: "NikaBot",
              state: heartbeat ? "operational" : "unknown",
              checkedAt: heartbeat?.checkedAt ?? null,
            },
            {
              id: "api",
              name: "Website API",
              state: "operational",
              checkedAt: now,
            },
          ],
        },
        { headers: publicHeaders },
      );
    }

    if (request.method === "POST" && url.pathname === "/internal/heartbeat") {
      if (!env.STATUS_KV || !env.STATUS_INGEST_TOKEN) {
        return Response.json({ error: "Status storage is not configured." }, { status: 503, headers });
      }

      const authorization = request.headers.get("authorization") ?? "";
      const supplied = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      if (!supplied || !(await matchesSecret(supplied, env.STATUS_INGEST_TOKEN))) {
        return Response.json({ error: "Unauthorized" }, { status: 401, headers });
      }

      const contentLength = Number(request.headers.get("content-length") ?? "0");
      if (contentLength > 1024) {
        return Response.json({ error: "Payload too large" }, { status: 413, headers });
      }

      let body: { state?: string };
      try {
        body = await request.json() as { state?: string };
      } catch {
        return Response.json({ error: "Invalid JSON" }, { status: 400, headers });
      }

      if (body.state !== "operational") {
        return Response.json({ error: "Invalid heartbeat" }, { status: 400, headers });
      }

      const heartbeat: StoredHeartbeat = {
        state: "operational",
        checkedAt: new Date().toISOString(),
      };
      await env.STATUS_KV.put("bot:heartbeat", JSON.stringify(heartbeat), {
        expirationTtl: 86400,
      });
      return Response.json({ accepted: true }, { headers });
    }

    return Response.json({ error: "Not found" }, { status: 404, headers });
  },
};
