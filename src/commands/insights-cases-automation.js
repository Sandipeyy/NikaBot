const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const embed = (title) => new EmbedBuilder().setColor(0x5865F2).setTitle(title);
const relative = (value) => "<t:" + Math.floor(new Date(value).getTime() / 1000) + ":R>";
const canModerate = (i) => i.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);

async function insights(i, db) {
  const days = i.options.getInteger("days") || 7;
  const start = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const previousStart = new Date(Date.now() - days * 2 * 86400000).toISOString().slice(0, 10);
  const cutoff = new Date(Date.now() - days * 86400000).toISOString();
  const current = db.prepare("SELECT COALESCE(SUM(message_count), 0) total FROM daily_activity WHERE guild_id = ? AND day_utc >= ?").get(i.guildId, start).total;
  const previous = db.prepare("SELECT COALESCE(SUM(message_count), 0) total FROM daily_activity WHERE guild_id = ? AND day_utc >= ? AND day_utc < ?").get(i.guildId, previousStart, start).total;
  const active = db.prepare("SELECT COUNT(*) total FROM message_activity WHERE guild_id = ? AND last_message_at >= ?").get(i.guildId, cutoff).total;
  const top = db.prepare("SELECT user_id, SUM(message_count) AS message_count FROM user_daily_activity WHERE guild_id = ? AND day_utc >= ? GROUP BY user_id ORDER BY message_count DESC LIMIT 5").all(i.guildId, start);
  const peak = db.prepare("SELECT hour_utc, message_count FROM hourly_activity WHERE guild_id = ? ORDER BY message_count DESC LIMIT 1").get(i.guildId);
  const trend = previous === 0 ? (current ? "New activity in this period" : "No recorded activity") : Math.abs((current - previous) / previous * 100).toFixed(1) + "% " + (current >= previous ? "up" : "down") + " from the previous period";
  const leaders = top.map((row, n) => (n + 1) + ". <@" + row.user_id + "> · " + row.message_count.toLocaleString("en-US") + " messages");
  const result = embed("Server Insights · " + days + " days")
    .setDescription("A comparison of message activity recorded by NikaBot. Tracking begins when the bot is online in this server.")
    .addFields(
      { name: "Messages", value: current.toLocaleString("en-US"), inline: true },
      { name: "Active members", value: active.toLocaleString("en-US"), inline: true },
      { name: "Daily average", value: Math.round(current / days).toLocaleString("en-US"), inline: true },
      { name: "Activity trend", value: trend },
      { name: "Most active members", value: leaders.length ? leaders.join("\n") : "No activity recorded in this period." },
      { name: "Busiest recorded hour", value: peak ? String(peak.hour_utc).padStart(2, "0") + ":00 UTC · " + peak.message_count.toLocaleString("en-US") + " messages" : "Not enough data yet." },
    )
    .setFooter({ text: "Server-wide totals. Older activity from before installation is unavailable." });
  return i.reply({ embeds: [result], ephemeral: true });
}

