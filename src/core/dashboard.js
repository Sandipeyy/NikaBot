'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createAnalyticsRepository } = require('../database/repositories/analytics.repository');

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ''));
  const b = Buffer.from(String(right || ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function createRateLimiter({ limit, windowMs, maxKeys = 5000 }) {
  const buckets = new Map();
  return function check(key, now = Date.now()) {
    const current = buckets.get(key);
    if (!current || now - current.startedAt >= windowMs) {
      buckets.set(key, { startedAt: now, count: 1 });
      if (buckets.size > maxKeys) {
        for (const [entry, bucket] of buckets) {
          if (now - bucket.startedAt >= windowMs) buckets.delete(entry);
        }
        while (buckets.size > maxKeys * 0.75) {
          const oldest = buckets.keys().next().value;
          if (oldest === undefined) break;
          buckets.delete(oldest);
        }
      }
      return { allowed: true, retryAfter: 0 };
    }
    if (current.count >= limit) {
      return {
        allowed: false,
        retryAfter: Math.max(1, Math.ceil((windowMs - (now - current.startedAt)) / 1000)),
      };
    }
    current.count += 1;
    return { allowed: true, retryAfter: 0 };
  };
}

function securityHeaders(extra = {}) {
  return {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    ...extra,
  };
}

function send(res, status, body, extraHeaders = {}) {
  res.writeHead(status, securityHeaders({
    'Content-Type': 'application/json; charset=utf-8',
    ...extraHeaders,
  }));
  res.end(JSON.stringify(body));
}

function createDashboardServer(client, config) {
  if (!config.dashboardToken || !config.dashboardPort) return null;

  const htmlPath = path.join(__dirname, '..', '..', 'dashboard', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const repository = createAnalyticsRepository(client.db);
  const apiLimiter = createRateLimiter({ limit: 90, windowMs: 60_000 });
  const authLimiter = createRateLimiter({ limit: 8, windowMs: 60_000 });

  const server = http.createServer((req, res) => {
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      return send(res, 400, { error: 'Invalid request.' });
    }

    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      const nonce = crypto.randomBytes(18).toString('base64');
      const page = html
        .replace('<style>', '<style nonce="' + nonce + '">')
        .replace('<script>', '<script nonce="' + nonce + '">');
      const policy = [
        "default-src 'none'",
        "script-src 'nonce-" + nonce + "'",
        "style-src 'nonce-" + nonce + "'",
        "connect-src 'self'",
        "img-src 'self' data:",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'none'",
        "object-src 'none'",
      ].join('; ');
      res.writeHead(200, securityHeaders({
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': policy,
      }));
      return res.end(page);
    }

    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, { ok: true, service: 'NikaBot V2' });
    }

    if (!url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found.' });

    const address = req.socket.remoteAddress || 'unknown';
    const apiGate = apiLimiter(address);
    if (!apiGate.allowed) {
      return send(res, 429, { error: 'Too many requests. Try again shortly.' }, { 'Retry-After': String(apiGate.retryAfter) });
    }

    const authorization = req.headers.authorization || '';
    if (!authorization.startsWith('Bearer ') || !safeEqual(authorization.slice(7), config.dashboardToken)) {
      const authGate = authLimiter(address);
      if (!authGate.allowed) {
        return send(res, 429, { error: 'Too many authentication attempts.' }, { 'Retry-After': String(authGate.retryAfter) });
      }
      return send(res, 401, { error: 'Invalid dashboard token.' });
    }

    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed.' });

    const requestedDays = Number(url.searchParams.get('days') || 7);
    const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 7;

    if (url.pathname === '/api/overview') {
      const guilds = repository.guilds().map(row => ({
        ...row,
        name: client.guilds.cache.get(row.guild_id)?.name || 'Server ' + row.guild_id.slice(-6),
      }));
      return send(res, 200, {
        totals: repository.totals(null, days),
        guilds,
        series: repository.series(null, days),
        topCommands: repository.topCommands(null, days),
        days,
      });
    }

    const segments = url.pathname.split('/');
    if (segments.length === 4 && segments[1] === 'api' && segments[2] === 'guilds' && /^\d+$/.test(segments[3])) {
      const guildId = segments[3];
      const guild = client.guilds.cache.get(guildId);
      if (!guild) return send(res, 404, { error: 'Server not found.' });
      return send(res, 200, {
        guildId,
        name: guild.name,
        totals: repository.totals(guildId, days),
        series: repository.series(guildId, days),
        topCommands: repository.topCommands(guildId, days, 10),
        days,
      });
    }

    return send(res, 404, { error: 'Not found.' });
  });

  server.on('clientError', (_error, socket) => {
    socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');
  });

  return server;
}

function startDashboard(client) {
  const server = createDashboardServer(client, client.config);
  if (!server) return null;

  const repository = createAnalyticsRepository(client.db);
  repository.prune(90);
  client.analyticsPruneInterval = setInterval(() => {
    try {
      repository.prune(90);
    } catch (error) {
      require('./logger').warn('Analytics retention cleanup failed', error);
    }
  }, 24 * 60 * 60 * 1000);
  client.analyticsPruneInterval.unref?.();

  server.listen(client.config.dashboardPort, '0.0.0.0', () => {
    require('./logger').info('Dashboard listening on port ' + client.config.dashboardPort + '.');
  });
  server.on('error', error => require('./logger').error('Dashboard server error', error));
  client.dashboardServer = server;
  return server;
}

module.exports = { createDashboardServer, startDashboard, safeEqual, securityHeaders, createRateLimiter };
