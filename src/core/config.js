'use strict';

function loadConfig(env = process.env) {
  const token = String(env.BOT_TOKEN || '').trim();
  const clientId = String(env.CLIENT_ID || '').trim();
  const prefix = String(env.PREFIX || 'nika').trim();
  const prefixEnabled = String(env.ENABLE_PREFIX_COMMANDS ?? 'true').toLowerCase() !== 'false';
  const databasePath = String(env.DATABASE_PATH || './data/nikabot.sqlite').trim();
  const ownerIds = String(env.OWNER_IDS || '').split(',').map(value => value.trim()).filter(Boolean);
  const dashboardToken = String(env.DASHBOARD_TOKEN || '').trim();
  const dashboardPortValue = env.DASHBOARD_PORT || env.PORT || '';
  const dashboardPort = dashboardPortValue ? Number(dashboardPortValue) : 0;
  const errors = [];

  if (!token) errors.push('BOT_TOKEN is required.');
  if (!clientId || !/^\d{5,25}$/.test(clientId)) errors.push('CLIENT_ID must be a valid Discord application ID.');
  if (!prefix) errors.push('PREFIX cannot be empty.');
  if (!databasePath) errors.push('DATABASE_PATH cannot be empty.');
  if (ownerIds.some(id => !/^\d{5,25}$/.test(id))) errors.push('OWNER_IDS must contain valid Discord user IDs.');
  if (dashboardPortValue && (!Number.isInteger(dashboardPort) || dashboardPort < 1 || dashboardPort > 65535)) errors.push('DASHBOARD_PORT must be a valid TCP port.');
  if (dashboardToken && dashboardToken.length < 32) errors.push('DASHBOARD_TOKEN must be at least 32 characters long.');
  if (dashboardPort && !dashboardToken) errors.push('DASHBOARD_TOKEN is required when the dashboard port is enabled.');
  if (errors.length) throw new Error('Invalid configuration:\n- ' + errors.join('\n- '));

  return Object.freeze({
    token, clientId, prefix, prefixEnabled, databasePath,
    ownerIds: Object.freeze(ownerIds), dashboardToken, dashboardPort,
    nodeEnv: env.NODE_ENV || 'development',
  });
}
module.exports = { loadConfig };
