'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('about').setDescription('Learn about NikaBot.'),
  async execute({ client, reply }) {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('NikaBot')
      .setDescription('Your all-in-one Discord community companion.')
      .addFields(
        { name: 'Version', value: '3.0.0', inline: true },
        { name: 'Servers', value: String(client.guilds.cache.size), inline: true },
        { name: 'Library', value: 'discord.js', inline: true },
      );
    await reply({ embeds: [embed] });
  },
};
