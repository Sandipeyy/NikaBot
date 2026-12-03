'use strict';
const { scheduleGuildRefresh } = require('../../services/stats.service');
const { sendGoodbye } = require('../../services/welcome.service');
const { recordAnalytics } = require('../../services/analytics.service');
module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
    recordAnalytics(client, member.guild.id, 'member_leave');
    await sendGoodbye(client, member);
  },
};
