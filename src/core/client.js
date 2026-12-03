'use strict';

const { Client, GatewayIntentBits, Collection } = require('discord.js');

function createClient() {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildModeration,
      GatewayIntentBits.GuildPresences,
    ],
  });
  client.commands = new Collection();
  return client;
}

module.exports = { createClient };
