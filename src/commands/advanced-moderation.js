const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType, AutoModerationRuleTriggerType, AutoModerationRuleEventType, AutoModerationActionType } = require("discord.js");
const makeEmbed = title => new EmbedBuilder().setColor(0x5865F2).setTitle(title);
const ago = date => "<t:" + Math.floor(new Date(date).getTime()/1000) + ":R>";
const allowed = (i,p) => i.memberPermissions?.has(p);

async function modhistory(i) {
 if(!allowed(i,PermissionFlagsBits.ViewAuditLog)) return i.reply({content:"You need View Audit Log.",ephemeral:true});
 const user=i.options.getUser("member",true), logs=await i.guild.fetchAuditLogs({limit:100});
 const rows=[...logs.entries.values()].filter(x=>x.target?.id===user.id).slice(0,15);
 const lines=rows.map(x=>"**"+String(x.action).replaceAll("_"," ").toLowerCase()+"** · by <@"+x.executorId+"> · "+ago(x.createdAt)+(x.reason?" — "+x.reason.slice(0,100):""));
 await i.reply({embeds:[makeEmbed("Moderation History · "+user.username).setDescription(lines.length?lines.join("\n"):"No matching entries in the latest 100 audit-log entries.").setFooter({text:"Discord audit logs are limited and may not contain every past action."})],ephemeral:true});
}

async function appeal(i,db) {
 const sub=i.options.getSubcommand();
 if(sub==="submit"){
  const message=i.options.getString("message",true).trim();
  if(message.length<20)return i.reply({content:"Please provide at least 20 characters.",ephemeral:true});
  const result=db.prepare("INSERT INTO appeals(guild_id,user_id,message,status,created_at) VALUES(?,?,?,'pending',?)").run(i.guildId,i.user.id,message,new Date().toISOString());
  await i.reply({content:"Appeal submitted. Reference: **#"+result.lastInsertRowid+"**.",ephemeral:true});
  const channel = process.env.APPEAL_CHANNEL_ID
   ? await i.guild.channels.fetch(process.env.APPEAL_CHANNEL_ID).catch(() => null)
   : null;
  if (channel?.isTextBased()) {
   try {
    await channel.send({
     embeds: [
      makeEmbed("New Moderation Appeal")
       .setDescription(message)
       .addFields(
        { name: "Reference", value: "#" + result.lastInsertRowid, inline: true },
        { name: "Member", value: "<@" + i.user.id + ">", inline: true },
       ),
     ],
    });
   } catch (error) {
    console.error("Appeal notification failed:", error);
   }
  }
  return;
 }
 if(!allowed(i,PermissionFlagsBits.ModerateMembers))return i.reply({content:"You need Moderate Members to review appeals.",ephemeral:true});
 if(sub==="list"){
  const rows=db.prepare("SELECT id,user_id,message,created_at FROM appeals WHERE guild_id=? AND status='pending' ORDER BY id LIMIT 10").all(i.guildId);
  return i.reply({embeds:[makeEmbed("Pending Appeals").setDescription(rows.length?rows.map(x=>"**#"+x.id+"** · <@"+x.user_id+"> · "+ago(x.created_at)+"\n"+x.message.slice(0,220)).join("\n\n"):"No pending appeals.")],ephemeral:true});
 }
 const id=i.options.getInteger("id",true), decision=i.options.getString("decision",true);
 const row=db.prepare("SELECT id FROM appeals WHERE guild_id=? AND id=? AND status='pending'").get(i.guildId,id);
 if(!row)return i.reply({content:"Pending appeal not found.",ephemeral:true});
 db.prepare("UPDATE appeals SET status=?,reviewed_by=?,reviewed_at=? WHERE guild_id=? AND id=?").run(decision,i.user.id,new Date().toISOString(),i.guildId,id);
 await i.reply({content:"Appeal #"+id+" marked "+decision+".",ephemeral:true});
}

