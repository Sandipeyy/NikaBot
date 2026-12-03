'use strict';
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('avatar').setDescription('Show a user avatar.')
    .addUserOption(option => option.setName('user').setDescription('User whose avatar to show').setRequired(false)),
  async execute({ interaction, user, reply }) {
    const target = interaction ? interaction.options.getUser('user') || user : user;
    const url = target.displayAvatarURL({ size: 1024, extension: 'png' });
    const embed = new EmbedBuilder().setColor(0x5865f2).setTitle(target.username + ' avatar').setImage(url);
    await reply({ embeds: [embed] });
  },
};
