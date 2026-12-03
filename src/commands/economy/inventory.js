'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
  data: new SlashCommandBuilder().setName('inventory').setDescription('View your shop items and collectibles.').addUserOption(o => o.setName('user').setDescription('Member inventory')), guildOnly: true,
  async execute(ctx) {
    const target = ctx.interaction ? (ctx.interaction.options.getUser('user') || ctx.user) : ctx.user;
    const rows = createEconomyRepository(ctx.db).inventory(ctx.guild.id, target.id);
    if (!rows.length) return ctx.reply({ content: '**' + target.username + '** has an empty inventory. Visit /shop to get started.' });
    await ctx.reply({ content: '**' + target.username + ' inventory**\n' + rows.map(row => '• **' + row.item.name + '** × ' + row.quantity + ' — ' + row.item.description).join('\n') });
  },
};
