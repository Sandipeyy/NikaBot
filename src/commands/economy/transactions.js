'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
  data: new SlashCommandBuilder().setName('transactions').setDescription('View your recent virtual coin transactions.'), guildOnly: true,
  async execute(ctx) {
    const rows = createEconomyRepository(ctx.db).transactions(ctx.guild.id, ctx.user.id, 10);
    if (!rows.length) return ctx.reply({ content: 'You do not have any transactions yet.' });
    await ctx.reply({ content: '**Recent transactions**\n' + rows.map(row => (row.amount > 0 ? '+' : '') + row.amount + ' coins · ' + row.reason + ' · ' + row.created_at).join('\n') });
  },
};
