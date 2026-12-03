'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { createProgressionRepository } = require('../../database/repositories/progression.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('rep').setDescription('Give a member one reputation point.')
    .addUserOption(option => option.setName('user').setDescription('Member to appreciate').setRequired(true)),
  guildOnly: true,
  async execute(ctx) {
    const target = ctx.interaction ? ctx.interaction.options.getUser('user') : null;
    const targetId = target ? target.id : String(ctx.args[0] || '').replace(/[<@!>]/gu, '');
    if (!targetId) return ctx.reply({ content: 'Mention a member: nika rep @member' });
    const result = createProgressionRepository(ctx.db).giveReputation(ctx.guild.id, ctx.user.id, targetId);
    if (!result.ok) return ctx.reply({ content: result.reason === 'self' ? 'You cannot give reputation to yourself.' : 'You have already given your reputation point in this server.' });
    await ctx.reply({ content: 'Reputation given to <@' + targetId + '>. Thanks for recognising them!' });
  },
};
