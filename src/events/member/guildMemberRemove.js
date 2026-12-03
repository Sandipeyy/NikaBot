'use strict';
const { scheduleGuildRefresh } = require('../../services/stats.service');
const { sendGoodbye } = require('../../services/welcome.service');
const { recordAnalytics } = require('../../services/analytics.service');
const { sendGuildLog } = require('../../services/logging.service');
module.exports = {
  name: 'guildMemberRemove',
  async execute(client, member) {
    scheduleGuildRefresh(client, member.guild.id);
    recordAnalytics(client, member.guild.id, 'member_leave');
    await sendGuildLog(client, member.guild.id, {
      title: 'Member left',
      description: member.user.tag + ' (' + member.id + ') left the server.',
      color: 0xed4245,
    });
    await sendGoodbye(client, member);
  },
};
