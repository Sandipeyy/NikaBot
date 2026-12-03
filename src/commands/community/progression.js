'use strict';
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('progression').setDescription('Configure this server’s XP and daily rewards.')
    .addSubcommand(sub => sub.setName('status').setDescription('View progression settings.'))
    .addSubcommand(sub => sub.setName('enable').setDescription('Enable XP and levels.'))
    .addSubcommand(sub => sub.setName('disable').setDescription('Disable XP and levels.'))
    .addSubcommand(sub => sub.setName('cooldown').setDescription('Set the XP message cooldown.')
      .addIntegerOption(option => option.setName('seconds').setDescription('15–3600 seconds').setMinValue(15).setMaxValue(3600).setRequired(true)))
    .addSubcommand(sub => sub.setName('daily-reward').setDescription('Set the daily virtual coin reward.')
      .addIntegerOption(option => option.setName('amount').setDescription('1–100000 coins').setMinValue(1).setMaxValue(100000).setRequired(true))),
  guildOnly: true,
  async execute(ctx) {
    const sub = ctx.interaction ? ctx.interaction.options.getSubcommand() : String(ctx.args[0] || 'status').toLowerCase();
    const repo = createProgressionRepository(ctx.db);
    const actor = ctx.member;
    if (sub !== 'status' && !actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return ctx.reply({ content: 'You need Manage Server permission to change progression settings.' });
    }
    if (sub === 'enable') repo.updateSettings(ctx.guild.id, { enabled: 1 });
    else if (sub === 'disable') repo.updateSettings(ctx.guild.id, { enabled: 0 });
    else if (sub === 'cooldown') {
      const seconds = ctx.interaction ? ctx.interaction.options.getInteger('seconds') : Number(ctx.args[1]);
      if (!Number.isInteger(seconds) || seconds < 15 || seconds > 3600) return ctx.reply({ content: 'Cooldown must be between 15 and 3600 seconds.' });
      repo.updateSettings(ctx.guild.id, { cooldown: seconds });
    } else if (sub === 'daily-reward') {
      const amount = ctx.interaction ? ctx.interaction.options.getInteger('amount') : Number(ctx.args[1]);
      if (!Number.isInteger(amount) || amount < 1 || amount > 100000) return ctx.reply({ content: 'Daily reward must be between 1 and 100000.' });
      repo.updateSettings(ctx.guild.id, { dailyReward: amount });
    }
    const settings = repo.getSettings(ctx.guild.id);
    await ctx.reply({ content: '**Progression settings**\nStatus: **' + (settings.enabled ? 'Enabled' : 'Disabled') + '**\nXP cooldown: **' + settings.xp_cooldown_seconds + ' seconds**\nDaily reward: **' + settings.daily_reward + ' coins**' });
  },
};
