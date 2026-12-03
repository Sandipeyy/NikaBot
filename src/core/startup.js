'use strict';

const { loadConfig } = require('./config');
const { createClient } = require('./client');
const { loadCommands } = require('../handlers/command.handler');
const { loadEvents } = require('../handlers/event.handler');
const { openDatabase } = require('../database/connection');
const { registerShutdown } = require('./shutdown');
const { startDashboard } = require('./dashboard');
const logger = require('./logger');

async function start() {
  const config = loadConfig();
  const client = createClient(config);
  client.config = config;
  try {
    client.db = openDatabase(config.databasePath);
    loadCommands(client);
    loadEvents(client);
    registerShutdown(client);
    startDashboard(client);
    logger.info('Starting NikaBot V2 with database at ' + config.databasePath + '.');
    await client.login(config.token);
    return client;
  } catch (error) {
    try { if (client.dashboardServer) client.dashboardServer.close(); } catch {}
    try { client.destroy(); } catch {}
    try { if (client.db && client.db.open) client.db.close(); } catch {}
    throw error;
  }
}
module.exports = { start };
