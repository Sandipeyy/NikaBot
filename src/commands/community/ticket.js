'use strict';

const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { createTicketRepository } = require('../../database/repositories/ticket.repository');

module.exports = {
  data: new SlashCommandBuilder().setName('ticket').setDescription('Open and manage private support tickets.')
    .addSubcommand(sub => sub.setName('setup').setDescription('Configure the ticket category and optional support role.')
      .addChannelOption(option => option.setName('category').setDescription('Category for new tickets').setRequired(true).addChannelTypes(ChannelType.GuildCategory))
      .addRoleOption(option => option.setName('support-role').setDescription('Role that can view tickets')))
    .addSubcommand(sub => sub.setName('open').setDescription('Open a private support ticket.')
      .addStringOption(option => option.setName('reason').setDescription('What do you need help with?').setMaxLength(500)))
    .addSubcommand(sub => sub.setName('close').setDescription('Close the ticket in this channel.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, client, db, interaction, args, member, user } = ctx;
    const repo = createTicketRepository(db);
    const sub = interaction ? interaction.options.getSubcommand() : String(args[0] || 'open').toLowerCase();
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const actor = member || await guild.members.fetch(user.id);

    if (sub === 'setup') {
      if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) return reply({ content: 'You need Manage Server permission to configure tickets.' });
      const category = interaction
        ? interaction.options.getChannel('category')
        : guild.channels.cache.get(String(args[1] || '').replace(/[<#>]/gu, ''));
      const role = interaction
        ? interaction.options.getRole('support-role')
        : guild.roles.cache.get(String(args[2] || '').replace(/[<@&>]/gu, '')) || null;
      if (!category || category.type !== ChannelType.GuildCategory) return reply({ content: 'Choose a valid category channel.' });
      repo.setSettings(guild.id, category.id, role?.id || null);
      return reply({ content: 'Ticket setup saved. New tickets will be created under ' + category.name + '.' });
    }

    if (sub === 'open') {
      const settings = repo.settings(guild.id);
      if (!settings) return reply({ content: 'Tickets are not configured yet. Ask a server manager to run /ticket setup.' });
      const existing = repo.openForUser(guild.id, user.id);
      if (existing) return reply({ content: 'You already have an open ticket: <#' + existing.channel_id + '>.' });
      const bot = guild.members.me || await guild.members.fetch(client.user.id);
      const overwrites = [
        { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
        { id: user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
        { id: bot.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.ManageChannels] },
      ];
      if (settings.support_role_id) overwrites.push({ id: settings.support_role_id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
      let channel;
      try {
        channel = await guild.channels.create({
          name: 'ticket-' + user.username.toLowerCase().replace(/[^a-z0-9-]/gu, '').slice(0, 18),
          type: ChannelType.GuildText,
          parent: settings.category_id,
          permissionOverwrites: overwrites,
          reason: 'Support ticket opened by ' + user.tag,
        });
      } catch {
        return reply({ content: 'I could not create the ticket channel. Check my Manage Channels permission and the configured category.' });
      }
      const ticketId = repo.create(guild.id, user.id, channel.id);
      const reason = interaction ? interaction.options.getString('reason') : args.slice(1).join(' ');
      await channel.send({
        content: (settings.support_role_id ? '<@&' + settings.support_role_id + '> ' : '') + '<@' + user.id + '> opened Ticket #' + ticketId + '.' +
          (reason ? '\nReason: ' + reason : '') + '\nUse /ticket close when this issue is resolved.',
        allowedMentions: { users: [user.id], roles: settings.support_role_id ? [settings.support_role_id] : [] },
      });
      return reply({ content: 'Your ticket is ready: ' + channel.toString() + '.' });
    }

    if (sub === 'close') {
      const ticket = db.prepare("SELECT * FROM tickets WHERE guild_id = ? AND channel_id = ? AND status = 'open'").get(guild.id, ctx.channel.id);
      if (!ticket) return reply({ content: 'This channel is not an open ticket.' });
      const settings = repo.settings(guild.id);
      const isStaff = actor.permissions.has(PermissionFlagsBits.ManageChannels) ||
        (settings?.support_role_id && actor.roles.cache.has(settings.support_role_id));
      if (ticket.user_id !== user.id && !isStaff) return reply({ content: 'Only the ticket owner or support staff can close this ticket.' });
      repo.close(ticket.ticket_id, guild.id);
      await reply({ content: 'Ticket closed. This channel will be deleted in a few seconds.' });
      setTimeout(() => ctx.channel.delete('Ticket closed').catch(() => {}), 3000).unref?.();
      return;
    }
    return reply({ content: 'Use /ticket setup, /ticket open or /ticket close.' });
  },
};
