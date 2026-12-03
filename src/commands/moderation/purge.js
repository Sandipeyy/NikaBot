'use strict';
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logModerationAction } = require('./shared.cjs');
module.exports = {
  data: new SlashCommandBuilder().setName('purge').setDescription('Delete recent messages in this channel.')
    .addIntegerOption(option => option.setName('amount').setDescription('Number of messages (1–100)').setMinValue(1).setMaxValue(100).setRequired(true)),
  guildOnly: true,
  async execute(ctx) {
    const actor = ctx.message ? ctx.message.member : await ctx.guild.members.fetch(ctx.user.id);
    const bot = ctx.guild.members.me || await ctx.guild.members.fetch(ctx.client.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ManageMessages)) return ctx.reply({ content: 'You need Manage Messages permission.', ephemeral: true });
    if (!bot.permissions.has(PermissionFlagsBits.ManageMessages)) return ctx.reply({ content: 'I need Manage Messages permission.', ephemeral: true });
    const amount = ctx.interaction ? ctx.interaction.options.getInteger('amount') : Number(ctx.args[0]);
    if (!Number.isInteger(amount) || amount < 1 || amount > 100) return ctx.reply({ content: 'Choose an amount from 1 to 100.', ephemeral: true });
    const channel = ctx.channel;
    const deleted = await channel.bulkDelete(amount, true);
    await logModerationAction(ctx, { action: 'purge', details: deleted.size + ' messages deleted in channel ' + channel.id });
    await ctx.reply({ content: 'Deleted ' + deleted.size + ' recent messages. Messages older than 14 days are skipped.', ephemeral: Boolean(ctx.interaction) });
  },
};
