import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const port = Number(process.env.PORT || 3000);
const apiOrigin = (process.env.VITE_API_URL || "").replace(/\/+$/, "");
const distDir = join(process.cwd(), "apps/web/dist");
const seoConfig = JSON.parse(readFileSync(join(process.cwd(), "apps/web/src/app/seoConfig.json"), "utf8"));
const siteOrigin = "https://nika.is-a.bot";

function withRouteMetadata(html, pathname) {
  const route = pathname.replace(/\/+$/, "") || "/";
  const entry = seoConfig[route] || {
    title: "Page not found — NikaBot",
    description: "This NikaBot page could not be found.",
    robots: "noindex,follow"
  };
  const escapeHtml = (value) => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const title = escapeHtml(entry.title);
  const description = escapeHtml(entry.description);
  const canonical = siteOrigin + (route === "/" ? "/" : route);
  const image = siteOrigin + "/logo.png";
  const type = route.startsWith("/blog/") ? "article" : "website";
  const organization = {
    "@type": "Organization",
    name: "NikaBot",
    url: siteOrigin,
    logo: { "@type": "ImageObject", url: image }
  };
  const website = {
    "@type": "WebSite",
    name: "NikaBot",
    url: siteOrigin,
    publisher: organization
  };
  const schema = route.startsWith("/blog/")
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: entry.title,
        description: entry.description,
        author: { "@type": "Person", name: "Sandipeyy", url: "https://sandipgg.is-a.dev/" },
        publisher: organization,
        mainEntityOfPage: canonical,
        image,
        datePublished: "2026-12-07",
        dateModified: "2026-12-07"
      }
    : route === "/"
      ? { "@context": "https://schema.org", "@graph": [organization, website, { "@type": "WebPage", name: entry.title, description: entry.description, url: canonical, isPartOf: website }] }
      : {
          "@context": "https://schema.org",
          "@type": route === "/blog" ? "Blog" : "WebPage",
          name: entry.title,
          description: entry.description,
          url: canonical,
          isPartOf: website,
          publisher: organization
        };
  const tags = [
    "<title>" + title + "</title>",
    '<meta name="description" content="' + description + '">',
    '<meta name="robots" content="' + (entry.robots || "index,follow,max-image-preview:large") + '">',
    '<link rel="canonical" href="' + canonical + '">',
    '<meta property="og:type" content="' + type + '">',
    '<meta property="og:site_name" content="NikaBot">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:url" content="' + canonical + '">',
    '<meta property="og:image" content="' + image + '">',
    '<meta property="og:image:alt" content="NikaBot logo">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="' + image + '">',
    '<meta name="twitter:title" content="' + title + '">',
    '<meta name="twitter:description" content="' + description + '">',
    '<script type="application/ld+json" id="nika-page-schema">' + JSON.stringify(schema).replace(/</g, "\\u003c") + '</script>'
  ].join("\n    ");
  const cleaned = html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta[^>]+name="description"[^>]*>/i, "")
    .replace(/<meta[^>]+name="robots"[^>]*>/i, "")
    .replace(/<link[^>]+rel="canonical"[^>]*>/i, "")
    .replace(/<meta[^>]+property="og:[^"]+"[^>]*>/gi, "")
    .replace(/<meta[^>]+name="twitter:[^"]+"[^>]*>/gi, "")
    .replace(/<script[^>]+id="nika-page-schema"[^>]*>[\s\S]*?<\/script>/i, "");
  return cleaned.replace("</head>", tags + "\n  </head>");
}


const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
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
  if (resolvedPath.endsWith("index.html")) {
    response.end(withRouteMetadata(readFileSync(resolvedPath, "utf8"), url.pathname));
    return;
  }
  createReadStream(resolvedPath).pipe(response);
}).listen(port, "0.0.0.0", () => {
  console.log("NikaBot website listening on port " + port);
});