async function automodCreate(i) {
 if(!allowed(i,PermissionFlagsBits.ManageGuild))return i.reply({content:"You need Manage Server.",ephemeral:true});
 const words=i.options.getString("keywords",true).split(",").map(x=>x.trim()).filter(Boolean);
 if(!words.length||words.length>100)return i.reply({content:"Provide 1–100 comma-separated keywords.",ephemeral:true});
 const actions=[{type:AutoModerationActionType.BlockMessage}], channel=i.options.getChannel("alert_channel");
 if(channel)actions.push({type:AutoModerationActionType.SendAlertMessage,metadata:{channel:channel.id}});
 const rule=await i.guild.autoModerationRules.create({name:i.options.getString("name",true).slice(0,100),eventType:AutoModerationRuleEventType.MessageSend,triggerType:AutoModerationRuleTriggerType.Keyword,triggerMetadata:{keywordFilter:words},actions,enabled:true});
 await i.reply({content:"Created AutoMod rule **"+rule.name+"** with "+words.length+" keyword(s).",ephemeral:true});
}
async function automodTest(i) {
 if(!allowed(i,PermissionFlagsBits.ManageGuild))return i.reply({content:"You need Manage Server.",ephemeral:true});
 const sample=i.options.getString("text",true), rules=await i.guild.autoModerationRules.fetch(), matches=[];
 for(const rule of rules.values()){const found=(rule.triggerMetadata?.keywordFilter||[]).filter(w=>sample.toLowerCase().includes(w.toLowerCase()));if(found.length)matches.push("**"+rule.name+"**: "+found.join(", "));}
 await i.reply({embeds:[makeEmbed("AutoMod Test").setDescription(matches.length?matches.join("\n"):"No configured keyword rules matched.").setFooter({text:"Simulation only; Discord performs additional platform-side checks."})],ephemeral:true});
}
async function raidcheck(i,db) {
 if(!allowed(i,PermissionFlagsBits.KickMembers))return i.reply({content:"You need Kick Members.",ephemeral:true});
 const minutes=i.options.getInteger("minutes")||10, rows=db.prepare("SELECT user_id,occurred_at FROM member_events WHERE guild_id=? AND event_type='join' AND occurred_at>=? ORDER BY occurred_at DESC LIMIT 50").all(i.guildId,new Date(Date.now()-minutes*60000).toISOString());
 const signal=rows.length>=10?"High join volume — investigate.":rows.length>=5?"Elevated join volume — monitor.":"No obvious join spike recorded.";
 await i.reply({embeds:[makeEmbed("Raid Check").addFields({name:"Joins · "+minutes+" min",value:String(rows.length),inline:true},{name:"Signal",value:signal},{name:"Recent arrivals",value:rows.length?rows.slice(0,10).map(x=>"<@"+x.user_id+"> · "+ago(x.occurred_at)).join("\n"):"None recorded."}).setFooter({text:"A signal is not proof of a raid. Tracking starts when NikaBot is online."})],ephemeral:true});
}
async function lockdown(i,db) {
 if(!allowed(i,PermissionFlagsBits.ManageChannels))return i.reply({content:"You need Manage Channels.",ephemeral:true});
 const target=i.options.getChannel("target",true), action=i.options.getString("action",true);
 if(target.type===ChannelType.GuildCategory)await i.guild.channels.fetch();
 const channels=target.type===ChannelType.GuildCategory?[...target.children.cache.values()].filter(c=>c.isTextBased()):[target];
 if(!channels.length)return i.reply({content:"No text channels found in that target.",ephemeral:true});
 const everyone=i.guild.roles.everyone;let changed=0;
 for(const channel of channels){
  if(action==="lock"){
   if(db.prepare("SELECT 1 FROM lockdown_snapshots WHERE guild_id=? AND channel_id=?").get(i.guildId,channel.id))continue;
   const overwrite=channel.permissionOverwrites.cache.get(everyone.id), snapshot=overwrite?{allow:overwrite.allow.bitfield.toString(),deny:overwrite.deny.bitfield.toString()}:{allow:"0",deny:"0"};
   db.prepare("INSERT INTO lockdown_snapshots(guild_id,channel_id,overwrite_json,created_at) VALUES(?,?,?,?)").run(i.guildId,channel.id,JSON.stringify(snapshot),new Date().toISOString());
   await channel.permissionOverwrites.edit(everyone,{SendMessages:false,SendMessagesInThreads:false,CreatePublicThreads:false,CreatePrivateThreads:false},{reason:"NikaBot lockdown by "+i.user.tag});changed++;
  }else{
   const saved=db.prepare("SELECT overwrite_json FROM lockdown_snapshots WHERE guild_id=? AND channel_id=?").get(i.guildId,channel.id);if(!saved)continue;
   const snap=JSON.parse(saved.overwrite_json);
   const permissions=[PermissionFlagsBits.SendMessages,PermissionFlagsBits.SendMessagesInThreads,PermissionFlagsBits.CreatePublicThreads,PermissionFlagsBits.CreatePrivateThreads];
   const restored={};for(const [index,key] of ["SendMessages","SendMessagesInThreads","CreatePublicThreads","CreatePrivateThreads"].entries()){const bit=BigInt(permissions[index]);restored[key]=(BigInt(snap.deny)&bit)!==0n?false:(BigInt(snap.allow)&bit)!==0n?true:null;}
   await channel.permissionOverwrites.edit(everyone,restored,{reason:"NikaBot lockdown lifted by "+i.user.tag});
   db.prepare("DELETE FROM lockdown_snapshots WHERE guild_id=? AND channel_id=?").run(i.guildId,channel.id);changed++;
  }
 }
 await i.reply({content:(action==="lock"?"Locked ":"Unlocked ")+changed+" channel(s) in **"+target.name+"**.",ephemeral:true});
}
async function modstats(i) {
 if(!allowed(i,PermissionFlagsBits.ViewAuditLog))return i.reply({content:"You need View Audit Log.",ephemeral:true});
 const days=i.options.getInteger("days")||7, logs=await i.guild.fetchAuditLogs({limit:100}), cutoff=Date.now()-days*86400000;
 const recent=[...logs.entries.values()].filter(x=>x.createdTimestamp>=cutoff), counts=new Map();
 for(const entry of recent){const id=entry.executorId||"unknown";counts.set(id,(counts.get(id)||0)+1);}
 const top=[...counts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8);
 await i.reply({embeds:[makeEmbed("Moderator Activity · "+days+" days").addFields({name:"Entries reviewed",value:String(recent.length),inline:true},{name:"Moderators seen",value:String(counts.size),inline:true}).setDescription(top.length?top.map(([id,n],index)=>(index+1)+". <@"+id+"> · "+n+" action(s)").join("\n"):"No recent entries in the latest 100 audit records.").setFooter({text:"Audit-log sample; not every entry is necessarily a moderation action."})],ephemeral:true});
}

