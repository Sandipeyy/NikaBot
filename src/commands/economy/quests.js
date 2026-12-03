'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
 data: new SlashCommandBuilder().setName('quests').setDescription('View your daily and weekly quests.'), guildOnly: true,
 async execute(ctx) {
  const rows = createEconomyRepository(ctx.db).quests(ctx.guild.id, ctx.user.id);
  const label = row => (row.period === 'daily' ? 'Daily' : 'Weekly') + ' ' + row.quest_key + ' · ' + row.progress + '/' + row.target + ' · ' + row.reward + ' coins' + (row.claimed_at ? ' · claimed' : row.progress >= row.target ? ' · ready to claim' : '');
  await ctx.reply({ content: '**Your quests**\n' + rows.map(label).join('\n') + '\n\nClaim with /quest-claim period:<daily|weekly> quest:<messages|games>.' });
 },
};
