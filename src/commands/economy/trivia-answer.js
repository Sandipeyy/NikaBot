'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { answerTrivia } = require('../../services/economy.service');
module.exports = {
 data: new SlashCommandBuilder().setName('trivia-answer').setDescription('Submit your answer to your active trivia question.')
  .addIntegerOption(o => o.setName('number').setDescription('Choose 1, 2 or 3').setRequired(true).addChoices({name:'1',value:1},{name:'2',value:2},{name:'3',value:3})), guildOnly: true,
 async execute(ctx) {
  const answer = ctx.interaction ? ctx.interaction.options.getInteger('number') : Number(ctx.args[0]);
  const result = answerTrivia(ctx.client, ctx.guild.id, ctx.user.id, answer);
  if (!result.ok) return ctx.reply({content:result.reason === 'no_question' ? 'You do not have an active question. Use /trivia first.' : 'Choose 1, 2 or 3.'});
  await ctx.reply({content:result.correct ? 'Correct! You earned **25 coins**.' : 'Not quite! The correct answer was **' + result.question.a[result.question.correct] + '**. Try another question later.'});
 },
};
