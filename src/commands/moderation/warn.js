'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { PermissionFlagsBits, runModeration, recordCase, logModerationAction, targetOption, reasonOption } = require('./shared.cjs');
module.exports = {
  data: new SlashCommandBuilder().setName('warn').setDescription('Issue a warning to a member.')
    .addUserOption(targetOption).addStringOption(option => reasonOption(option).setRequired(true)),
  guildOnly: true,
  async execute(ctx) {
    await runModeration(ctx, PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.SendMessages, async ({ target, reason, actor }) => {
      const { createGuildRepository } = require('../../database/repositories/guild.repository');
      createGuildRepository(ctx.db).ensure(ctx.guild.id);
      ctx.db.prepare('INSERT INTO warnings (guild_id, user_id, moderator_id, reason) VALUES (?, ?, ?, ?)')
        .run(ctx.guild.id, target.id, actor.id, reason);
      recordCase(ctx.db, ctx.guild.id, target.id, actor.id, 'warn', reason);
      await logModerationAction(ctx, { action: 'warn', targetId: target.id, details: reason });
      await ctx.reply({ content: 'Warned **' + target.user.tag + '**. Reason: ' + reason });
    });
  },
};
