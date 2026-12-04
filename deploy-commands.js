require("dotenv").config();

const { REST, Routes } = require("discord.js");
const { commands: serverCommands } = require("./src/commands/server-intelligence");
const { commands: moderationCommands } = require("./src/commands/advanced-moderation");
const { commands: communityCommands } = require("./src/commands/community-utilities");
const { commands: smartCommands } = require("./src/commands/smart-accessibility");
const { commands: integrationCommands } = require("./src/commands/developer-integrations");
const { commands: featureCommands } = require("./src/commands/insights-cases-automation");
const { createHelpCommand } = require("./src/commands/help");

if (!process.env.BOT_TOKEN || !process.env.CLIENT_ID) {
  throw new Error("BOT_TOKEN and CLIENT_ID must be configured.");
}

const rest = new REST({ version: "10" }).setToken(process.env.BOT_TOKEN);
const commands = [
  ...serverCommands,
  ...moderationCommands,
  ...communityCommands,
  ...smartCommands,
  ...integrationCommands,
  ...featureCommands,
];
commands.push(createHelpCommand(commands));
const body = commands.map((command) => command.data.toJSON());

async function deployCommands() {
  const route = process.env.GUILD_ID
    ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
    : Routes.applicationCommands(process.env.CLIENT_ID);
  await rest.put(route, { body });
  console.log("Registered " + body.length + " NikaBot commands.");
}

deployCommands().catch((error) => {
  console.error("Command registration failed:", error);
  process.exitCode = 1;
});