async function cases(i, db) {
  const sub = i.options.getSubcommand();
  if (!canModerate(i)) return i.reply({ content: "You need Moderate Members to access moderation cases.", ephemeral: true });

  if (sub === "create") {
    const member = i.options.getUser("member", true);
    const action = i.options.getString("action", true);
    const reason = i.options.getString("reason", true).trim();
    const duration = i.options.getString("duration");
    if (reason.length < 5) return i.reply({ content: "Add a reason of at least 5 characters.", ephemeral: true });
    const result = db.prepare("INSERT INTO moderation_cases (guild_id,user_id,moderator_id,action,reason,duration,status,created_at) VALUES (?,?,?,?,?,?,'open',?)")
      .run(i.guildId, member.id, i.user.id, action, reason, duration || null, new Date().toISOString());
    return i.reply({
      embeds: [embed("Moderation Case #" + result.lastInsertRowid)
        .setDescription("Case record saved. This command documents an action; it does not apply a timeout, kick, or ban.")
        .addFields(
          { name: "Member", value: member.toString(), inline: true },
          { name: "Action recorded", value: action, inline: true },
          { name: "Duration", value: duration || "Not specified", inline: true },
          { name: "Moderator", value: i.user.toString(), inline: true },
          { name: "Status", value: "Open", inline: true },
          { name: "Reason", value: reason },
        )],
      ephemeral: true,
    });
  }

  if (sub === "list") {
    const member = i.options.getUser("member");
    const status = i.options.getString("status");
    let query = "SELECT id,user_id,action,status,reason,created_at FROM moderation_cases WHERE guild_id = ?";
    const params = [i.guildId];
    if (member) { query += " AND user_id = ?"; params.push(member.id); }
    if (status) { query += " AND status = ?"; params.push(status); }
    query += " ORDER BY id DESC LIMIT 10";
    const rows = db.prepare(query).all(...params);
    const lines = rows.map(row => "**#" + row.id + "** · " + row.action + " · " + row.status + " · <@" + row.user_id + "> · " + relative(row.created_at) + "\n" + row.reason.slice(0, 150));
    return i.reply({ embeds: [embed("Moderation Cases").setDescription(lines.length ? lines.join("\n\n") : "No cases match those filters.")], ephemeral: true });
  }

  if (sub === "view") {
    const id = i.options.getInteger("id", true);
    const row = db.prepare("SELECT * FROM moderation_cases WHERE guild_id = ? AND id = ?").get(i.guildId, id);
    if (!row) return i.reply({ content: "Case #" + id + " was not found.", ephemeral: true });
    return i.reply({
      embeds: [embed("Moderation Case #" + row.id).setDescription(row.reason).addFields(
        { name: "Member", value: "<@" + row.user_id + ">", inline: true },
        { name: "Moderator", value: "<@" + row.moderator_id + ">", inline: true },
        { name: "Action", value: row.action, inline: true },
        { name: "Duration", value: row.duration || "Not specified", inline: true },
        { name: "Status", value: row.status, inline: true },
        { name: "Created", value: relative(row.created_at), inline: true },
        { name: "Resolution", value: row.resolution || "No resolution recorded." },
      )],
      ephemeral: true,
    });
  }

  const id = i.options.getInteger("id", true);
  const resolution = i.options.getString("resolution", true).trim();
  const result = db.prepare("UPDATE moderation_cases SET status='closed',resolution=?,closed_by=?,closed_at=? WHERE guild_id=? AND id=? AND status='open'")
    .run(resolution, i.user.id, new Date().toISOString(), i.guildId, id);
  return i.reply({ content: result.changes ? "Case #" + id + " has been closed." : "No open case with that ID was found.", ephemeral: true });
}

