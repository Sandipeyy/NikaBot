'use strict';
const { SlashCommandBuilder } = require('discord.js');
const { PermissionsBitField } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('invite').setDescription('Get an invite link for NikaBot.'),
  async execute({ client, reply }) {
    const permissions = new PermissionsBitField([
      PermissionsBitField.Flags.ViewChannel,
      PermissionsBitField.Flags.SendMessages,
      PermissionsBitField.Flags.EmbedLinks,
      PermissionsBitField.Flags.ReadMessageHistory,
      PermissionsBitField.Flags.ManageMessages,
      PermissionsBitField.Flags.ModerateMembers,
      PermissionsBitField.Flags.KickMembers,
      PermissionsBitField.Flags.BanMembers,
      PermissionsBitField.Flags.ManageChannels,
    ]).bitfield.toString();
    const url = 'https://discord.com/oauth2/authorize?client_id=' + client.config.clientId + '&scope=bot%20applications.commands&permissions=' + permissions;
    await reply({ content: 'Invite NikaBot: ' + url });
  },
};
