const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const DAY = 86400000;
const since = days => new Date(Date.now() - days * DAY).toISOString();
const fmt = value => Number(value || 0).toLocaleString("en-US");
const embed = title => new EmbedBuilder().setColor(0x5865F2).setTitle(title);

async function serverpulse(i,db) {
  const g=i.guild, cutoff=since(7), previousCutoff=since(14);
  const active=db.prepare("SELECT COUNT(*) count FROM message_activity WHERE guild_id=? AND last_message_at>=?").get(g.id,cutoff);
  const current=db.prepare("SELECT COALESCE(SUM(message_count),0) count FROM daily_activity WHERE guild_id=? AND day_utc>=?").get(g.id,cutoff.slice(0,10));
  const previous=db.prepare("SELECT COALESCE(SUM(message_count),0) count FROM daily_activity WHERE guild_id=? AND day_utc>=? AND day_utc<?").get(g.id,previousCutoff.slice(0,10),cutoff.slice(0,10));
  const joins=db.prepare("SELECT COUNT(*) count FROM member_events WHERE guild_id=? AND event_type='join' AND occurred_at>=?").get(g.id,cutoff);
  const leaves=db.prepare("SELECT COUNT(*) count FROM member_events WHERE guild_id=? AND event_type='leave' AND occurred_at>=?").get(g.id,cutoff);
  const e=embed("Server Pulse").setDescription("Observed activity since NikaBot began collecting data.").addFields(
    {name:"Members",value:fmt(g.memberCount),inline:true},{name:"Active members · 7d",value:fmt(active.count),inline:true},
    {name:"Messages · 7d",value:fmt(current.count),inline:true},{name:"Messages · previous 7d",value:fmt(previous.count),inline:true},
    {name:"Joins · 7d",value:fmt(joins.count),inline:true},{name:"Leaves · 7d",value:fmt(leaves.count),inline:true});
  await i.reply({embeds:[e]});
}
async function memberinsights(i,db) {
  const user=i.options.getUser("member",true);
  const row=db.prepare("SELECT message_count,last_message_at FROM message_activity WHERE guild_id=? AND user_id=?").get(i.guildId,user.id);
  const events=db.prepare("SELECT event_type,occurred_at FROM member_events WHERE guild_id=? AND user_id=? ORDER BY occurred_at DESC LIMIT 5").all(i.guildId,user.id);
  const e=embed("Member Insights · "+user.username).setThumbnail(user.displayAvatarURL()).addFields(
    {name:"Messages observed",value:fmt(row?.message_count),inline:true},
    {name:"Last message observed",value:row?"<t:"+Math.floor(new Date(row.last_message_at).getTime()/1000)+":R>":"No data collected yet",inline:true},
    {name:"Recent member events",value:events.length?events.map(x=>(x.event_type==="join"?"Joined":"Left")+" · <t:"+Math.floor(new Date(x.occurred_at).getTime()/1000)+":d>").join("\n"):"No events recorded since setup."});
  await i.reply({embeds:[e],ephemeral:true});
}
async function inactive(i,db) {
  const days=i.options.getInteger("days")||30, rows=db.prepare("SELECT user_id,last_message_at FROM message_activity WHERE guild_id=? AND last_message_at<? ORDER BY last_message_at ASC LIMIT 20").all(i.guildId,since(days));
  const lines=rows.map(x=>"<@"+x.user_id+"> · last seen <t:"+Math.floor(new Date(x.last_message_at).getTime()/1000)+":R>");
  const e=embed("Inactive Members · "+days+"+ days").setDescription(lines.length?lines.join("\n"):"No tracked members match this period.").setFooter({text:"Only members whose messages NikaBot has observed can be listed. Members who have never messaged are not included."});
  await i.reply({embeds:[e],ephemeral:true});
}
async function growthreport(i,db) {
  const days=i.options.getInteger("days")||30, rows=db.prepare("SELECT event_type,COUNT(*) count FROM member_events WHERE guild_id=? AND occurred_at>=? GROUP BY event_type").all(i.guildId,since(days));
  const counts=Object.fromEntries(rows.map(x=>[x.event_type,x.count])), joins=counts.join||0, leaves=counts.leave||0;
  const e=embed("Growth Report · "+days+" days").addFields({name:"Joins observed",value:fmt(joins),inline:true},{name:"Departures observed",value:fmt(leaves),inline:true},{name:"Net change",value:fmt(joins-leaves),inline:true}).setFooter({text:"Historical counts begin when NikaBot is added; earlier events are unavailable."});
  await i.reply({embeds:[e]});
}
async function serverhealth(i) {
  const g=i.guild; await g.channels.fetch(); await g.roles.fetch(); const me=await g.members.fetchMe();
  const required=[[PermissionFlagsBits.ViewChannel,"View Channels"],[PermissionFlagsBits.SendMessages,"Send Messages"],[PermissionFlagsBits.EmbedLinks,"Embed Links"],[PermissionFlagsBits.ReadMessageHistory,"Read Message History"]];
  const missing=required.filter(([p])=>!me.permissions.has(p)).map(([,n])=>n);
  const channels=g.channels.cache.filter(c=>c.isTextBased()&&c.guild), inaccessible=channels.filter(c=>!c.permissionsFor(me)?.has(PermissionFlagsBits.ViewChannel)).size;
  const e=embed("Server Health").addFields({name:"Channels",value:fmt(g.channels.cache.size),inline:true},{name:"Roles",value:fmt(g.roles.cache.size),inline:true},{name:"Bot permissions",value:missing.length?"Missing: "+missing.join(", "):"Core permissions available"},{name:"Text channels not visible to bot",value:fmt(inaccessible)});
  await i.reply({embeds:[e],ephemeral:true});
}
async function activitymap(i,db) {
  const rows=db.prepare("SELECT hour_utc,message_count FROM hourly_activity WHERE guild_id=? ORDER BY message_count DESC").all(i.guildId);
  const total=rows.reduce((n,x)=>n+x.message_count,0), lines=rows.slice(0,8).map(x=>"**"+String(x.hour_utc).padStart(2,"0")+":00 UTC** · "+fmt(x.message_count)+" messages");
  const e=embed("Activity Map").setDescription(lines.length?lines.join("\n"):"No message activity has been collected yet.").setFooter({text:fmt(total)+" observed messages · UTC hours · collection starts after bot installation"});
  await i.reply({embeds:[e]});
}
const commands=[
 {data:new SlashCommandBuilder().setName("serverpulse").setDescription("View server activity, engagement and recent growth."),execute:serverpulse},
 {data:new SlashCommandBuilder().setName("memberinsights").setDescription("View observed activity and contribution for a member.").addUserOption(o=>o.setName("member").setDescription("Member to inspect").setRequired(true)),execute:memberinsights},
 {data:new SlashCommandBuilder().setName("inactive").setDescription("Find tracked members who have not messaged recently.").addIntegerOption(o=>o.setName("days").setDescription("Inactive for at least this many days").setMinValue(1).setMaxValue(365)),execute:inactive},
 {data:new SlashCommandBuilder().setName("growthreport").setDescription("Report recorded member joins and departures.").addIntegerOption(o=>o.setName("days").setDescription("Look-back period in days").setMinValue(1).setMaxValue(365)),execute:growthreport},
 {data:new SlashCommandBuilder().setName("serverhealth").setDescription("Check the bot's channel access and core permissions."),execute:serverhealth},
 {data:new SlashCommandBuilder().setName("activitymap").setDescription("Show the busiest UTC hours based on observed messages."),execute:activitymap}
];
module.exports={commands};
