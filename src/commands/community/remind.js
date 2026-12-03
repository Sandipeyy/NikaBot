'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { createReminderRepository } = require('../../database/repositories/reminder.repository');

function parseDuration(value) {
  const match = String(value || '').trim().match(/^(\d+)(m|h|d)$/iu);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const milliseconds = amount * (unit === 'm' ? 60000 : unit === 'h' ? 3600000 : 86400000);
  return milliseconds >= 60000 && milliseconds <= 30 * 86400000 ? milliseconds : null;
}

module.exports = {
  data: new SlashCommandBuilder().setName('remind').setDescription('Create and manage your reminders.')
    .addSubcommand(sub => sub.setName('create').setDescription('Set a reminder.')
      .addStringOption(option => option.setName('in').setDescription('Time from now, e.g. 20m, 3h or 1d').setRequired(true))
      .addStringOption(option => option.setName('message').setDescription('What should I remind you about?').setRequired(true).setMaxLength(1000)))
    .addSubcommand(sub => sub.setName('list').setDescription('List your pending reminders.'))
    .addSubcommand(sub => sub.setName('cancel').setDescription('Cancel one of your reminders.')
      .addIntegerOption(option => option.setName('id').setDescription('Reminder ID').setRequired(true).setMinValue(1))),
  guildOnly: true,

  async execute(ctx) {
    const { guild, channel, user, interaction, args, db } = ctx;
    const repo = createReminderRepository(db);
    const sub = interaction ? interaction.options.getSubcommand() : String(args[0] || 'list').toLowerCase();
    const reply = payload => ctx.reply(interaction ? { ...payload, ephemeral: true } : payload);

    if (sub === 'create') {
      const duration = interaction ? interaction.options.getString('in') : args[1];
      const message = interaction ? interaction.options.getString('message') : args.slice(2).join(' ');
      const milliseconds = parseDuration(duration);
      if (!milliseconds) return reply({ content: 'Choose a time from 1 minute to 30 days, such as 20m, 3h or 1d.' });
      if (!message || message.length > 1000) return reply({ content: 'Add a reminder message of up to 1,000 characters.' });
      const remindAt = new Date(Date.now() + milliseconds).toISOString();
      const id = repo.create(guild.id, channel.id, user.id, message, remindAt);
      return reply({ content: 'Reminder #' + id + ' set for <t:' + Math.floor(Date.parse(remindAt) / 1000) + ':F>.' });
    }

    if (sub === 'list') {
      const reminders = repo.list(guild.id, user.id);
      if (!reminders.length) return reply({ content: 'You have no pending reminders in this server.' });
      const lines = reminders.map(item => '**#' + item.reminder_id + '** · <t:' + Math.floor(Date.parse(item.remind_at) / 1000) + ':R> · ' + item.message.slice(0, 100));
      return reply({ content: '**Your pending reminders**\n' + lines.join('\n') });
    }

    if (sub === 'cancel') {
      const id = interaction ? interaction.options.getInteger('id') : Number(args[1]);
      if (!Number.isInteger(id) || id < 1) return reply({ content: 'Provide a valid reminder ID.' });
      return reply({ content: repo.cancel(guild.id, user.id, id) ? 'Reminder #' + id + ' cancelled.' : 'That reminder was not found or has already been delivered.' });
    }
    return reply({ content: 'Use /remind create, /remind list or /remind cancel.' });
  },
};
