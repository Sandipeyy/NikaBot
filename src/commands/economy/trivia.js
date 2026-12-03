'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { startTrivia } = require('../../services/economy.service');
module.exports = {
 data: new SlashCommandBuilder().setName('trivia').setDescription('Start a quick trivia question.'), guildOnly: true,
 async execute(ctx) {
  const result = startTrivia(ctx.db, ctx.guild.id, ctx.user.id);
  if (!result.ok) return ctx.reply({content:'You can play trivia again in ' + Math.ceil(result.remaining / 1000) + ' seconds.'});
  const q = result.question;
  await ctx.reply({content:'**Trivia**\n' + q.q + '\n1. ' + q.a[0] + '\n2. ' + q.a[1] + '\n3. ' + q.a[2] + '\n\nAnswer within 2 minutes using /trivia-answer number:<1|2|3> or nika trivia-answer 1.'});
 },
};
