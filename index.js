require("dotenv").config();

const http = require("node:http");
const { Client, Collection, GatewayIntentBits } = require("discord.js");
const { openDatabase, recordMessage, recordMemberEvent } = require("./src/database");
const { commands: serverCommands } = require("./src/commands/server-intelligence");
const { commands: moderationCommands } = require("./src/commands/advanced-moderation");
const { commands: communityCommands } = require("./src/commands/community-utilities");
const { commands: smartCommands } = require("./src/commands/smart-accessibility");
const { commands: integrationCommands, checkIntegrations } = require("./src/commands/developer-integrations");
const { commands: featureCommands } = require("./src/commands/insights-cases-automation");
const { createHelpCommand } = require("./src/commands/help");
const { createPrefixAdapter, parsePrefixArguments } = require("./src/prefix");

if (!process.env.BOT_TOKEN || !process.env.CLIENT_ID) {
  throw new Error("BOT_TOKEN and CLIENT_ID must be configured.");
}

const database = openDatabase(process.env.DATABASE_PATH);
const prefix = process.env.PREFIX || "Nika";
const commands = [
  ...serverCommands,
  ...moderationCommands,
  ...communityCommands,
  ...smartCommands,
  ...integrationCommands,
  ...featureCommands,
];
commands.push(createHelpCommand(commands));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection(commands.map((command) => [command.data.name, command]));

async function deliverReminders() {
  const dueReminders = database
    .prepare("SELECT * FROM reminders WHERE due_at <= ? ORDER BY due_at LIMIT 25")
    .all(new Date().toISOString());

  for (const reminder of dueReminders) {
    try {
      const channel = await client.channels.fetch(reminder.channel_id);
      if (channel?.isTextBased()) {
        await channel.send({
          content: "<@" + reminder.user_id + "> ⏰ **Reminder:** " + reminder.message,
          allowedMentions: { users: [reminder.user_id] },
        });
      } else {
        const user = await client.users.fetch(reminder.user_id);
        await user.send("⏰ **Reminder:** " + reminder.message + " (server reminder channel is unavailable)");
      }
      database.prepare("DELETE FROM reminders WHERE id = ?").run(reminder.id);
    } catch (error) {
      console.error("Reminder delivery failed:", reminder.id, error.message);
    }
  }
}

async function deliverAutomations() {
  const now = new Date();
  const due = database.prepare(
    "SELECT * FROM automations WHERE enabled = 1 AND next_run_at <= ? ORDER BY next_run_at LIMIT 20",
  ).all(now.toISOString());

  for (const automation of due) {
    try {
      const channel = await client.channels.fetch(automation.channel_id);
      if (!channel?.isTextBased()) continue;
      await channel.send({ content: automation.message, allowedMentions: { parse: [] } });
      const interval = automation.interval_hours * 60 * 60 * 1000;
      let next = new Date(automation.next_run_at).getTime() + interval;
      while (next <= now.getTime()) next += interval;
      database.prepare("UPDATE automations SET next_run_at = ? WHERE id = ?")
        .run(new Date(next).toISOString(), automation.id);
    } catch (error) {
      console.error("Automation delivery failed:", automation.id, error.message);
    }
  }
}

client.once("ready", () => {
  console.log("NikaBot is online as " + client.user.tag);
  deliverReminders();
  setInterval(deliverReminders, 30_000);
  deliverAutomations();
  setInterval(deliverAutomations, 60_000);
  checkIntegrations(client, database);
  setInterval(() => checkIntegrations(client, database), 5 * 60_000);
});

client.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;
  recordMessage(database, message.guild.id, message.author.id, message.createdAt);
  if (!message.content.toLowerCase().startsWith(prefix.toLowerCase())) return;

  const input = message.content.slice(prefix.length).trim();
  if (!input) {
    const help = client.commands.get("help");
    if (help) await help.execute(createPrefixAdapter(message, {}), database);
    return;
  }

  const [rawName, ...rawArgs] = input.split(/\s+/);
  const name = (rawName || "").toLowerCase();
  const command = client.commands.get(name);
  if (!command) return;

  try {
    const parsed = await parsePrefixArguments(command.data.toJSON(), rawArgs, message);
    if (parsed.error) {
      await message.reply(parsed.error);
      return;
    }
    await command.execute(createPrefixAdapter(message, parsed), database);
  } catch (error) {
    console.error("Prefix command " + name + " failed:", error);
    await message.reply("That command couldn't be completed. Try Nika help " + name + " for its syntax, or use its slash version.");
  }
});

client.on("guildMemberAdd", (member) => {
  recordMemberEvent(database, member.guild.id, member.id, "join", new Date());
});
client.on("guildMemberRemove", (member) => {
  recordMemberEvent(database, member.guild.id, member.id, "leave", new Date());
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction, database);
  } catch (error) {
    console.error("Command " + interaction.commandName + " failed:", error);
    const response = { content: "Something went wrong while running this command.", ephemeral: true };
    if (interaction.replied || interaction.deferred) await interaction.followUp(response);
    else await interaction.reply(response);
  }
});

const port = Number(process.env.PORT) || 10000;
http.createServer((request, response) => {
  if (request.url === "/health") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ status: "ok", bot: client.isReady() }));
    return;
  }
  response.writeHead(200, { "content-type": "text/plain" });
  response.end("NikaBot is running.");
}).listen(port, "0.0.0.0", () => {
  console.log("Health endpoint listening on " + port);
});

client.login(process.env.BOT_TOKEN);
