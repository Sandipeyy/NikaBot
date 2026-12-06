import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const port = Number(process.env.PORT || 3000);
const apiOrigin = (process.env.VITE_API_URL || "").replace(/\/+$/, "");
const distDir = join(process.cwd(), "apps/web/dist");

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

async function proxy(request, response, pathname) {
  if (!apiOrigin) {
    response.writeHead(503, { "content-type": "text/plain; charset=utf-8" });
    response.end("Authentication service is not configured.");
    return;
  }

  const target = new URL(pathname + (request.url.includes("?") ? request.url.slice(request.url.indexOf("?")) : ""), apiOrigin);
  const headers = { ...request.headers, host: new URL(apiOrigin).host };
  delete headers["content-length"];
  const incomingCookies = request.headers.cookie || "";
  console.info(`[auth-proxy] ${pathname} incoming session=${incomingCookies.includes("nika_session=")} oauthState=${incomingCookies.includes("nika_oauth_state=")}`);

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      redirect: "manual",
      body: request.method === "GET" || request.method === "HEAD" ? undefined : request,
      duplex: request.method === "GET" || request.method === "HEAD" ? undefined : "half",
    });
    const responseHeaders = {};
    upstream.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (lowerKey !== "content-encoding" && lowerKey !== "content-length" && lowerKey !== "set-cookie") {
        responseHeaders[key] = value;
      }
    });
    const cookies = typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : (upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie")] : []);
    if (cookies.length) responseHeaders["set-cookie"] = cookies;
    const cookieNames = cookies.map((cookie) => cookie.split("=", 1)[0]).join(",") || "none";
    console.info(`[auth-proxy] ${pathname} upstream=${upstream.status} setCookies=${cookieNames}`);
    response.writeHead(upstream.status, responseHeaders);
    if (!upstream.body) {
      response.end();
      return;
    }
    for await (const chunk of upstream.body) response.write(chunk);
    response.end();
  } catch {
    if (!response.headersSent) response.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
    response.end("Authentication service is temporarily unavailable.");
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url || "/", "http://localhost");

  if (url.pathname === "/auth/discord" && request.method === "GET") {
    await proxy(request, response, "/auth/discord");
    return;
  }

  if (url.pathname === "/auth/callback" && request.method === "GET") {
    await proxy(request, response, "/auth/callback");
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    await proxy(request, response, url.pathname);
    return;
  }

  if (url.pathname === "/" && request.method === "GET" &&
      (url.searchParams.has("code") || url.searchParams.has("error"))) {
    await proxy(request, response, "/auth/callback");
    return;
  }

  const requestedPath = normalize(decodeURIComponent(url.pathname)).replace(/^([.][.][/\\])+/, "");
  const filePath = join(distDir, requestedPath === "/" ? "index.html" : requestedPath);
  const safePath = filePath.startsWith(distDir) ? filePath : join(distDir, "index.html");
  const resolvedPath = existsSync(safePath) && statSync(safePath).isFile()
    ? safePath
    : join(distDir, "index.html");

  if (!existsSync(resolvedPath)) {
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    response.end("Website build not found. Check the Render build command.");
    return;
  }

  response.writeHead(200, {
    "content-type": mimeTypes[extname(resolvedPath)] || "application/octet-stream",
    "cache-control": resolvedPath.endsWith("index.html") ? "no-cache" : "public, max-age=3600",
  });
  createReadStream(resolvedPath).pipe(response);
}).listen(port, "0.0.0.0", () => {
  console.log("NikaBot website listening on port " + port);
});
