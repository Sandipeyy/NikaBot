'use strict';

const logger = require('../core/logger');

async function handleInteraction(client, interaction) {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);

  if (!command) {
    await interaction.reply({ content: 'That command is not available right now.', ephemeral: true }).catch(() => {});
    return;
  }
  if (command.guildOnly && !interaction.guildId) {
    await interaction.reply({ content: 'This command can only be used in a server.', ephemeral: true });
    return;
  }

  try {
    await command.execute({
      client,
      db: client.db,
      config: client.config,
      interaction,
      guild: interaction.guild,
      user: interaction.user,
      args: [],
      reply: payload => interaction.reply(payload),
    });
  } catch (error) {
    logger.error('Command /' + interaction.commandName + ' failed', error);
    const payload = { content: 'Something went wrong while running that command.', ephemeral: true };
    if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
}

module.exports = { handleInteraction };
