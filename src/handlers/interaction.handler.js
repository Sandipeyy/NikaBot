'use strict';
const logger = require('../core/logger');

async function handleInteraction(client, interaction) {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  const reply = payload => interaction.deferred || interaction.replied
    ? interaction.followUp(payload)
    : interaction.reply(payload);

  if (!command) {
    await reply({ content: 'That command is not available right now.', ephemeral: true }).catch(() => {});
    return;
  }
  if (command.guildOnly && !interaction.guildId) {
    await reply({ content: 'This command can only be used in a server.', ephemeral: true });
    return;
  }

  try {
    await command.execute({
      client, db: client.db, config: client.config, interaction,
      guild: interaction.guild, channel: interaction.channel,
      member: interaction.member, user: interaction.user, args: [], reply,
    });
  } catch (error) {
    logger.error('Command /' + interaction.commandName + ' failed', error);
    await reply({ content: 'Something went wrong while running that command.', ephemeral: true }).catch(() => {});
  }
}
module.exports = { handleInteraction };
