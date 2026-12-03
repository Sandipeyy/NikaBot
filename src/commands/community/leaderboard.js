'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Show this server’s XP leaderboard.'),
  guildOnly: true,
  async execute(ctx) {
    const rows = createProgressionRepository(ctx.db).leaderboard(ctx.guild.id, 10);
    if (!rows.length) return ctx.reply({ content: 'No XP rankings yet. Start chatting to earn XP.' });
    const lines = rows.map((row, index) => '**' + (index + 1) + '.** <@' + row.user_id + '> — Level ' + row.level + ' · ' + row.xp + ' XP');
    await ctx.reply({ content: '**Server leaderboard**\n' + lines.join('\n') });
  },
};
