'use strict';

const { createReminderRepository } = require('../database/repositories/reminder.repository');
const logger = require('../core/logger');

async function deliverDueReminders(client) {
  const repository = createReminderRepository(client.db);
  const due = repository.due(new Date().toISOString());
  let delivered = 0;
  for (const reminder of due) {
    try {
      const channel = await client.channels.fetch(reminder.channel_id);
      if (!channel || !channel.isTextBased() || typeof channel.send !== 'function') {
        logger.warn('Reminder ' + reminder.reminder_id + ' is waiting because its channel is unavailable.');
        continue;
      }
      await channel.send({ content: '<@' + reminder.user_id + '> reminder: ' + reminder.message, allowedMentions: { users: [reminder.user_id] } });
      if (repository.markDelivered(reminder.reminder_id)) delivered += 1;
    } catch (error) {
      logger.warn('Could not deliver reminder ' + reminder.reminder_id + ': ' + error.message);
    }
  }
  return delivered;
}

function startReminderScheduler(client) {
  if (client.reminderTimer) clearInterval(client.reminderTimer);
  client.reminderTimer = setInterval(() => {
    if (client.reminderRunning) return;
    client.reminderRunning = true;
    deliverDueReminders(client)
      .catch(error => logger.error('Reminder scheduler failed', error))
      .finally(() => { client.reminderRunning = false; });
  }, 15000);
  client.reminderTimer.unref();
  return client.reminderTimer;
}

module.exports = { deliverDueReminders, startReminderScheduler };
