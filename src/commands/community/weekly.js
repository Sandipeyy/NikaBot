'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createAnalyticsRepository } = require('../../database/repositories/analytics.repository');
module.exports = {
  data: new SlashCommandBuilder().setName('weekly').setDescription('View this server’s last seven days activity report.'),
  guildOnly: true,
  async execute(ctx) {
    const repo = createAnalyticsRepository(ctx.db);
    const totals = repo.totals(ctx.guild.id, 7);
    const top = repo.topCommands(ctx.guild.id, 7, 5);
    const commands = top.length ? top.map((row, i) => (i + 1) + '. /' + row.command + ' — ' + row.uses).join('\n') : 'No commands recorded this week.';
    const net = totals.joins - totals.leaves;
    return ctx.reply({ content: '**NikaBot weekly report**\nMessages: **' + totals.messages.toLocaleString() +
      '**\nCommands: **' + totals.commands.toLocaleString() + '**\nMembers joined: **' + totals.joins.toLocaleString() +
      '**\nMembers left: **' + totals.leaves.toLocaleString() + '**\nNet member change: **' + (net > 0 ? '+' : '') +
      net + '**\nModeration commands: **' + totals.moderation.toLocaleString() + '**\n\n**Top commands**\n' + commands,
      allowedMentions: { parse: [] } });
  },
};