async function automate(i, db) {
  const sub = i.options.getSubcommand();
  if (sub === "create") {
    const hours = i.options.getInteger("hours", true);
    const message = i.options.getString("message", true).trim();
    const channel = i.options.getChannel("channel") || i.channel;
    if (!channel?.isTextBased()) return i.reply({ content: "Choose a text channel for the scheduled message.", ephemeral: true });
    const count = db.prepare("SELECT COUNT(*) AS total FROM automations WHERE guild_id = ? AND user_id = ?").get(i.guildId, i.user.id).total;
    if (count >= 5) return i.reply({ content: "You can have up to 5 active automations. Delete one before creating another.", ephemeral: true });
    const due = new Date(Date.now() + hours * 3600000).toISOString();
    const result = db.prepare("INSERT INTO automations (guild_id,user_id,channel_id,message,interval_hours,next_run_at,enabled,created_at) VALUES (?,?,?,?,?,?,1,?)")
      .run(i.guildId, i.user.id, channel.id, message, hours, due, new Date().toISOString());
    return i.reply({ content: "Automation #" + result.lastInsertRowid + " is set. It will post in " + channel.toString() + " every " + hours + " hour(s), starting <t:" + Math.floor(new Date(due).getTime() / 1000) + ":F>.", ephemeral: true });
  }

  if (sub === "list") {
    const rows = db.prepare("SELECT id,channel_id,message,interval_hours,next_run_at,enabled FROM automations WHERE guild_id=? AND user_id=? ORDER BY id DESC LIMIT 10").all(i.guildId, i.user.id);
    const lines = rows.map(row => "**#" + row.id + "** · " + (row.enabled ? "Active" : "Paused") + " · every " + row.interval_hours + "h · <#" + row.channel_id + ">\nNext: " + relative(row.next_run_at) + "\n" + row.message.slice(0, 140));
    return i.reply({ embeds: [embed("Your Automations").setDescription(lines.length ? lines.join("\n\n") : "You have no scheduled automations.")], ephemeral: true });
  }

  const id = i.options.getInteger("id", true);
  const result = db.prepare("DELETE FROM automations WHERE guild_id=? AND user_id=? AND id=?").run(i.guildId, i.user.id, id);
  return i.reply({ content: result.changes ? "Automation #" + id + " deleted." : "That automation was not found in your list.", ephemeral: true });
}

const commands = [
  { data: new SlashCommandBuilder().setName("insights").setDescription("Compare server activity and highlight engagement trends.").addIntegerOption(o => o.setName("days").setDescription("Period to analyse").setMinValue(1).setMaxValue(90)), execute: insights },
  { data: new SlashCommandBuilder().setName("cases").setDescription("Create and review a structured moderation case history.")
    .addSubcommand(s => s.setName("create").setDescription("Record a moderation action").addUserOption(o => o.setName("member").setDescription("Member involved").setRequired(true)).addStringOption(o => o.setName("action").setDescription("Action being recorded").setRequired(true).addChoices({name:"Warning",value:"warning"},{name:"Timeout",value:"timeout"},{name:"Kick",value:"kick"},{name:"Ban",value:"ban"},{name:"Other",value:"other"})).addStringOption(o => o.setName("reason").setDescription("Reason for the action").setRequired(true).setMaxLength(1000)).addStringOption(o => o.setName("duration").setDescription("Optional duration, e.g. 1 hour").setMaxLength(80)))
    .addSubcommand(s => s.setName("list").setDescription("List recent cases").addUserOption(o => o.setName("member").setDescription("Filter by member")).addStringOption(o => o.setName("status").setDescription("Filter by status").addChoices({name:"Open",value:"open"},{name:"Closed",value:"closed"})))
    .addSubcommand(s => s.setName("view").setDescription("View a case in detail").addIntegerOption(o => o.setName("id").setDescription("Case number").setRequired(true).setMinValue(1)))
    .addSubcommand(s => s.setName("close").setDescription("Close a case with a resolution").addIntegerOption(o => o.setName("id").setDescription("Case number").setRequired(true).setMinValue(1)).addStringOption(o => o.setName("resolution").setDescription("How the case was resolved").setRequired(true).setMaxLength(500))), execute: cases },
  { data: new SlashCommandBuilder().setName("automate").setDescription("Schedule recurring personal messages in a server channel.")
    .addSubcommand(s => s.setName("create").setDescription("Create a recurring message").addIntegerOption(o => o.setName("hours").setDescription("Repeat interval in hours").setRequired(true).setMinValue(1).setMaxValue(168)).addStringOption(o => o.setName("message").setDescription("Message to post").setRequired(true).setMaxLength(1000)).addChannelOption(o => o.setName("channel").setDescription("Where to post; defaults to this channel")))
    .addSubcommand(s => s.setName("list").setDescription("List your recurring messages"))
    .addSubcommand(s => s.setName("delete").setDescription("Delete one of your automations").addIntegerOption(o => o.setName("id").setDescription("Automation number").setRequired(true).setMinValue(1))), execute: automate },
];
module.exports = { commands };
