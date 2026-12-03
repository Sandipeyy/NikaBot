'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { PermissionFlagsBits, runModeration, recordCase, logModerationAction, targetOption, reasonOption } = require('./shared.cjs');
module.exports = {
  data: new SlashCommandBuilder().setName('ban').setDescription('Ban a member from this server.')
    .addUserOption(targetOption).addStringOption(reasonOption),
  guildOnly: true,
  async execute(ctx) {
    await runModeration(ctx, PermissionFlagsBits.BanMembers, PermissionFlagsBits.BanMembers, async ({ target, reason, actor }) => {
      await ctx.guild.members.ban(target.id, { reason: reason.slice(0, 500) });
      recordCase(ctx.db, ctx.guild.id, target.id, actor.id, 'ban', reason);
      await logModerationAction(ctx, { action: 'ban', targetId: target.id, details: reason });
      await ctx.reply({ content: 'Banned **' + target.user.tag + '**. Reason: ' + reason });
    });
  },
};
