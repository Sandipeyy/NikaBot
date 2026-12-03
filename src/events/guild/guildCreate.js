'use strict';

const { createGuildRepository } = require('../../database/repositories/guild.repository');

module.exports = {
  name: 'guildCreate',
  async execute(client, guild) {
    createGuildRepository(client.db).ensure(guild.id);
  },
};
