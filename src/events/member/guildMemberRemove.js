'use strict';

const { scheduleGuildRefresh } = require('../../services/stats.service');

module.exports = {
  name: 'guildMemberRemove',
  execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
  },
};
