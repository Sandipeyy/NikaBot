const { ActivityType } = require('discord.js');
const { db } = require('./database');

const TYPES = Object.freeze({
  playing: ActivityType.Playing,
  listening: ActivityType.Listening,
  watching: ActivityType.Watching,
  competing: ActivityType.Competing,
  streaming: ActivityType.Streaming,
});
const STATUSES = new Set(['online', 'idle', 'dnd']);

db.exec(`
  CREATE TABLE IF NOT EXISTS bot_presence (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    activity_type TEXT NOT NULL,
    activity_text TEXT NOT NULL,
    status TEXT NOT NULL
  );
  INSERT OR IGNORE INTO bot_presence (id, activity_type, activity_text, status)
  VALUES (1, 'watching', 'NikaBot | /help', 'online');
`);

function get() {
  return db.prepare('SELECT activity_type, activity_text, status FROM bot_presence WHERE id=1').get();
}

function save(input) {
  const activityType = String(input.activity_type || '').trim().toLowerCase();
  const activityText = String(input.activity_text || '').trim();
  const status = String(input.status || '').trim().toLowerCase();

  if (!Object.hasOwn(TYPES, activityType)) {
    throw new Error('Choose a supported activity type.');
  }
  if (!activityText || activityText.length > 128) {
    throw new Error('Activity text must be between 1 and 128 characters.');
  }
  if (!STATUSES.has(status)) {
    throw new Error('Choose Online, Idle or Do Not Disturb.');
  }

  db.prepare(`
    INSERT INTO bot_presence (id, activity_type, activity_text, status)
    VALUES (1, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      activity_type=excluded.activity_type,
      activity_text=excluded.activity_text,
      status=excluded.status
  `).run(activityType, activityText, status);

  return get();
}

function apply(client) {
  if (!client?.user) throw new Error('NikaBot must be connected to Discord before changing its presence.');
  const config = get();
  const activity = {
    name: config.activity_text,
    type: TYPES[config.activity_type],
  };

  if (config.activity_type === 'streaming') {
    activity.url = process.env.STREAM_URL || 'https://twitch.tv/discord';
  }

  client.user.setPresence({
    activities: [activity],
    status: config.status,
  });
  return config;
}

module.exports = { get, save, apply };
