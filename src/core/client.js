'use strict';

const { Client, GatewayIntentBits, Collection } = require('discord.js');

function createClient(config = {}) {
  const intents = [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration,
  ];

  if (config.presenceStatsEnabled) intents.push(GatewayIntentBits.GuildPresences);

  const client = new Client({ intents });
  client.commands = new Collection();
  return client;
}

module.exports = { createClient };
