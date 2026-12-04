// Keep help navigation aligned with the commands actually registered at startup.
const configured = require('../core/meta');

module.exports = function commandCategories(commands = []) {
  const available = new Set(commands.map(command => command.data.name));
  const assigned = new Set();
  const categories = {};

  for (const [name, names] of Object.entries(configured)) {
    const active = names.filter(command => available.has(command));
    if (!active.length) continue;
    categories[name] = active;
    active.forEach(command => assigned.add(command));
  }

  const uncategorized = commands
    .map(command => command.data.name)
    .filter(name => !assigned.has(name));

  if (uncategorized.length) categories.Other = uncategorized;
  return categories;
};
