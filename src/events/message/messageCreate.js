'use strict';

const { handleMessage } = require('../../handlers/message.handler');
const { inspectMessage } = require('../../services/automod.service');

module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    const handled = await inspectMessage(client, message);
    if (!handled) await handleMessage(client, message);
  },
};
