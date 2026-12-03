'use strict';

const { handleInteraction } = require('../../handlers/interaction.handler');

module.exports = {
  name: 'interactionCreate',
  async execute(client, interaction) {
    await handleInteraction(client, interaction);
  },
};
