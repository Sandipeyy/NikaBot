'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
 data: new SlashCommandBuilder().setName('achievements').setDescription('View your achievements.'), guildOnly: true,
 async execute(ctx) {
  const rows = createEconomyRepository(ctx.db).achievements(ctx.guild.id, ctx.user.id);
  await ctx.reply({content:'**Achievements**\n' + rows.map(row => (row.unlocked_at ? '🏆' : '🔒') + ' **' + row.name + '** — ' + row.description + ' (' + row.reward + ' coins)').join('\n')});
 },
};
