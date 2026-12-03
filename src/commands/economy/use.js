'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
  data: new SlashCommandBuilder().setName('use').setDescription('Use a consumable from your inventory.').addStringOption(o => o.setName('item').setDescription('Item ID').setRequired(true)), guildOnly: true,
  async execute(ctx) {
    const id = (ctx.interaction ? ctx.interaction.options.getString('item') : ctx.args[0] || '').toLowerCase();
    const result = createEconomyRepository(ctx.db).use(ctx.guild.id, ctx.user.id, id);
    const errors = { missing: 'You do not own that item.', not_usable: 'That item is a collectible and cannot be used.' };
    if (!result.ok) return ctx.reply({ content: errors[result.reason] || 'That item could not be used.' });
    await ctx.reply({ content: 'Used **' + result.item.name + '**. You gained **25 XP**.' });
  },
};
