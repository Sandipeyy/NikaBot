'use strict';

const path = require('node:path');
const { findJavaScriptFiles } = require('./command.handler');
const logger = require('../core/logger');

function loadEvents(client) {
  const root = path.join(__dirname, '..', 'events');
  for (const file of findJavaScriptFiles(root)) {
    const event = require(file);
    if (!event || !event.name || typeof event.execute !== 'function') {
      throw new Error('Invalid event module: ' + path.relative(process.cwd(), file));
    }
    const listener = (...args) => Promise.resolve(event.execute(client, ...args)).catch(error => {
      logger.error('Event ' + event.name + ' failed', error);
    });
    if (event.once) client.once(event.name, listener);
    else client.on(event.name, listener);
    logger.info('Loaded event: ' + event.name);
  }
}

module.exports = { loadEvents };
