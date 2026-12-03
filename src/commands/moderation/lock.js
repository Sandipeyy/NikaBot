'use strict';
const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logModerationAction } = require('./shared.cjs');
module.exports = {
  data: new SlashCommandBuilder().setName('lock').setDescription('Prevent members from sending messages in this channel.'),
  guildOnly: true,
  async execute(ctx) {
    const actor = ctx.message ? ctx.message.member : await ctx.guild.members.fetch(ctx.user.id);
    const bot = ctx.guild.members.me || await ctx.guild.members.fetch(ctx.client.user.id);
    const channel = ctx.message ? ctx.message.channel : ctx.interaction.channel;
    if (!actor.permissions.has(PermissionFlagsBits.ManageChannels)) return ctx.reply({ content: 'You need Manage Channels permission.', ephemeral: true });
    if (!bot.permissions.has(PermissionFlagsBits.ManageChannels)) return ctx.reply({ content: 'I need Manage Channels permission.', ephemeral: true });
    await channel.permissionOverwrites.edit(ctx.guild.roles.everyone, { SendMessages: false }, { reason: 'Channel locked by ' + ctx.user.tag });
    await logModerationAction(ctx, { action: 'lock', details: 'Channel ' + channel.id });
    await ctx.reply({ content: 'Locked ' + channel.toString() + '.' });
  },
};
