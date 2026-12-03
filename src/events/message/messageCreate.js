'use strict';
const { handleMessage } = require('../../handlers/message.handler');
const { inspectMessage } = require('../../services/automod.service');
const { awardMessageXp } = require('../../services/progression.service');
const { recordMessage } = require('../../services/economy.service');
module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    const handled = await inspectMessage(client, message);
    if (handled) return;
    awardMessageXp(client, message);
    recordMessage(client, message);
    await handleMessage(client, message);
  },
};
