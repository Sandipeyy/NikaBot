'use strict';

const { scheduleGuildRefresh } = require('../../services/stats.service');
const { sendWelcome } = require('../../services/welcome.service');

module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
    await sendWelcome(client, member);
  },
};
