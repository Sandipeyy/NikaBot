'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCommands } = require('../src/handlers/command.handler');

test('all command modules load with valid unique slash definitions', () => {
  const client = {};
  const commands = loadCommands(client);
  assert.ok(commands.size >= 18, 'expected general, moderation, stats and welcome commands to be loaded');
  for (const [name, command] of commands) {
    assert.equal(name, command.data.name);
    assert.equal(typeof command.execute, 'function');
    const json = command.data.toJSON();
    assert.equal(json.name, name); assert.ok(json.description);
  }
});
test('V2 core command lineup is present', () => {
  const client = {};
  const commands = loadCommands(client);
  for (const name of ['help', 'ping', 'about', 'botinfo', 'serverinfo', 'userinfo', 'avatar', 'invite', 'ban', 'kick', 'timeout', 'warn', 'warnings', 'purge', 'lock', 'unlock', 'stats', 'welcome', 'roles', 'autorole', 'verify', 'logging', 'weekly']) {
    assert.ok(commands.has(name), 'missing command: ' + name);
  }
});
