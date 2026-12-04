require("dotenv").config();

const http = require("node:http");
const {
  Client,
  Collection,
  GatewayIntentBits,
} = require("discord.js");

const {
  openDatabase,
  recordMessage,
  recordMemberEvent,
} = require("./src/database");
const {
  commands: serverCommands,
} = require("./src/commands/server-intelligence");
const {
  commands: moderationCommands,
} = require("./src/commands/advanced-moderation");
const {
  commands: communityCommands,
} = require("./src/commands/community-utilities");
const {
  commands: smartCommands,
} = require("./src/commands/smart-accessibility");
const {
  commands: integrationCommands,
  checkIntegrations,
} = require("./src/commands/developer-integrations");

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
];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.commands = new Collection(
  commands.map((command) => [command.data.name, command]),
);

async function deliverReminders() {
  const dueReminders = database
    .prepare(
      "SELECT * FROM reminders WHERE due_at <= ? ORDER BY due_at LIMIT 25",
    )
    .all(new Date().toISOString());

  for (const reminder of dueReminders) {
    try {
      const channel = await client.channels.fetch(reminder.channel_id);

      if (channel?.isTextBased()) {
        await channel.send({
          content: `<@${reminder.user_id}> ⏰ **Reminder:** ${reminder.message}`,
          allowedMentions: { users: [reminder.user_id] },
        });
      } else {
        const user = await client.users.fetch(reminder.user_id);
        await user.send(
          `⏰ **Reminder:** ${reminder.message} (server reminder channel is unavailable)`,
        );
      }

      database
        .prepare("DELETE FROM reminders WHERE id = ?")
        .run(reminder.id);
    } catch (error) {
      console.error(
        "Reminder delivery failed:",
        reminder.id,
        error.message,
      );
    }
  }
}

client.once("ready", () => {
  console.log(`NikaBot is online as ${client.user.tag}`);
  deliverReminders();
  setInterval(deliverReminders, 30_000);

  checkIntegrations(client, database);
  setInterval(() => checkIntegrations(client, database), 5 * 60_000);
});

client.on("messageCreate", async (message) => {
  if (!message.guild || message.author.bot) return;

  recordMessage(
    database,
    message.guild.id,
    message.author.id,
    message.createdAt,
  );

  if (!message.content.toLowerCase().startsWith(prefix.toLowerCase())) {
    return;
  }

  const input = message.content.slice(prefix.length).trim();
  const [name, ...args] = input.split(/\s+/);
  const command = client.commands.get((name || "").toLowerCase());

  if (!command) return;

  // The current prefix adapter supports the simple server overview commands.
  const prefixCommands = new Set([
    "serverpulse",
    "activitymap",
    "serverhealth",
  ]);

  if (!prefixCommands.has(command.data.name)) {
    await message.reply(
      `Use the slash command /${command.data.name} for its options.`,
    );
    return;
  }

  const adapter = {
    guild: message.guild,
    guildId: message.guild.id,
    options: {
      getUser: () => message.mentions.users.first(),
      getInteger: () => {
        const value = args.find((argument) => /^\d+$/.test(argument));
        const parsed = Number.parseInt(value, 10);
        return Number.isFinite(parsed) ? parsed : null;
      },
    },
    reply: (payload) => message.reply(payload),
  };

  try {
    await command.execute(adapter, database);
  } catch (error) {
    console.error("Prefix command failed:", error);
    await message.reply("Something went wrong while running this command.");
  }
});

client.on("guildMemberAdd", (member) => {
  recordMemberEvent(
    database,
    member.guild.id,
    member.id,
    "join",
    new Date(),
  );
});

client.on("guildMemberRemove", (member) => {
  recordMemberEvent(
    database,
    member.guild.id,
    member.id,
    "leave",
    new Date(),
  );
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, database);
  } catch (error) {
    console.error(`Command ${interaction.commandName} failed:`, error);

    const response = {
      content: "Something went wrong while running this command.",
      ephemeral: true,
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(response);
    } else {
      await interaction.reply(response);
    }
  }
});

const port = Number(process.env.PORT) || 10000;

http
  .createServer((request, response) => {
    if (request.url === "/health") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(
        JSON.stringify({ status: "ok", bot: client.isReady() }),
      );
      return;
    }

    response.writeHead(200, { "content-type": "text/plain" });
    response.end("NikaBot is running.");
  })
  .listen(port, "0.0.0.0", () => {
    console.log(`Health endpoint listening on ${port}`);
  });

client.login(process.env.BOT_TOKEN);
