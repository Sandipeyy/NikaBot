// Fail fast rather than silently registering an incomplete or ambiguous command set.
module.exports = function validateCommands(commands, aliases = {}) {
  if (!Array.isArray(commands)) {
    throw new TypeError('The command registry must be an array.');
  }

  if (commands.length > 100) {
    throw new Error(
      `Discord supports at most 100 global application commands; found ${commands.length}. Split or remove commands before startup.`,
    );
  }

  const names = new Set();

  for (const [index, command] of commands.entries()) {
    if (!command || !command.data || typeof command.data.toJSON !== 'function') {
      throw new Error(`Command #${index + 1} has no valid Discord command definition.`);
    }

    const data = command.data.toJSON();
    if (!data.name || typeof data.name !== 'string') {
      throw new Error(`Command #${index + 1} has no valid name.`);
    }

    if (names.has(data.name)) {
      throw new Error(`Duplicate slash command name: /${data.name}`);
    }

    if (typeof command.run !== 'function') {
      throw new Error(`Command /${data.name} has no run handler.`);
    }

    names.add(data.name);
  }

  for (const [alias, target] of Object.entries(aliases)) {
    const commandName = String(target).trim().split(/\s+/)[0];
    if (!names.has(commandName)) {
      throw new Error(
        `Prefix shortcut "${alias}" points to missing slash command "/${commandName}".`,
      );
    }
  }

  return true;
};
