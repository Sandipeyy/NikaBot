'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { Collection } = require('discord.js');
const logger = require('../core/logger');

function findJavaScriptFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return findJavaScriptFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.js') ? [fullPath] : [];
  });
}

function loadCommands(client) {
  const root = path.join(__dirname, '..', 'commands');
  const commands = new Collection();

  for (const file of findJavaScriptFiles(root)) {
    const command = require(file);
    if (!command || !command.data || !command.data.name || typeof command.execute !== 'function') {
      throw new Error('Invalid command module: ' + path.relative(process.cwd(), file));
    }
    const name = command.data.name.toLowerCase();
    if (commands.has(name)) throw new Error('Duplicate command name: ' + name);
    commands.set(name, command);
    logger.info('Loaded command: ' + name);
  }

  client.commands = commands;
  return commands;
}

module.exports = { loadCommands, findJavaScriptFiles };