const commands=[
 {data:new SlashCommandBuilder().setName("modhistory").setDescription("View recent audit history for a member.").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)),execute:modhistory},
 {data:new SlashCommandBuilder().setName("appeal").setDescription("Submit or review moderation appeals.")
  .addSubcommand(s=>s.setName("submit").setDescription("Submit an appeal").addStringOption(o=>o.setName("message").setDescription("Explain why the action should be reviewed").setRequired(true).setMaxLength(1500)))
  .addSubcommand(s=>s.setName("list").setDescription("List pending appeals"))
  .addSubcommand(s=>s.setName("decide").setDescription("Accept or reject an appeal").addIntegerOption(o=>o.setName("id").setDescription("Appeal reference").setRequired(true).setMinValue(1)).addStringOption(o=>o.setName("decision").setDescription("Decision").setRequired(true).addChoices({name:"Accepted",value:"accepted"},{name:"Rejected",value:"rejected"}))),execute:appeal},
 {data:new SlashCommandBuilder().setName("automod").setDescription("Configure or test Discord AutoMod.")
  .addSubcommand(s=>s.setName("create").setDescription("Create a keyword blocking rule").addStringOption(o=>o.setName("name").setDescription("Rule name").setRequired(true)).addStringOption(o=>o.setName("keywords").setDescription("Comma-separated keywords").setRequired(true)).addChannelOption(o=>o.setName("alert_channel").setDescription("Optional staff alert channel")))
  .addSubcommand(s=>s.setName("test").setDescription("Test text against keyword rules").addStringOption(o=>o.setName("text").setDescription("Text to test").setRequired(true).setMaxLength(1000))),execute:async(i,db)=>i.options.getSubcommand()==="create"?automodCreate(i):automodTest(i)},
 {data:new SlashCommandBuilder().setName("raidcheck").setDescription("Check recent join volume for possible raid activity.").addIntegerOption(o=>o.setName("minutes").setDescription("Look-back window").setMinValue(1).setMaxValue(60)),execute:raidcheck},
 {data:new SlashCommandBuilder().setName("lockdown").setDescription("Lock or unlock a channel/category.")
  .addStringOption(o=>o.setName("action").setDescription("Action").setRequired(true).addChoices({name:"Lock",value:"lock"},{name:"Unlock",value:"unlock"}))
  .addChannelOption(o=>o.setName("target").setDescription("Text channel or category").setRequired(true)),execute:lockdown},
 {data:new SlashCommandBuilder().setName("modstats").setDescription("Summarise recent moderator audit activity.").addIntegerOption(o=>o.setName("days").setDescription("Look-back period").setMinValue(1).setMaxValue(30)),execute:modstats}
];
module.exports={commands};
