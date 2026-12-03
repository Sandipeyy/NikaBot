'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
 data: new SlashCommandBuilder().setName('quest-claim').setDescription('Claim a completed quest reward.')
  .addStringOption(o => o.setName('period').setDescription('Quest period').setRequired(true).addChoices({name:'Daily',value:'daily'},{name:'Weekly',value:'weekly'}))
  .addStringOption(o => o.setName('quest').setDescription('Quest type').setRequired(true).addChoices({name:'Messages',value:'messages'},{name:'Games',value:'games'})), guildOnly: true,
 async execute(ctx) {
  const period = ctx.interaction ? ctx.interaction.options.getString('period') : String(ctx.args[0] || '').toLowerCase();
  const quest = ctx.interaction ? ctx.interaction.options.getString('quest') : String(ctx.args[1] || '').toLowerCase();
  if (!['daily','weekly'].includes(period) || !['messages','games'].includes(quest)) return ctx.reply({content:'Use daily or weekly, and messages or games.'});
  const result = createEconomyRepository(ctx.db).claimQuest(ctx.guild.id, ctx.user.id, period, quest);
  const errors = {missing:'Quest not found.',claimed:'You already claimed that quest.',incomplete:'That quest is not complete yet.'};
  await ctx.reply({content:result.ok ? 'Quest completed! You received **' + result.reward + ' coins**.' : errors[result.reason]});
 },
};
