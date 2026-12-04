require("dotenv").config();
const {Client,GatewayIntentBits,Collection}=require("discord.js");
const {openDatabase,recordMessage,recordMemberEvent}=require("./src/database");
const {commands}=require("./src/commands/server-intelligence");
if(!process.env.BOT_TOKEN||!process.env.CLIENT_ID) throw new Error("BOT_TOKEN and CLIENT_ID must be configured.");
const db=openDatabase(process.env.DATABASE_PATH), prefix=process.env.PREFIX||"Nika";
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.MessageContent]});
client.commands=new Collection(commands.map(c=>[c.data.name,c]));
client.once("ready",()=>console.log("NikaBot is online as "+client.user.tag));
client.on("messageCreate",async message=>{
 if(!message.guild||message.author.bot)return;
 recordMessage(db,message.guild.id,message.author.id,message.createdAt);
 if(!message.content.toLowerCase().startsWith(prefix.toLowerCase()))return;
 const input=message.content.slice(prefix.length).trim(), [name,...args]=input.split(/\s+/), command=client.commands.get((name||"").toLowerCase());
 if(!command)return;
 const adapter={guild:message.guild,guildId:message.guild.id,options:{
  getUser:()=>message.mentions.users.first()||null,
  getInteger:()=>{const n=Number.parseInt(args.find(x=>/^\d+$/.test(x)),10);return Number.isFinite(n)?n:null;}
 },reply:payload=>message.reply(payload)};
 try{
  if(command.data.name==="memberinsights"&&!message.mentions.users.first()){await message.reply("Usage: Nika memberinsights @member");return;}
  await command.execute(adapter,db);
 }catch(error){console.error("Prefix command failed:",error);await message.reply("Something went wrong while running this command.");}
});
client.on("guildMemberAdd",m=>recordMemberEvent(db,m.guild.id,m.id,"join",new Date()));
client.on("guildMemberRemove",m=>recordMemberEvent(db,m.guild.id,m.id,"leave",new Date()));
client.on("interactionCreate",async i=>{
 if(!i.isChatInputCommand())return;const command=client.commands.get(i.commandName);if(!command)return;
 try{await command.execute(i,db);}catch(error){console.error("Command "+i.commandName+" failed:",error);const response={content:"Something went wrong while running this command.",ephemeral:true};if(i.replied||i.deferred)await i.followUp(response);else await i.reply(response);}
});
client.login(process.env.BOT_TOKEN);
