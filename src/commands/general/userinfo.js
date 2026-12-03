'use strict';
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('userinfo').setDescription('Show information about a server member.')
    .addUserOption(option => option.setName('user').setDescription('Member to inspect').setRequired(false)),
  guildOnly: true,
  async execute({ interaction, message, guild, user, args, reply }) {
    let target = interaction ? interaction.options.getUser('user') : null;
    if (!target && message && args[0]) {
      const id = args[0].replace(/[<@!>]/g, '');
      if (/^\d{5,25}$/.test(id)) target = await interactionlessFetch(guild, id);
    }
    target ||= user;
    const member = await guild.members.fetch(target.id).catch(() => null);
    const embed = new EmbedBuilder().setColor(0x5865f2).setTitle(target.tag || target.username)
      .setThumbnail(target.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'User ID', value: target.id },
        { name: 'Created', value: '<t:' + Math.floor(target.createdTimestamp / 1000) + ':F>' },
        { name: 'Joined', value: member ? '<t:' + Math.floor(member.joinedTimestamp / 1000) + ':F>' : 'Not in server' },
        { name: 'Roles', value: member ? (member.roles.cache.filter(role => role.id !== guild.id).map(role => role.toString()).slice(0, 10).join(', ') || 'None') : '—' },
      );
    await reply({ embeds: [embed] });
  },
};
async function interactionlessFetch(guild, id) { return guild.client.users.fetch(id).catch(() => null); }
