'use strict';

const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('ping').setDescription('Check NikaBot response time.'),
  async execute({ client, reply }) {
    await reply({ content: 'Pong! Gateway latency: **' + Math.max(0, Math.round(client.ws.ping)) + 'ms**.' });
  },
};
