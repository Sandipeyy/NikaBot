'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('daily').setDescription('Claim your daily virtual coins.'),
  guildOnly: true,
  async execute(ctx) {
    const repo = createProgressionRepository(ctx.db);
    const settings = repo.getSettings(ctx.guild.id);
    const result = repo.claimDaily(ctx.guild.id, ctx.user.id, Date.now(), settings.daily_reward);
    if (!result.ok) {
      const hours = Math.floor(result.remaining / 3600000);
      const minutes = Math.ceil((result.remaining % 3600000) / 60000);
      return ctx.reply({ content: 'Your next daily reward is available in **' + hours + 'h ' + minutes + 'm**.' });
    }
    await ctx.reply({ content: 'You claimed **' + result.reward + ' coins**! Daily streak: **' + result.streak + '** · Balance: **' + result.balance + '**.' });
  },
};
