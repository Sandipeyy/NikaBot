'use strict';
const { scheduleGuildRefresh } = require('../../services/stats.service');
const { sendWelcome } = require('../../services/welcome.service');
const { recordAnalytics } = require('../../services/analytics.service');
module.exports = {
  name: 'guildMemberAdd',
  async execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
    recordAnalytics(client, member.guild.id, 'member_join');
    await sendWelcome(client, member);
  },
};
