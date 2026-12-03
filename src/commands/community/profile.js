'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('profile').setDescription('View a member’s community profile.')
    .addUserOption(option => option.setName('user').setDescription('Member to check')),
  guildOnly: true,
  async execute(ctx) {
    const target = ctx.interaction ? (ctx.interaction.options.getUser('user') || ctx.user) : ctx.user;
    const p = createProgressionRepository(ctx.db).profile(ctx.guild.id, target.id);
    await ctx.reply({ content: '**' + target.username + ' — Community Profile**\nLevel: **' + p.level + '** · XP: **' + p.xp + '**\nReputation: **' + p.reputation + '**\nWallet: **' + p.balance + '** coins · Daily streak: **' + p.dailyStreak + '**' });
  },
};
