const {SlashCommandBuilder,EmbedBuilder,PermissionFlagsBits,ChannelType,ChannelType:CT}=require("discord.js");
const fmtDate=d=>"<t:"+Math.floor(new Date(d).getTime()/1000)+":F>";
const embed=t=>new EmbedBuilder().setColor(0x5865F2).setTitle(t);
const can=(i,p)=>i.memberPermissions?.has(p);
async function remind(i,db){
 const sub=i.options.getSubcommand();
 if(sub==="add"){
  const text=i.options.getString("message",true).trim(),minutes=i.options.getInteger("minutes",true);
  if(text.length>800)return i.reply({content:"Reminder text must be 800 characters or fewer.",ephemeral:true});
  const due=new Date(Date.now()+minutes*60000).toISOString();
  const result=db.prepare("INSERT INTO reminders(guild_id,user_id,channel_id,message,due_at,created_at) VALUES(?,?,?,?,?,?)").run(i.guildId,i.user.id,i.channelId,text,due,new Date().toISOString());
  return i.reply({content:"Reminder #"+result.lastInsertRowid+" set for "+fmtDate(due)+".",ephemeral:true});
 }
 if(sub==="list"){
  const rows=db.prepare("SELECT id,message,due_at FROM reminders WHERE guild_id=? AND user_id=? ORDER BY due_at LIMIT 10").all(i.guildId,i.user.id);
  return i.reply({embeds:[embed("Your Reminders").setDescription(rows.length?rows.map(r=>"**#"+r.id+"** · "+fmtDate(r.due_at)+"\n"+r.message).join("\n\n"):"You have no pending reminders.")],ephemeral:true});
 }
 const id=i.options.getInteger("id",true),result=db.prepare("DELETE FROM reminders WHERE guild_id=? AND user_id=? AND id=?").run(i.guildId,i.user.id,id);
 return i.reply({content:result.changes?"Reminder #"+id+" cancelled.":"That reminder was not found.",ephemeral:true});
}
async function digest(i){
 const channel=i.options.getChannel("channel")||i.channel,limit=i.options.getInteger("messages")||50;
 if(!channel?.isTextBased())return i.reply({content:"Choose a text channel.",ephemeral:true});
 await i.deferReply({ephemeral:true});
 const messages=await channel.messages.fetch({limit});
 const rows=[...messages.values()].filter(m=>!m.author.bot&&m.content.trim()).sort((a,b)=>a.createdTimestamp-b.createdTimestamp);
 if(!rows.length)return i.editReply("No readable text messages were found in the selected recent history.");
 const counts=new Map(),terms=new Map();
 const ignored=new Set(["this","that","with","from","have","your","about","just","they","what","when","where","will","would","there","their","been","were","then","than","them","into","some","more","very","like","also","does","dont","cant","could","should","here","which","because"]);
 for(const message of rows){
  counts.set(message.author.id,(counts.get(message.author.id)||0)+1);
  const words=message.content.toLowerCase().match(/\b[a-z][a-z'-]{3,}\b/g)||[];
  for(const word of words)if(!ignored.has(word))terms.set(word,(terms.get(word)||0)+1);
 }
 const active=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,n])=>"<@"+id+"> ("+n+")").join(", ");
 const topics=[...terms].filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([word,n])=>word+" ("+n+")").join(", ");
 const highlights=rows.filter(m=>m.content.length>90||m.attachments.size||m.embeds.length).slice(-6);
 const lines=highlights.map(m=>"• <@"+m.author.id+">: "+(m.content.slice(0,130)||(m.attachments.size?"Shared an attachment":"Shared an embed"))+(m.content.length>130?"…":"")+(m.url?" · [jump]("+m.url+")":""));
 const first=rows[0].createdAt,last=rows[rows.length-1].createdAt;
 const attachments=rows.reduce((total,m)=>total+m.attachments.size,0);
 const result=embed("Channel Digest · #"+channel.name)
  .setDescription("Reviewed "+rows.length+" recent human messages from <t:"+Math.floor(first.getTime()/1000)+":t> to <t:"+Math.floor(last.getTime()/1000)+":t>.")
  .addFields(
   {name:"Conversation activity",value:counts.size+" contributors · "+attachments+" attachments shared",inline:true},
   {name:"Most active",value:active||"—"},
   {name:"Frequent topics",value:topics||"No repeated terms stood out."},
   {name:"Notable messages",value:lines.join("\n").slice(0,1000)||"No notable messages in this sample."},
  )
  .setFooter({text:"Highlights are extracted from the selected messages; digest content is not stored."});
 await i.editReply({embeds:[result]});
}
async function translate(i){
 const text=i.options.getString("text",true),target=i.options.getString("language",true);
 const endpoint=process.env.LIBRETRANSLATE_URL;
 if(!endpoint)return i.reply({content:"Translation is not configured yet. Set LIBRETRANSLATE_URL to a LibreTranslate-compatible API endpoint. NikaBot does not bundle a paid translation service.",ephemeral:true});
 await i.deferReply();
 try{
  const response=await fetch(endpoint.replace(/\/$/,"")+"/translate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({q:text,source:"auto",target,format:"text",...(process.env.LIBRETRANSLATE_API_KEY?{api_key:process.env.LIBRETRANSLATE_API_KEY}:{})})});
  if(!response.ok)throw new Error("Translation provider returned HTTP "+response.status);
  const result=await response.json();if(!result.translatedText)throw new Error("Provider returned no translated text.");
  await i.editReply({embeds:[embed("Translation · "+target).setDescription(result.translatedText.slice(0,4000)).addFields({name:"Original",value:text.slice(0,900)})]});
 }catch(error){console.error("Translation failed:",error);await i.editReply("Translation provider is unavailable or rejected the request. Try again later.");}
}
async function threadcreate(i){
 const channel=i.options.getChannel("channel")||i.channel,title=i.options.getString("title",true),starter=i.options.getString("message",true);
 if(!channel?.isTextBased()||!channel.threads)return i.reply({content:"Choose a channel that supports threads.",ephemeral:true});
 const message=await channel.send({content:starter.slice(0,1900)});
 const thread=await message.startThread({name:title.slice(0,100),autoArchiveDuration:1440,reason:"Discussion thread created by "+i.user.tag});
 await i.reply({content:"Created "+thread.toString()+".",ephemeral:true});
}
async function suggest(i,db){
 const sub=i.options.getSubcommand();
 if(sub==="submit"){
  const text=i.options.getString("idea",true).trim(),channelId=process.env.SUGGESTION_CHANNEL_ID;
  if(!channelId)return i.reply({content:"Suggestions are not configured. Set SUGGESTION_CHANNEL_ID to the review channel.",ephemeral:true});
  const channel=await i.guild.channels.fetch(channelId).catch(()=>null);
  if(!channel?.isTextBased())return i.reply({content:"The configured suggestion channel is missing or is not a text channel.",ephemeral:true});
  const result=db.prepare("INSERT INTO suggestions(guild_id,user_id,message,status,created_at) VALUES(?,?,?,'pending',?)").run(i.guildId,i.user.id,text,new Date().toISOString());
  const posted=await channel.send({embeds:[embed("Community Suggestion · #"+result.lastInsertRowid).setDescription(text).addFields({name:"Submitted by",value:i.user.toString()})]});
  await posted.react("👍");await posted.react("👎");
  db.prepare("UPDATE suggestions SET message_id=?,channel_id=? WHERE id=?").run(posted.id,channel.id,result.lastInsertRowid);
  return i.reply({content:"Suggestion #"+result.lastInsertRowid+" posted for community feedback: "+posted.url,ephemeral:true});
 }
 if(sub==="list"){
  const rows=db.prepare("SELECT id,user_id,message,status FROM suggestions WHERE guild_id=? ORDER BY id DESC LIMIT 10").all(i.guildId);
  return i.reply({embeds:[embed("Recent Suggestions").setDescription(rows.length?rows.map(r=>"**#"+r.id+"** · "+r.status+" · <@"+r.user_id+">\n"+r.message.slice(0,180)).join("\n\n"):"No suggestions yet.")],ephemeral:true});
 }
 if(!can(i,PermissionFlagsBits.ManageMessages))return i.reply({content:"You need Manage Messages to review suggestions.",ephemeral:true});
 const id=i.options.getInteger("id",true),status=i.options.getString("status",true);
 const row = db.prepare(
  "SELECT message_id, channel_id, message, user_id FROM suggestions WHERE guild_id = ? AND id = ?",
 ).get(i.guildId, id);
 if(!row)return i.reply({content:"Suggestion not found.",ephemeral:true});
 db.prepare("UPDATE suggestions SET status=?,reviewed_by=?,reviewed_at=? WHERE guild_id=? AND id=?").run(status,i.user.id,new Date().toISOString(),i.guildId,id);
 const channel=await i.guild.channels.fetch(row.channel_id).catch(()=>null),message=channel?.isTextBased()?await channel.messages.fetch(row.message_id).catch(()=>null):null;
 if (message) {
  const updated = embed("Community Suggestion · #" + id)
   .setDescription(row.message)
   .addFields(
    { name: "Submitted by", value: "<@" + row.user_id + ">", inline: true },
    { name: "Status", value: status.toUpperCase(), inline: true },
    { name: "Reviewed by", value: i.user.toString(), inline: true },
   );
  await message.edit({ embeds: [updated] });
 }
 await i.reply({content:"Suggestion #"+id+" marked "+status+".",ephemeral:true});
}
async function eventplan(i){
 const sub=i.options.getSubcommand();
 if(sub==="create"){
  if(!can(i,PermissionFlagsBits.ManageEvents))return i.reply({content:"You need Manage Events.",ephemeral:true});
  const name=i.options.getString("name",true),description=i.options.getString("description")||"",start=i.options.getString("start",true),end=i.options.getString("end",true),location=i.options.getString("location",true);
  const startAt=new Date(start),endAt=new Date(end);
  if(!Number.isFinite(startAt.getTime())||!Number.isFinite(endAt.getTime())||endAt<=startAt||startAt<=new Date())return i.reply({content:"Provide future ISO date/time values; the end must be after the start.",ephemeral:true});
  const event=await i.guild.scheduledEvents.create({name,description,scheduledStartTime:startAt,scheduledEndTime:endAt,privacyLevel:2,entityType:3,entityMetadata:{location},reason:"Created with NikaBot eventplan"});
  return i.reply({embeds:[embed("Server Event Created").setDescription("**"+event.name+"**\n"+event.url).addFields({name:"Starts",value:fmtDate(startAt)},{name:"Ends",value:fmtDate(endAt)},{name:"Location",value:location})]});
 }
 if(sub==="list"){
  const events=await i.guild.scheduledEvents.fetch();
  const upcoming=[...events.values()].filter(e=>e.scheduledStartTimestamp>Date.now()).sort((a,b)=>a.scheduledStartTimestamp-b.scheduledStartTimestamp).slice(0,10);
  return i.reply({embeds:[embed("Upcoming Server Events").setDescription(upcoming.length?upcoming.map(e=>"**"+e.name+"** · "+fmtDate(e.scheduledStartAt)+"\n"+(e.url||"No event link")).join("\n\n"):"No upcoming scheduled events.")],ephemeral:true});
 }
 if(!can(i,PermissionFlagsBits.ManageEvents))return i.reply({content:"You need Manage Events.",ephemeral:true});
 const id=i.options.getString("id",true),event=await i.guild.scheduledEvents.fetch(id).catch(()=>null);
 if(!event)return i.reply({content:"Scheduled event not found.",ephemeral:true});
 await event.delete("Cancelled by "+i.user.tag);return i.reply({content:"Cancelled event **"+event.name+"**.",ephemeral:true});
}
async function rolebackup(i,db){
 const sub=i.options.getSubcommand(),user=i.options.getUser("member",true);
 if(!can(i,PermissionFlagsBits.ManageRoles))return i.reply({content:"You need Manage Roles.",ephemeral:true});
 const member=await i.guild.members.fetch(user.id).catch(()=>null);
 if(!member)return i.reply({content:"That member is not currently in this server.",ephemeral:true});
 if(sub==="save"){
  const roles=member.roles.cache.filter(r=>r.id!==i.guild.id&&!r.managed&&r.position<i.guild.members.me.roles.highest.position);
  db.prepare("DELETE FROM role_backup_roles WHERE guild_id=? AND user_id=?").run(i.guildId,user.id);
  db.prepare("INSERT INTO role_backups(guild_id,user_id,saved_by,saved_at) VALUES(?,?,?,?) ON CONFLICT(guild_id,user_id) DO UPDATE SET saved_by=excluded.saved_by,saved_at=excluded.saved_at").run(i.guildId,user.id,i.user.id,new Date().toISOString());
  const insert=db.prepare("INSERT INTO role_backup_roles(guild_id,user_id,role_id) VALUES(?,?,?)");
  db.transaction(()=>{for(const role of roles.values())insert.run(i.guildId,user.id,role.id);})();
  return i.reply({content:"Saved "+roles.size+" assignable role(s) for "+user.toString()+".",ephemeral:true});
 }
 const ids=db.prepare("SELECT role_id FROM role_backup_roles WHERE guild_id=? AND user_id=?").all(i.guildId,user.id).map(x=>x.role_id);
 if(!ids.length)return i.reply({content:"No saved role backup was found for that member.",ephemeral:true});
 const valid=ids.filter(id=>{const role=i.guild.roles.cache.get(id);return role&&!role.managed&&role.position<i.guild.members.me.roles.highest.position;});
 await member.roles.add(valid,"Role backup restored by "+i.user.tag);
 return i.reply({content:"Restored "+valid.length+" of "+ids.length+" saved roles for "+user.toString()+". Missing or unmanageable roles were skipped.",ephemeral:true});
}
const commands=[
 {data:new SlashCommandBuilder().setName("remind").setDescription("Create, list or cancel personal reminders.")
  .addSubcommand(s=>s.setName("add").setDescription("Set a reminder").addIntegerOption(o=>o.setName("minutes").setDescription("Minutes from now").setRequired(true).setMinValue(1).setMaxValue(525600)).addStringOption(o=>o.setName("message").setDescription("Reminder message").setRequired(true).setMaxLength(800)))
  .addSubcommand(s=>s.setName("list").setDescription("List your reminders"))
  .addSubcommand(s=>s.setName("cancel").setDescription("Cancel a reminder").addIntegerOption(o=>o.setName("id").setDescription("Reminder ID").setRequired(true).setMinValue(1))),execute:remind},
 {data:new SlashCommandBuilder().setName("digest").setDescription("Create a lightweight digest of recent channel messages.").addChannelOption(o=>o.setName("channel").setDescription("Channel to review")).addIntegerOption(o=>o.setName("messages").setDescription("Messages to inspect").setMinValue(10).setMaxValue(100)),execute:digest},
 {data:new SlashCommandBuilder().setName("translate").setDescription("Translate supplied text using a configured LibreTranslate endpoint.").addStringOption(o=>o.setName("language").setDescription("Target language code, e.g. es, fr, ne").setRequired(true).setMaxLength(12)).addStringOption(o=>o.setName("text").setDescription("Text to translate").setRequired(true).setMaxLength(1500)),execute:translate},
 {data:new SlashCommandBuilder().setName("threadcreate").setDescription("Create a structured discussion thread.").addStringOption(o=>o.setName("title").setDescription("Thread title").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("message").setDescription("Opening message").setRequired(true).setMaxLength(1900)).addChannelOption(o=>o.setName("channel").setDescription("Text channel")) ,execute:threadcreate},
 {data:new SlashCommandBuilder().setName("suggest").setDescription("Submit and manage community suggestions.")
  .addSubcommand(s=>s.setName("submit").setDescription("Submit an idea").addStringOption(o=>o.setName("idea").setDescription("Your suggestion").setRequired(true).setMaxLength(1500)))
  .addSubcommand(s=>s.setName("list").setDescription("List recent suggestions"))
  .addSubcommand(s=>s.setName("review").setDescription("Set a suggestion status").addIntegerOption(o=>o.setName("id").setDescription("Suggestion ID").setRequired(true).setMinValue(1)).addStringOption(o=>o.setName("status").setDescription("Review outcome").setRequired(true).addChoices({name:"Under review",value:"reviewing"},{name:"Accepted",value:"accepted"},{name:"Rejected",value:"rejected"},{name:"Implemented",value:"implemented"}))),execute:suggest},
 {data:new SlashCommandBuilder().setName("eventplan").setDescription("Create and manage Discord scheduled events.")
  .addSubcommand(s=>s.setName("create").setDescription("Create an external event").addStringOption(o=>o.setName("name").setDescription("Event name").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("start").setDescription("Start time in ISO 8601 format").setRequired(true)).addStringOption(o=>o.setName("end").setDescription("End time in ISO 8601 format").setRequired(true)).addStringOption(o=>o.setName("location").setDescription("Event location").setRequired(true).setMaxLength(100)).addStringOption(o=>o.setName("description").setDescription("Event details").setMaxLength(1000)))
  .addSubcommand(s=>s.setName("list").setDescription("List upcoming events"))
  .addSubcommand(s=>s.setName("cancel").setDescription("Cancel an event").addStringOption(o=>o.setName("id").setDescription("Discord event ID").setRequired(true))),execute:eventplan},
 {data:new SlashCommandBuilder().setName("rolebackup").setDescription("Save or restore a member's roles.")
  .addSubcommand(s=>s.setName("save").setDescription("Save current assignable roles").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true)))
  .addSubcommand(s=>s.setName("restore").setDescription("Restore saved roles").addUserOption(o=>o.setName("member").setDescription("Member").setRequired(true))),execute:rolebackup}
];
module.exports={commands};
