'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Show available NikaBot commands.'),
  async execute({ client, config, reply }) {
    const commands = [...client.commands.values()]
      .map(command => '/' + command.data.name + ' · ' + config.prefix + ' ' + command.data.name)
      .sort();
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('NikaBot commands')
      .setDescription(commands.join('\n') || 'Commands are being prepared.')
      .setFooter({ text: 'Slash commands and prefix commands are both supported.' });
    await reply({ embeds: [embed] });
  },
};
