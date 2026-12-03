'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
  data: new SlashCommandBuilder().setName('shop').setDescription('Browse the virtual coin shop.'), guildOnly: true,
  async execute(ctx) {
    const items = createEconomyRepository(ctx.db).catalog();
    await ctx.reply({ content: '**NikaBot Shop**\n' + items.map(item => '**' + item.id + '** — ' + item.name + ' · ' + item.price + ' coins\n' + item.description).join('\n\n') + '\n\nUse /buy with an item ID to purchase.' });
  },
};
