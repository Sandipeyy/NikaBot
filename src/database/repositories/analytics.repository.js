'use strict';

function createAnalyticsRepository(db) {
  const add = db.prepare(`INSERT INTO analytics_daily (guild_id, day, metric, metric_key, total)
    VALUES (?, ?, ?, ?, 1)
    ON CONFLICT(guild_id, day, metric, metric_key)
    DO UPDATE SET total = total + 1, updated_at = CURRENT_TIMESTAMP`);
  const ensureGuild = db.prepare('INSERT OR IGNORE INTO guilds (guild_id) VALUES (?)');
  const dayKey = date => date.toISOString().slice(0, 10);
  function record(guildId, metric, metricKey = '', at = new Date()) {
    if (!guildId || !['message', 'command', 'member_join', 'member_leave', 'moderation'].includes(metric)) return;
    const id = String(guildId);
    ensureGuild.run(id);
    add.run(id, dayKey(at), metric, String(metricKey || '').slice(0, 80));
  }
  function rangeDays(days) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    start.setUTCDate(start.getUTCDate() - days + 1);
    return dayKey(start);
  }
  function totals(guildId, days) {
    const start = rangeDays(days);
    return db.prepare(`SELECT
      COALESCE(SUM(CASE WHEN metric = 'message' THEN total ELSE 0 END), 0) AS messages,
      COALESCE(SUM(CASE WHEN metric = 'command' THEN total ELSE 0 END), 0) AS commands,
      COALESCE(SUM(CASE WHEN metric = 'member_join' THEN total ELSE 0 END), 0) AS joins,
      COALESCE(SUM(CASE WHEN metric = 'member_leave' THEN total ELSE 0 END), 0) AS leaves,
      COALESCE(SUM(CASE WHEN metric = 'moderation' THEN total ELSE 0 END), 0) AS moderation
      FROM analytics_daily WHERE day >= ? ${guildId ? 'AND guild_id = ?' : ''}`)
      .get(...(guildId ? [start, String(guildId)] : [start]));
  }
  function series(guildId, days) {
    const start = rangeDays(days);
    const rows = db.prepare(`SELECT day,
      SUM(CASE WHEN metric = 'message' THEN total ELSE 0 END) AS messages,
      SUM(CASE WHEN metric = 'command' THEN total ELSE 0 END) AS commands,
      SUM(CASE WHEN metric = 'member_join' THEN total ELSE 0 END) AS joins,
      SUM(CASE WHEN metric = 'member_leave' THEN total ELSE 0 END) AS leaves
      FROM analytics_daily WHERE day >= ? ${guildId ? 'AND guild_id = ?' : ''}
      GROUP BY day ORDER BY day ASC`)
      .all(...(guildId ? [start, String(guildId)] : [start]));
    const byDay = new Map(rows.map(row => [row.day, row]));
    const output = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() - i);
      const key = dayKey(date);
      output.push(byDay.get(key) || { day: key, messages: 0, commands: 0, joins: 0, leaves: 0 });
    }
    return output;
  }
  function topCommands(guildId, days, limit = 8) {
    return db.prepare(`SELECT metric_key AS command, SUM(total) AS uses FROM analytics_daily
      WHERE metric = 'command' AND day >= ? ${guildId ? 'AND guild_id = ?' : ''}
      GROUP BY metric_key ORDER BY uses DESC, metric_key ASC LIMIT ?`)
      .all(...(guildId ? [rangeDays(days), String(guildId), limit] : [rangeDays(days), limit]));
  }
  function moderationBreakdown(guildId, days) {
    return db.prepare(`SELECT metric_key AS action, SUM(total) AS uses FROM analytics_daily
      WHERE metric = 'moderation' AND day >= ? ${guildId ? 'AND guild_id = ?' : ''}
      GROUP BY metric_key ORDER BY uses DESC, metric_key ASC LIMIT 10`)
      .all(...(guildId ? [rangeDays(days), String(guildId)] : [rangeDays(days)]));
  }
  function guilds() {
    return db.prepare(`SELECT g.guild_id,
      COALESCE((SELECT SUM(total) FROM analytics_daily a WHERE a.guild_id = g.guild_id AND a.metric = 'message' AND a.day >= ?), 0) AS messages_7d,
      COALESCE((SELECT SUM(total) FROM analytics_daily a WHERE a.guild_id = g.guild_id AND a.metric = 'command' AND a.day >= ?), 0) AS commands_7d
      FROM guilds g ORDER BY messages_7d DESC, g.guild_id ASC`)
      .all(rangeDays(7), rangeDays(7));
  }
  function prune(retentionDays = 90) {
    return db.prepare('DELETE FROM analytics_daily WHERE day < ?').run(rangeDays(retentionDays)).changes;
  }
  return { record, totals, series, topCommands, moderationBreakdown, guilds, prune };
}
module.exports = { createAnalyticsRepository };
