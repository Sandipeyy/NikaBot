'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createEconomyRepository } = require('../../database/repositories/economy.repository');
module.exports = {
 data: new SlashCommandBuilder().setName('economy-leaderboard').setDescription('Show the server coin leaderboard.'), guildOnly: true,
 async execute(ctx) {
  const rows = createEconomyRepository(ctx.db).leaderboard(ctx.guild.id, 10);
  if (!rows.length) return ctx.reply({content:'No wallets yet.'});
  await ctx.reply({content:'**Coin leaderboard**\n' + rows.map((row,i) => '**' + (i+1) + '.** <@' + row.user_id + '> — ' + row.balance + ' coins').join('\n')});
 },
};
