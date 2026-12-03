'use strict';

const { scheduleGuildRefresh } = require('../../services/stats.service');

module.exports = {
  name: 'presenceUpdate',
  execute(client, oldPresence, newPresence) {
    const guild = newPresence?.guild || oldPresence?.guild;
    if (guild) scheduleGuildRefresh(client, guild.id);
  },
};
