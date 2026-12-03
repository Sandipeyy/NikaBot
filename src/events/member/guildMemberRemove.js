'use strict';

const { scheduleGuildRefresh } = require('../../services/stats.service');
const { sendGoodbye } = require('../../services/welcome.service');

module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
    await sendGoodbye(client, member);
  },
};
