'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { PermissionFlagsBits, runModeration, recordCase, logModerationAction, targetOption, reasonOption } = require('./shared.cjs');
module.exports = {
  data: new SlashCommandBuilder().setName('kick').setDescription('Kick a member from this server.')
    .addUserOption(targetOption).addStringOption(reasonOption),
  guildOnly: true,
  async execute(ctx) {
    await runModeration(ctx, PermissionFlagsBits.KickMembers, PermissionFlagsBits.KickMembers, async ({ target, reason, actor }) => {
      await target.kick(reason.slice(0, 500));
      recordCase(ctx.db, ctx.guild.id, target.id, actor.id, 'kick', reason);
      await logModerationAction(ctx, { action: 'kick', targetId: target.id, details: reason });
      await ctx.reply({ content: 'Kicked **' + target.user.tag + '**. Reason: ' + reason });
    });
  },
};
