'use strict';

const logger = require('./logger');
const { stopStatsUpdater } = require('../services/stats.service');

function registerShutdown(client) {
  let shuttingDown = false;
  const shutdown = async (reason, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info('Shutting down (' + reason + ').');
    stopStatsUpdater(client);
    if (client.reminderTimer) clearInterval(client.reminderTimer);
    if (client.analyticsPruneInterval) clearInterval(client.analyticsPruneInterval);
    if (client.dashboardServer) await new Promise(resolve => client.dashboardServer.close(resolve));
    try { client.destroy(); }
    catch (error) { logger.error('Discord client shutdown failed', error); exitCode = 1; }
    try { if (client.db && client.db.open) client.db.close(); }
    catch (error) { logger.error('Database shutdown failed', error); exitCode = 1; }
    process.exitCode = exitCode;
  };
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => void shutdown(signal));
  process.on('unhandledRejection', reason => logger.error('Unhandled promise rejection', reason));
  process.once('uncaughtException', error => { logger.error('Uncaught exception; shutting down', error); void shutdown('uncaughtException', 1); });
  client.on('error', error => logger.error('Discord client error', error));
  client.on('shardError', error => logger.error('Discord shard error', error));
  return shutdown;
}
module.exports = { registerShutdown };
