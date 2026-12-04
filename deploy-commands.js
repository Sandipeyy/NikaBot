require("dotenv").config();
const { REST, Routes } = require("discord.js");
const { commands } = require("./src/commands/server-intelligence");

if (!process.env.BOT_TOKEN || !process.env.CLIENT_ID) {
  throw new Error("BOT_TOKEN and CLIENT_ID must be configured.");
}

const rest = new REST({ version: "10" }).setToken(process.env.BOT_TOKEN);
const body = commands.map(command => command.data.toJSON());

(async () => {
  const route = process.env.GUILD_ID
    ? Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID)
    : Routes.applicationCommands(process.env.CLIENT_ID);
  await rest.put(route, { body });
  console.log(`Registered ${body.length} NikaBot commands.`);
})().catch(error => {
  console.error("Command registration failed:", error);
  process.exitCode = 1;
});
