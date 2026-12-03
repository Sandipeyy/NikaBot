'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('balance').setDescription('Check your virtual coin balance.')
    .addUserOption(option => option.setName('user').setDescription('Member to check')),
  guildOnly: true,
  async execute(ctx) {
    const target = ctx.interaction ? (ctx.interaction.options.getUser('user') || ctx.user) : ctx.user;
    const profile = createProgressionRepository(ctx.db).profile(ctx.guild.id, target.id);
    await ctx.reply({ content: '**' + target.username + '** has **' + profile.balance + ' virtual coins**.' });
  },
};
