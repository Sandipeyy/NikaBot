'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { answerWord } = require('../../services/economy.service');
module.exports = {
 data: new SlashCommandBuilder().setName('word-answer').setDescription('Submit your word scramble answer.')
  .addStringOption(o => o.setName('word').setDescription('Your answer').setRequired(true).setMaxLength(30)), guildOnly: true,
 async execute(ctx) {
  const value = ctx.interaction ? ctx.interaction.options.getString('word') : ctx.args.join(' ');
  const result = answerWord(ctx.client, ctx.guild.id, ctx.user.id, value);
  if (!result.ok) return ctx.reply({content:'You do not have an active word challenge. Use /word first.'});
  await ctx.reply({content:result.correct ? 'Correct! You earned **20 coins**.' : 'Not quite! The answer was **' + result.answer + '**.'});
 },
};
