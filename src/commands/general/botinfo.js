'use strict';
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('botinfo').setDescription('Show NikaBot runtime information.'),
  async execute({ client, reply }) {
    const embed = new EmbedBuilder().setColor(0x5865f2).setTitle('NikaBot')
      .setDescription('An all-in-one community bot, rebuilt with a modular core.')
      .addFields(
        { name: 'Version', value: '2.0.0', inline: true },
        { name: 'Servers', value: String(client.guilds.cache.size), inline: true },
        { name: 'Uptime', value: formatUptime(client.uptime), inline: true },
        { name: 'Ping', value: Math.max(0, Math.round(client.ws.ping)) + ' ms', inline: true },
      );
    if (client.user) embed.setThumbnail(client.user.displayAvatarURL({ size: 256 }));
    await reply({ embeds: [embed] });
  },
};
function formatUptime(ms) {
  if (!Number.isFinite(ms)) return 'Starting';
  const seconds = Math.floor(ms / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return [days && days + 'd', hours && hours + 'h', minutes && minutes + 'm'].filter(Boolean).join(' ') || '<1m';
}
