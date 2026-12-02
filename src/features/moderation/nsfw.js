const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');

const command = {
  data: new SlashCommandBuilder()
    .setName('nsfw')
    .setDescription('Manage age-restriction settings for this channel')
    .addSubcommand(sub =>
      sub
        .setName('status')
        .setDescription('Check whether this channel is marked age-restricted'))
    .addSubcommand(sub =>
      sub
        .setName('enable')
        .setDescription('Mark this channel as age-restricted')),

  async run(interaction) {
    const channel = interaction.channel;
    const action = interaction.options.getSubcommand();

    if (!channel || ![ChannelType.GuildText, ChannelType.GuildAnnouncement].includes(channel.type)) {
      return interaction.reply({
        content: 'This command only works in a server text or announcement channel.',
        ephemeral: true,
      });
    }

    if (action === 'status') {
      return interaction.reply({
        content: channel.nsfw
          ? 'This channel is marked as age-restricted by Discord.'
          : 'This channel is not marked as age-restricted.',
        ephemeral: true,
      });
    }

    if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.reply({
        content: 'You need the **Manage Channels** permission to change this setting.',
        ephemeral: true,
      });
    }

    if (channel.nsfw) {
      return interaction.reply({
        content: 'This channel is already marked as age-restricted.',
        ephemeral: true,
      });
    }

    try {
      await channel.edit({ nsfw: true, reason: `Age restriction enabled by ${interaction.user.tag}` });
      return interaction.reply({
        content: 'Age restriction has been enabled for this channel. Discord controls access according to its age-restriction rules.',
        ephemeral: true,
      });
    } catch (error) {
      console.error('[nsfw] Could not update channel age restriction:', error);
      return interaction.reply({
        content: 'I could not update this channel. Check that I have **Manage Channels** permission.',
        ephemeral: true,
      });
    }
  },
};

module.exports = { command };
