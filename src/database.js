const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
function openDatabase(filename = "./data/nikabot.sqlite") {
  const absolute = path.resolve(filename);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  const db = new Database(absolute);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS message_activity (guild_id TEXT NOT NULL, user_id TEXT NOT NULL, message_count INTEGER NOT NULL DEFAULT 0, last_message_at TEXT NOT NULL, PRIMARY KEY (guild_id, user_id));
    CREATE TABLE IF NOT EXISTS daily_activity (guild_id TEXT NOT NULL, day_utc TEXT NOT NULL, message_count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (guild_id, day_utc));
    CREATE TABLE IF NOT EXISTS hourly_activity (guild_id TEXT NOT NULL, hour_utc INTEGER NOT NULL, message_count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (guild_id, hour_utc));
    CREATE TABLE IF NOT EXISTS member_events (id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, user_id TEXT NOT NULL, event_type TEXT NOT NULL CHECK (event_type IN ('join', 'leave')), occurred_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS idx_member_events_guild_date ON member_events(guild_id, occurred_at);
  `);
  return db;
}
function recordMessage(db, guildId, userId, date) {
  const stamp = date.toISOString(), day = stamp.slice(0, 10), hour = date.getUTCHours();
  db.transaction(() => {
    db.prepare("INSERT INTO message_activity (guild_id,user_id,message_count,last_message_at) VALUES (?,?,1,?) ON CONFLICT(guild_id,user_id) DO UPDATE SET message_count=message_count+1,last_message_at=excluded.last_message_at").run(guildId,userId,stamp);
    db.prepare("INSERT INTO daily_activity (guild_id,day_utc,message_count) VALUES (?,?,1) ON CONFLICT(guild_id,day_utc) DO UPDATE SET message_count=message_count+1").run(guildId,day);
    db.prepare("INSERT INTO hourly_activity (guild_id,hour_utc,message_count) VALUES (?,?,1) ON CONFLICT(guild_id,hour_utc) DO UPDATE SET message_count=message_count+1").run(guildId,hour);
  })();
}
function recordMemberEvent(db,guildId,userId,eventType,date) {
  db.prepare("INSERT INTO member_events (guild_id,user_id,event_type,occurred_at) VALUES (?,?,?,?)").run(guildId,userId,eventType,date.toISOString());
}
module.exports = { openDatabase, recordMessage, recordMemberEvent };
