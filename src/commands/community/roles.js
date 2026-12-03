'use strict';

const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { createSelfRoleRepository } = require('../../database/repositories/self-role.repository');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('roles')
    .setDescription('Configure and choose self-assignable server roles.')
    .addSubcommand(sub => sub.setName('add').setDescription('Allow members to choose a role.')
      .addRoleOption(option => option.setName('role').setDescription('Role members can choose').setRequired(true))
      .addStringOption(option => option.setName('label').setDescription('Display name in the role menu').setMaxLength(80)))
    .addSubcommand(sub => sub.setName('remove').setDescription('Remove a role from the self-role menu.')
      .addRoleOption(option => option.setName('role').setDescription('Role to remove').setRequired(true)))
    .addSubcommand(sub => sub.setName('list').setDescription('Show available self-assignable roles.'))
    .addSubcommand(sub => sub.setName('panel').setDescription('Post the self-role selection panel.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, client, db, interaction, user, args = [] } = ctx;
    const repo = createSelfRoleRepository(db);
    const sub = interaction ? interaction.options.getSubcommand() : String(args[0] || 'list').toLowerCase();
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const actor = ctx.message ? ctx.member : await guild.members.fetch(user.id);
    const bot = guild.members.me || await guild.members.fetch(client.user.id);

    if (sub === 'add' || sub === 'remove') {
      if (!actor.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return reply({ content: 'You need Manage Roles permission to configure the self-role menu.' });
      }
      const roleId = interaction ? interaction.options.getRole('role')?.id : String(args[1] || '').replace(/[<@&>]/gu, '');
      const role = roleId ? guild.roles.cache.get(roleId) : null;
      if (!role) return reply({ content: 'Choose a valid server role.' });
      if (sub === 'add') {
        if (role.id === guild.id || role.managed) return reply({ content: 'Choose a normal server role, not @everyone or an integration role.' });
        if (role.comparePositionTo(bot.roles.highest) >= 0) return reply({ content: 'That role must be below my highest role.' });
        if (actor.id !== guild.ownerId && role.comparePositionTo(actor.roles.highest) >= 0) {
          return reply({ content: 'You cannot configure a role equal to or higher than your highest role.' });
        }
      }
      createGuildRepository(db).ensure(guild.id);
      if (sub === 'add') {
        if (repo.list(guild.id).length >= 25 && !repo.get(guild.id, role.id)) {
          return reply({ content: 'The self-role menu supports up to 25 roles.' });
        }
        const label = (interaction ? interaction.options.getString('label') : args.slice(2).join(' ')) || role.name;
        const added = repo.add(guild.id, role.id, label.slice(0, 80), user.id);
        return reply({ content: added ? 'Added **' + label.slice(0, 80) + '** to the self-role menu.' : 'That role is already available.' });
      }
      const removed = repo.remove(guild.id, role.id);
      return reply({ content: removed ? 'Removed **' + role.name + '** from the self-role menu.' : 'That role was not in the self-role menu.' });
    }

    const roles = repo.list(guild.id);
    if (sub === 'list') {
      return reply({ content: roles.length
        ? ('**Self-assignable roles**\n' + roles.map(item => '• ' + item.label).join('\n')).slice(0, 1900)
        : 'No self-assignable roles have been configured yet.' });
    }

    if (sub === 'panel') {
      if (!roles.length) return reply({ content: 'Add roles using the roles add command before posting a panel.' });
      const available = roles.filter(item => {
        const role = guild.roles.cache.get(item.role_id);
        return role && !role.managed && role.comparePositionTo(bot.roles.highest) < 0;
      });
      if (!available.length) return reply({ content: 'None of the configured roles can currently be managed by my role.' });
      const menu = new StringSelectMenuBuilder()
        .setCustomId('nika:selfroles:' + guild.id)
        .setPlaceholder('Choose your server roles')
        .setMinValues(0)
        .setMaxValues(available.length)
        .addOptions(available.map(item => ({ label: item.label.slice(0, 100), value: item.role_id })));
      await ctx.channel.send({
        embeds: [new EmbedBuilder()
          .setColor(0x5865f2)
          .setTitle('Choose your roles')
          .setDescription('Select the roles you want. Your choices can be changed at any time.')],
        components: [new ActionRowBuilder().addComponents(menu)],
        allowedMentions: { parse: [] },
      });
      return reply({ content: 'Self-role panel posted.' });
    }
    return reply({ content: 'Use roles add, roles remove, roles list or roles panel.' });
  },
};
