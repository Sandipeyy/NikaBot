'use strict';

function loadConfig(env = process.env) {
  const token = String(env.BOT_TOKEN || '').trim();
  const clientId = String(env.CLIENT_ID || '').trim();
  const prefix = String(env.PREFIX || 'nika').trim();
  const prefixEnabled = String(env.ENABLE_PREFIX_COMMANDS ?? 'true').toLowerCase() !== 'false';
  const databasePath = String(env.DATABASE_PATH || './data/nikabot.sqlite').trim();
  const ownerIds = String(env.OWNER_IDS || '').split(',').map(value => value.trim()).filter(Boolean);
  const errors = [];

  if (!token) errors.push('BOT_TOKEN is required.');
  if (!clientId || !/^\d{5,25}$/.test(clientId)) errors.push('CLIENT_ID must be a valid Discord application ID.');
  if (!prefix) errors.push('PREFIX cannot be empty.');
  if (!databasePath) errors.push('DATABASE_PATH cannot be empty.');
  if (ownerIds.some(id => !/^\d{5,25}$/.test(id))) errors.push('OWNER_IDS must contain valid Discord user IDs.');
  if (errors.length) throw new Error('Invalid configuration:\n- ' + errors.join('\n- '));

  return Object.freeze({
    token,
    clientId,
    prefix,
    prefixEnabled,
    databasePath,
    ownerIds: Object.freeze(ownerIds),
    nodeEnv: env.NODE_ENV || 'development',
  });
}

module.exports = { loadConfig };
