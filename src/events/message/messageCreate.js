'use strict';

const { handleMessage } = require('../../handlers/message.handler');

module.exports = {
  name: 'messageCreate',
  async execute(client, message) {
    await handleMessage(client, message);
  },
};
