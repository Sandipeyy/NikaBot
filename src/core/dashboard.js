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
function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}
function createDashboardServer(client, config) {
  if (!config.dashboardToken || !config.dashboardPort) return null;
  const htmlPath = path.join(__dirname, '..', '..', 'dashboard', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const repository = createAnalyticsRepository(client.db);
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, { ok: true, service: 'NikaBot V2' });
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' });
      return res.end(html);
    }
    if (!url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found.' });
    const authorization = req.headers.authorization || '';
    if (!authorization.startsWith('Bearer ') || !safeEqual(authorization.slice(7), config.dashboardToken)) return send(res, 401, { error: 'Invalid dashboard token.' });
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed.' });
    const requestedDays = Number(url.searchParams.get('days') || 7);
    const days = [7, 30, 90].includes(requestedDays) ? requestedDays : 7;
    if (url.pathname === '/api/overview') {
      const guilds = repository.guilds().map(row => ({ ...row, name: client.guilds.cache.get(row.guild_id)?.name || 'Server ' + row.guild_id.slice(-6) }));
      return send(res, 200, { totals: repository.totals(null, days), guilds, series: repository.series(null, days), topCommands: repository.topCommands(null, days), days });
    }
    const segments = url.pathname.split('/');
    if (segments.length === 4 && segments[1] === 'api' && segments[2] === 'guilds' && /^\d+$/.test(segments[3])) {
      const guildId = segments[3];
      const guild = client.guilds.cache.get(guildId);
      if (!guild) return send(res, 404, { error: 'Server not found.' });
      return send(res, 200, { guildId, name: guild.name, totals: repository.totals(guildId, days), series: repository.series(guildId, days), topCommands: repository.topCommands(guildId, days, 10), days });
    }
    return send(res, 404, { error: 'Not found.' });
  });
  server.on('clientError', (_error, socket) => socket.end('HTTP/1.1 400 Bad Request' + String.fromCharCode(13, 10, 13, 10)));
  return server;
}
function startDashboard(client) {
  const server = createDashboardServer(client, client.config);
  if (!server) return null;
  const repository = createAnalyticsRepository(client.db);
  repository.prune(90);
  client.analyticsPruneInterval = setInterval(() => {
    try { repository.prune(90); }
    catch (error) { require('./logger').warn('Analytics retention cleanup failed', error); }
  }, 24 * 60 * 60 * 1000);
  client.analyticsPruneInterval.unref?.();
  server.listen(client.config.dashboardPort, '0.0.0.0', () => require('./logger').info('Dashboard listening on port ' + client.config.dashboardPort + '.'));
  server.on('error', error => require('./logger').error('Dashboard server error', error));
  client.dashboardServer = server;
  return server;
}
module.exports = { createDashboardServer, startDashboard, safeEqual };
