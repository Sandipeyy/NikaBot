require("dotenv").config();
const http=require("node:http");
const {Client,GatewayIntentBits,Collection}=require("discord.js");
const {openDatabase,recordMessage,recordMemberEvent}=require("./src/database");
const {commands:serverCommands}=require("./src/commands/server-intelligence");
const {commands:moderationCommands}=require("./src/commands/advanced-moderation");
const {commands:communityCommands}=require("./src/commands/community-utilities");
const {commands:smartCommands}=require("./src/commands/smart-accessibility");
if(!process.env.BOT_TOKEN||!process.env.CLIENT_ID)throw new Error("BOT_TOKEN and CLIENT_ID must be configured.");
const db=openDatabase(process.env.DATABASE_PATH),prefix=process.env.PREFIX||"Nika";
const commands=[...serverCommands,...moderationCommands,...communityCommands,...smartCommands];
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.MessageContent]});
client.commands=new Collection(commands.map(c=>[c.data.name,c]));
client.once("ready",()=>{console.log("NikaBot is online as "+client.user.tag);deliverReminders();setInterval(deliverReminders,30000);});
async function deliverReminders(){const due=db.prepare("SELECT * FROM reminders WHERE due_at<=? ORDER BY due_at LIMIT 25").all(new Date().toISOString());for(const reminder of due){try{const channel=await client.channels.fetch(reminder.channel_id);if(channel?.isTextBased())await channel.send({content:"<@"+reminder.user_id+"> ⏰ **Reminder:** "+reminder.message,allowedMentions:{users:[reminder.user_id]}});else{const user=await client.users.fetch(reminder.user_id);await user.send("⏰ **Reminder:** "+reminder.message+" (server reminder channel is unavailable)");}db.prepare("DELETE FROM reminders WHERE id=?").run(reminder.id);}catch(error){console.error("Reminder delivery failed:",reminder.id,error.message);}}}
client.on("messageCreate",async message=>{
 if(!message.guild||message.author.bot)return;
 recordMessage(db,message.guild.id,message.author.id,message.createdAt);
 if(!message.content.toLowerCase().startsWith(prefix.toLowerCase()))return;
 const input=message.content.slice(prefix.length).trim(),[name,...args]=input.split(/\s+/),command=client.commands.get((name||"").toLowerCase());
 if(!command)return;
 if(command.data.name!=="serverpulse"&&command.data.name!=="activitymap"&&command.data.name!=="serverhealth"){await message.reply("Use the slash command /"+command.data.name+" for its options.");return;}
 const adapter={guild:message.guild,guildId:message.guild.id,options:{getUser:()=>message.mentions.users.first(),getInteger:()=>{const n=Number.parseInt(args.find(x=>/^\d+$/.test(x)),10);return Number.isFinite(n)?n:null;}},reply:payload=>message.reply(payload)};
 try{await command.execute(adapter,db);}catch(error){console.error("Prefix command failed:",error);await message.reply("Something went wrong while running this command.");}
});
client.on("guildMemberAdd",m=>recordMemberEvent(db,m.guild.id,m.id,"join",new Date()));
client.on("guildMemberRemove",m=>recordMemberEvent(db,m.guild.id,m.id,"leave",new Date()));
client.on("interactionCreate",async i=>{
 if(!i.isChatInputCommand())return;const command=client.commands.get(i.commandName);if(!command)return;
 try{await command.execute(i,db);}catch(error){console.error("Command "+i.commandName+" failed:",error);const response={content:"Something went wrong while running this command.",ephemeral:true};if(i.replied||i.deferred)await i.followUp(response);else await i.reply(response);}
});
const port=Number(process.env.PORT)||10000;
http.createServer((request,response)=>{if(request.url==="/health"){response.writeHead(200,{"content-type":"application/json"});response.end(JSON.stringify({status:"ok",bot:client.isReady()}));return;}response.writeHead(200,{"content-type":"text/plain"});response.end("NikaBot is running.");}).listen(port,"0.0.0.0",()=>console.log("Health endpoint listening on "+port));
client.login(process.env.BOT_TOKEN);
