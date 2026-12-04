const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");
const net = require("node:net");
const embed = (title) => new EmbedBuilder().setColor(0x5865F2).setTitle(title);
const trim = (value) => String(value || "").trim();

function row(db, platform, target, guildId) {
  return db.prepare("SELECT * FROM integration_watches WHERE guild_id=? AND platform=? AND target=?").get(guildId, platform, target);
}
function save(db, platform, target, channelId, guildId, userId, lastId) {
  db.prepare("INSERT INTO integration_watches (guild_id,platform,target,channel_id,created_by,last_item_id,created_at) VALUES (?,?,?,?,?,?,?)")
    .run(guildId, platform, target, channelId, userId, lastId, new Date().toISOString());
}
function remove(db, platform, target, guildId) {
  return db.prepare("DELETE FROM integration_watches WHERE guild_id=? AND platform=? AND target=?").run(guildId, platform, target);
}
function list(db, platform, guildId) {
  const rows = db.prepare("SELECT target,channel_id FROM integration_watches WHERE guild_id=? AND platform=? ORDER BY created_at DESC LIMIT 15").all(guildId);
  return rows.length ? rows.map((item) => "• **" + item.target + "** · <#" + item.channel_id + ">").join("\n") : "Nothing is being watched yet.";
}
function watchGroup(name, description, optionName, optionDescription) {
  const option = (field) => field.setName(optionName).setDescription(optionDescription).setRequired(true);
  return (group) => group.setName(name).setDescription(description)
    .addSubcommand((sub) => sub.setName("add").setDescription("Add a watch").addStringOption(option))
    .addSubcommand((sub) => sub.setName("remove").setDescription("Remove a watch").addStringOption(option))
    .addSubcommand((sub) => sub.setName("list").setDescription("List current watches"));
}
async function githubLatest(repo) {
  const response = await fetch("https://api.github.com/repos/" + repo + "/releases/latest", { headers: { Accept: "application/vnd.github+json", "User-Agent": "NikaBot" }, signal: AbortSignal.timeout(10000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("GitHub HTTP " + response.status);
  const data = await response.json();
  return { id: String(data.id), title: data.name || data.tag_name, url: data.html_url };
}
async function github(i, db) {
  const action = i.options.getSubcommand(), repo = trim(i.options.getString("repository") || "").toLowerCase();
  if (action === "list") return i.reply({ embeds: [embed("GitHub Watches").setDescription(list(db, "github", i.guildId))], ephemeral: true });
  if (action === "remove") return i.reply({ content: remove(db, "github", repo, i.guildId).changes ? "Watch removed." : "That repository wasn't watched.", ephemeral: true });
  if (!/^[a-z0-9_.-]+\/[a-z0-9_.-]+$/.test(repo)) return i.reply({ content: "Use owner/name format.", ephemeral: true });
  if (row(db, "github", repo, i.guildId)) return i.reply({ content: "That repository is already watched.", ephemeral: true });
  await i.deferReply({ ephemeral: true });
  try {
    const latest = await githubLatest(repo);
    save(db, "github", repo, i.channelId, i.guildId, i.user.id, latest?.id || "none");
    return i.editReply("Now watching **" + repo + "** for new releases in this channel.");
  } catch (error) { console.error("GitHub watch:", error); return i.editReply("Couldn't check that repository. Confirm owner/name and try again."); }
}
async function youtubeLatest(id) {
  const response = await fetch("https://www.youtube.com/feeds/videos.xml?channel_id=" + encodeURIComponent(id), { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("YouTube HTTP " + response.status);
  const xml = await response.text(), entry = xml.match(/<entry>([\s\S]*?)<\/entry>/)?.[1];
  const videoId = entry?.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
  if (!videoId) return null;
  const decode = (value) => String(value || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  return { id: videoId, title: decode(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1]), author: decode(entry.match(/<name>([\s\S]*?)<\/name>/)?.[1]), url: "https://www.youtube.com/watch?v=" + videoId };
}
async function youtube(i, db) {
  const action = i.options.getSubcommand(), id = trim(i.options.getString("channel_id") || "");
  if (action === "list") return i.reply({ embeds: [embed("YouTube Subscriptions").setDescription(list(db, "youtube", i.guildId))], ephemeral: true });
  if (action === "remove") return i.reply({ content: remove(db, "youtube", id, i.guildId).changes ? "Subscription removed." : "That channel wasn't subscribed.", ephemeral: true });
  if (!/^UC[A-Za-z0-9_-]{22}$/.test(id)) return i.reply({ content: "Enter a 24-character YouTube channel ID starting with UC.", ephemeral: true });
  if (row(db, "youtube", id, i.guildId)) return i.reply({ content: "That channel is already subscribed.", ephemeral: true });
  await i.deferReply({ ephemeral: true });
  try { const latest = await youtubeLatest(id); save(db, "youtube", id, i.channelId, i.guildId, i.user.id, latest?.id || "none"); return i.editReply("Subscribed to **" + id + "**. New uploads will be posted here."); }
  catch (error) { console.error("YouTube subscribe:", error); return i.editReply("Couldn't read that channel's public upload feed. Check its channel ID."); }
}
let twitchToken = null, twitchExpiry = 0;
async function getTwitchToken() {
  if (twitchToken && Date.now() < twitchExpiry) return twitchToken;
  const id = process.env.TWITCH_CLIENT_ID, secret = process.env.TWITCH_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Twitch credentials missing");
  const response = await fetch("https://id.twitch.tv/oauth2/token?client_id=" + encodeURIComponent(id) + "&client_secret=" + encodeURIComponent(secret) + "&grant_type=client_credentials", { method: "POST", signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Twitch token HTTP " + response.status);
  const data = await response.json(); twitchToken = data.access_token; twitchExpiry = Date.now() + Math.max(60, data.expires_in - 120) * 1000;
  return twitchToken;
}
async function twitchLive(username) {
  const token = await getTwitchToken();
  const response = await fetch("https://api.twitch.tv/helix/streams?user_login=" + encodeURIComponent(username), { headers: { "Client-ID": process.env.TWITCH_CLIENT_ID, Authorization: "Bearer " + token }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Twitch API HTTP " + response.status);
  const stream = (await response.json()).data?.[0];
  return stream ? { id: stream.id, title: stream.title, game: stream.game_name } : null;
}
async function twitch(i, db) {
  const action = i.options.getSubcommand(), username = trim(i.options.getString("username") || "").toLowerCase();
  if (action === "list") return i.reply({ embeds: [embed("Twitch Watches").setDescription(list(db, "twitch", i.guildId))], ephemeral: true });
  if (action === "remove") return i.reply({ content: remove(db, "twitch", username, i.guildId).changes ? "Watch removed." : "That channel wasn't watched.", ephemeral: true });
  if (!/^[a-z0-9_]{1,25}$/.test(username)) return i.reply({ content: "Enter a valid Twitch username.", ephemeral: true });
  if (row(db, "twitch", username, i.guildId)) return i.reply({ content: "That channel is already watched.", ephemeral: true });
  await i.deferReply({ ephemeral: true });
  try { const live = await twitchLive(username); save(db, "twitch", username, i.channelId, i.guildId, i.user.id, live ? "live:" + live.id : "offline"); return i.editReply("Now watching **" + username + "** for stream starts."); }
  catch (error) { console.error("Twitch watch:", error); return i.editReply("Couldn't set up Twitch watch. Check the app credentials and username."); }
}
async function webhook(i) {
  if (!i.memberPermissions?.has(PermissionFlagsBits.ManageWebhooks)) return i.reply({ content: "You need Manage Webhooks.", ephemeral: true });
  const channel = i.options.getChannel("channel") || i.channel;
  if (!channel?.isTextBased() || typeof channel.createWebhook !== "function") return i.reply({ content: "Choose a text channel that supports webhooks.", ephemeral: true });
  await i.deferReply({ ephemeral: true });
  try { const hook = await channel.createWebhook({ name: trim(i.options.getString("name", true)).slice(0, 80), reason: "Created by " + i.user.tag }); return i.editReply({ content: "Webhook created for <#" + channel.id + ">. Keep this URL private; anyone with it can post through the webhook.\n" + hook.url, allowedMentions: { parse: [] } }); }
  catch (error) { console.error("Webhook create:", error); return i.editReply("Discord couldn't create the webhook. Check Manage Webhooks permission."); }
}
async function jsonFormat(i) {
  try { const value = JSON.stringify(JSON.parse(i.options.getString("json", true)), null, 2); if (value.length > 1800) return i.reply({ content: "Formatted JSON is too long for one message.", ephemeral: true }); return i.reply({ content: "```json\n" + value + "\n```", ephemeral: true }); }
  catch (error) { const position = error.message.match(/position (\d+)/i)?.[1]; return i.reply({ content: "That isn't valid JSON." + (position ? " Error near character " + position + "." : ""), ephemeral: true }); }
}
async function urlInspect(i) {
  let url; try { url = new URL(trim(i.options.getString("url", true))); } catch { return i.reply({ content: "Enter a complete URL beginning with https:// or http://.", ephemeral: true }); }
  if (!["http:", "https:"].includes(url.protocol)) return i.reply({ content: "Only HTTP and HTTPS URLs can be inspected.", ephemeral: true });
  const warnings = [];
  if (url.protocol !== "https:") warnings.push("The address does not use HTTPS.");
  if (url.username || url.password) warnings.push("The URL contains embedded login credentials.");
  if (net.isIP(url.hostname)) warnings.push("The host is an IP address, not a domain name.");
  if (url.hostname.split(".").some((part) => part.startsWith("xn--"))) warnings.push("The domain contains an internationalised label.");
  const fields = [{ name: "Host", value: url.hostname, inline: true }, { name: "Protocol", value: url.protocol.slice(0, -1).toUpperCase(), inline: true }, { name: "Port", value: url.port || "Default", inline: true }, { name: "Path", value: (url.pathname || "/").slice(0, 900) }, { name: "Query parameters", value: String([...url.searchParams.keys()].length), inline: true }, { name: "Fragment", value: url.hash || "None", inline: true }];
  return i.reply({ embeds: [embed("URL Inspection").setDescription(warnings.length ? warnings.map((x) => "• " + x).join("\n") : "No basic URL-format warnings found.").addFields(fields).setFooter({ text: "Checks URL structure only. It does not visit the site or certify safety." })], ephemeral: true });
}
const commands = [
  { data: new SlashCommandBuilder().setName("github").setDescription("Watch GitHub repositories for releases.").addSubcommandGroup(watchGroup("watch", "Manage repository watches.", "repository", "Repository in owner/name format")), execute: github },
  { data: new SlashCommandBuilder().setName("youtube").setDescription("Follow YouTube channel uploads.").addSubcommandGroup(watchGroup("subscribe", "Manage channel subscriptions.", "channel_id", "YouTube channel ID")), execute: youtube },
  { data: new SlashCommandBuilder().setName("twitch").setDescription("Get notified when Twitch channels go live.").addSubcommandGroup(watchGroup("watch", "Manage Twitch watches.", "username", "Twitch username")), execute: twitch },
  { data: new SlashCommandBuilder().setName("webhook").setDescription("Create a Discord channel webhook.").addSubcommand((sub) => sub.setName("create").setDescription("Create a webhook.").addStringOption((field) => field.setName("name").setDescription("Webhook name").setRequired(true).setMaxLength(80)).addChannelOption((field) => field.setName("channel").setDescription("Target text channel"))), execute: webhook },
  { data: new SlashCommandBuilder().setName("json").setDescription("Format and validate JSON.").addSubcommand((sub) => sub.setName("format").setDescription("Format a JSON value.").addStringOption((field) => field.setName("json").setDescription("JSON to format").setRequired(true).setMaxLength(4000))), execute: jsonFormat },
  { data: new SlashCommandBuilder().setName("url").setDescription("Inspect URL structure without opening it.").addSubcommand((sub) => sub.setName("inspect").setDescription("Inspect a URL.").addStringOption((field) => field.setName("url").setDescription("Complete HTTP or HTTPS URL").setRequired(true).setMaxLength(2048))), execute: urlInspect },
];
async function announce(client, channelId, payload) {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (channel?.isTextBased()) await channel.send({ ...payload, allowedMentions: { parse: [] } });
}
async function checkIntegrations(client, db) {
  const watches = db.prepare("SELECT * FROM integration_watches ORDER BY platform, created_at").all();
  for (const watch of watches) {
    try {
      if (watch.platform === "github") {
        const latest = await githubLatest(watch.target); if (!latest) continue;
        if (!watch.last_item_id) db.prepare("UPDATE integration_watches SET last_item_id=? WHERE guild_id=? AND platform=? AND target=?").run(latest.id, watch.guild_id, watch.platform, watch.target);
        else if (watch.last_item_id === "none" || latest.id !== watch.last_item_id) { await announce(client, watch.channel_id, { embeds: [embed("New GitHub Release").setDescription("**" + watch.target + "**\\n[" + latest.title + "](" + latest.url + ")")] }); db.prepare("UPDATE integration_watches SET last_item_id=? WHERE guild_id=? AND platform=? AND target=?").run(latest.id, watch.guild_id, watch.platform, watch.target); }
      
} else if (watch.platform === "youtube") {
        const latest = await youtubeLatest(watch.target); if (!latest) continue;
        if (!watch.last_item_id) db.prepare("UPDATE integration_watches SET last_item_id=? WHERE guild_id=? AND platform=? AND target=?").run(latest.id, watch.guild_id, watch.platform, watch.target);
        else if (watch.last_item_id === "none" || latest.id !== watch.last_item_id) { await announce(client, watch.channel_id, { embeds: [embed("New YouTube Upload").setDescription("**" + latest.author + "**\\n[" + latest.title + "](" + latest.url + ")")] }); db.prepare("UPDATE integration_watches SET last_item_id=? WHERE guild_id=? AND platform=? AND target=?").run(latest.id, watch.guild_id, watch.platform, watch.target); }
      } else if (watch.platform === "twitch") {
        const live = await twitchLive(watch.target), state = live ? "live:" + live.id : "offline";
        if (watch.last_item_id === "offline" && live) await announce(client, watch.channel_id, { embeds: [embed("Twitch Stream Is Live").setDescription("**" + watch.target + "** is live now.\n" + live.title + "\n" + live.game + "\nhttps://www.twitch.tv/" + watch.target)] });
        if (state !== watch.last_item_id) db.prepare("UPDATE integration_watches SET last_item_id=? WHERE guild_id=? AND platform=? AND target=?").run(state, watch.guild_id, watch.platform, watch.target);
      }
    } catch (error) { console.error("Integration check failed:", watch.platform, watch.target, error.message); }
  }
}
module.exports = { commands, checkIntegrations };
