'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { PermissionFlagsBits, runModeration, recordCase, logModerationAction, targetOption, reasonOption } = require('./shared.cjs');
module.exports = {
  data: new SlashCommandBuilder().setName('timeout').setDescription('Temporarily timeout a member.')
    .addUserOption(targetOption)
    .addIntegerOption(option => option.setName('minutes').setDescription('Timeout length (1–40320 minutes)').setMinValue(1).setMaxValue(40320).setRequired(true))
    .addStringOption(reasonOption),
  guildOnly: true,
  async execute(ctx) {
    const minutes = ctx.interaction ? ctx.interaction.options.getInteger('minutes') : Number(ctx.args[1]);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 40320) return ctx.reply({ content: 'Provide a timeout length from 1 to 40320 minutes.', ephemeral: true });
    const oldArgs = ctx.args;
    if (!ctx.interaction) ctx.args = [oldArgs[0], ...oldArgs.slice(2)];
    try {
      await runModeration(ctx, PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.ModerateMembers, async ({ target, reason, actor }) => {
        await target.timeout(minutes * 60 * 1000, reason.slice(0, 500));
        recordCase(ctx.db, ctx.guild.id, target.id, actor.id, 'timeout', reason + ' (' + minutes + ' minutes)');
        await logModerationAction(ctx, { action: 'timeout', targetId: target.id, details: reason + ' (' + minutes + ' minutes)' });
        await ctx.reply({ content: 'Timed out **' + target.user.tag + '** for ' + minutes + ' minutes.' });
      });
    } finally {
      ctx.args = oldArgs;
    }
  },
};
