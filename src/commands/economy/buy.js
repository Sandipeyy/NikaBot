'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
  data: new SlashCommandBuilder().setName('buy').setDescription('Buy an item from the virtual shop.').addStringOption(o => o.setName('item').setDescription('Shop item ID').setRequired(true)), guildOnly: true,
  async execute(ctx) {
    const id = (ctx.interaction ? ctx.interaction.options.getString('item') : ctx.args[0] || '').toLowerCase();
    const result = createEconomyRepository(ctx.db).buy(ctx.guild.id, ctx.user.id, id);
    const errors = { missing: 'That item is not in the shop. Use /shop to browse.', owned: 'You already own that collectible.', funds: 'You do not have enough coins.' };
    if (!result.ok) return ctx.reply({ content: errors[result.reason] || 'Purchase could not be completed.' });
    const achievement = result.unlocked === 'collector_3' ? 'Little Collector' : 'First Purchase';
    await ctx.reply({ content: 'Purchased **' + result.item.name + '** for **' + result.item.price + ' coins**. Balance: **' + result.balance + '**.' + (result.unlocked ? '\nAchievement unlocked: **' + achievement + '**.' : '') });
  },
};
