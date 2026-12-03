'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('rank').setDescription('View your server level and XP.')
    .addUserOption(option => option.setName('user').setDescription('Member to check')),
  guildOnly: true,
  async execute(ctx) {
    const target = ctx.interaction ? (ctx.interaction.options.getUser('user') || ctx.user) : ctx.user;
    const profile = createProgressionRepository(ctx.db).profile(ctx.guild.id, target.id);
    await ctx.reply({ content: '**' + target.username + ' — Rank**\nLevel: **' + profile.level + '**\nXP: **' + profile.xp + '** / **' + ((profile.level + 1) ** 2 * 100) + '**' });
  },
};
