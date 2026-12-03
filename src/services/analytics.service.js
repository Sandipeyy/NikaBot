'use strict';
const { createAnalyticsRepository } = require('../database/repositories/analytics.repository');
function recordAnalytics(client, guildId, metric, key = '') {
  if (!client?.db || !guildId) return;
  try { createAnalyticsRepository(client.db).record(guildId, metric, key); }
  catch (error) { require('../core/logger').warn('Analytics event could not be stored', error); }
}
module.exports = { recordAnalytics };
