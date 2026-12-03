'use strict';

require('dotenv').config();
const logger = require('./core/logger');
const { start } = require('./core/startup');

start().catch(error => {
  logger.error('Startup failed', error);
  process.exitCode = 1;
});
