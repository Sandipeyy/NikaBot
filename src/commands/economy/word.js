'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { startWord } = require('../../services/economy.service');
module.exports = {
 data: new SlashCommandBuilder().setName('word').setDescription('Start a word scramble challenge.'), guildOnly: true,
 async execute(ctx) {
  const result = startWord(ctx.db, ctx.guild.id, ctx.user.id);
  if (!result.ok) return ctx.reply({content:'You can play the word game again in ' + Math.ceil(result.remaining / 1000) + ' seconds.'});
  await ctx.reply({content:'**Word scramble**\nUnscramble: **' + result.scrambled + '**\nAnswer within 2 minutes using /word-answer word:<answer> or nika word-answer <answer>. Correct answers earn 20 coins.'});
 },
};
