const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");

const categories = [
  { title: "Server activity", names: ["serverpulse", "memberinsights", "inactive", "growthreport", "serverhealth", "activitymap"] },
  { title: "Moderation", names: ["modhistory", "appeal", "automod", "raidcheck", "lockdown", "modstats"] },
  { title: "Community tools", names: ["remind", "digest", "translate", "threadcreate", "suggest", "eventplan", "rolebackup"] },
  { title: "Accessibility and text", names: ["describe", "transcribe", "summarize", "readaloud", "explain", "detectlanguage"] },
  { title: "Developer and integrations", names: ["github", "youtube", "twitch", "webhook", "json", "url"] },
  { title: "Advanced tools", names: ["insights", "cases", "automate"] },
];

function optionUsage(options, parent = "") {
  const lines = [];
  for (const option of options || []) {
    if (option.type === 1 || option.type === 2) {
      const path = parent ? parent + " " + option.name : option.name;
      if (option.type === 2) lines.push(...optionUsage(option.options, path));
      else {
        const args = (option.options || []).map((item) => item.required ? "<" + item.name + ">" : "[" + item.name + "]").join(" ");
        lines.push(path + (args ? " " + args : ""));
      }
    }
  }
  return lines;
}

function commandDetail(command) {
  const data = command.data.toJSON();
  const options = data.options || [];
  const hasSubcommands = options.some((item) => item.type === 1 || item.type === 2);
  const paths = hasSubcommands ? optionUsage(options) : [""];
  const usage = paths.map((path) => "Nika " + data.name + (path ? " " + path : "") +
    (hasSubcommands ? "" : options.map((item) => item.required ? " <" + item.name + ">" : " [" + item.name + "]").join(""))).join("\n");
  const details = [];
  for (const option of options) {
    if (option.type === 1 || option.type === 2) {
      for (const child of option.options || []) {
        if (child.type === 1) details.push("• **" + option.name + " " + child.name + "** — " + child.description);
        else details.push("• **" + child.name + "** — " + child.description);
      }
    } else {
      details.push("• **" + option.name + "**" + (option.required ? " (required)" : " (optional)") + " — " + option.description);
    }
  }
  return new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle("Nika help · " + data.name)
    .setDescription(data.description + "\n\n**Usage**\n" + usage + (details.length ? "\n\n**Options and subcommands**\n" + details.join("\n") : ""))
    .setFooter({ text: "Use Nika help to browse commands. Quote multi-word values." });
}

function createHelpCommand(commandList) {
  const data = new SlashCommandBuilder()
    .setName("help")
    .setDescription("Browse NikaBot commands and learn how to use them.")
    .addStringOption((option) => option.setName("command").setDescription("Command to get help for").setRequired(false));

  return {
    data,
    execute: async (interaction) => {
      const requested = interaction.options.getString("command");
      if (requested) {
        const name = requested.replace(/^\//, "").toLowerCase();
        const command = commandList.find((item) => item.data.name === name);
        if (!command) return interaction.reply({ content: "I couldn't find " + name + ". Use Nika help to see the command list.", ephemeral: true });
        return interaction.reply({ embeds: [commandDetail(command)], ephemeral: true });
      }
      const fields = categories.map((category) => {
        const lines = category.names
          .map((name) => commandList.find((item) => item.data.name === name))
          .filter(Boolean)
          .map((command) => "**" + command.data.name + "** — " + command.data.description);
        return { name: category.title, value: lines.join("\n") || "No commands available.", inline: false };
      });
      return interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0x5865F2)
            .setTitle("NikaBot commands")
            .setDescription("Use slash commands or the Nika prefix. For a command's options and examples, use Nika help <command>.")
            .addFields(fields)
            .setFooter({ text: commandList.length + " commands · English" }),
        ],
        ephemeral: true,
      });
    },
  };
}

module.exports = { createHelpCommand };
