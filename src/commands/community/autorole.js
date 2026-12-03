'use strict';

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { createGuildRepository } = require('../../database/repositories/guild.repository');
const { createAutoroleRepository } = require('../../database/repositories/autorole.repository');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('autorole')
    .setDescription('Configure the role given to new members.')
    .addSubcommand(sub => sub.setName('set').setDescription('Choose the role for new members.')
      .addRoleOption(option => option.setName('role').setDescription('Role to assign on join').setRequired(true)))
    .addSubcommand(sub => sub.setName('disable').setDescription('Disable automatic role assignment.'))
    .addSubcommand(sub => sub.setName('config').setDescription('Show the current autorole setting.')),
  guildOnly: true,

  async execute(ctx) {
    const { guild, client, db, interaction, user, args = [] } = ctx;
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);
    const sub = interaction ? interaction.options.getSubcommand() : String(args[0] || 'config').toLowerCase();
    const actor = ctx.message ? ctx.member : await guild.members.fetch(user.id);
    const repo = createAutoroleRepository(db);

    if (sub === 'config') {
      const roleId = repo.get(guild.id);
      return reply({ content: roleId ? 'New members receive <@&' + roleId + '>.' : 'Autorole is currently disabled.' });
    }
    if (!actor.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return reply({ content: 'You need Manage Server permission to change autorole settings.' });
    }
    if (sub === 'set' && !actor.permissions.has(PermissionFlagsBits.ManageRoles)) {
      return reply({ content: 'You also need Manage Roles permission to assign a role to new members.' });
    }
    createGuildRepository(db).ensure(guild.id);
    if (sub === 'disable') {
      repo.clear(guild.id);
      return reply({ content: 'Autorole has been disabled.' });
    }

    const roleId = interaction ? interaction.options.getRole('role')?.id : String(args[1] || '').replace(/[<@&>]/gu, '');
    const role = roleId ? guild.roles.cache.get(roleId) : null;
    const bot = guild.members.me || await guild.members.fetch(client.user.id);
    if (!role || role.id === guild.id || role.managed || role.comparePositionTo(bot.roles.highest) >= 0 ||
        (actor.id !== guild.ownerId && role.comparePositionTo(actor.roles.highest) >= 0)) {
      return reply({ content: 'Choose a normal role below both your highest role and my highest role.' });
    }
    repo.set(guild.id, role.id);
    return reply({ content: 'New members will receive ' + role.toString() + '.' });
  },
};
