'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');
const { createWelcomeRepository } = require('../src/database/repositories/welcome.repository');
const { renderTemplate, DEFAULTS } = require('../src/services/welcome.service');

function createMember() {
  return {
    id: '12345678901234567',
    user: { username: 'Sandip' },
    guild: { id: 'guild-1', name: 'Nika Community', memberCount: 42 },
  };
}

test('welcome settings persist per server and can be disabled without losing configuration', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-welcome-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try {
    const guilds = createGuildRepository(db);
    guilds.ensure('guild-1');
    guilds.ensure('guild-2');
    const repository = createWelcomeRepository(db);
    repository.ensure('guild-1');
    repository.update('guild-1', {
      welcomeChannelId: 'welcome-chan',
      goodbyeChannelId: 'goodbye-chan',
      welcomeMessage: 'Hello {user}',
      enabled: 1,
    });
    repository.update('guild-2', { welcomeChannelId: 'other-chan' });

    assert.equal(repository.get('guild-1').welcome_channel_id, 'welcome-chan');
    assert.equal(repository.get('guild-1').goodbye_channel_id, 'goodbye-chan');
    assert.equal(repository.get('guild-2').welcome_channel_id, 'other-chan');

    repository.update('guild-1', { enabled: 0 });
    assert.equal(repository.get('guild-1').enabled, 0);
    assert.equal(repository.get('guild-1').welcome_message, 'Hello {user}');
  } finally {
    db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('message templates replace supported placeholders', () => {
  const member = createMember();
  assert.equal(
    renderTemplate('Welcome {user} ({username}) to {server}! #{memberCount}', member),
    'Welcome <@12345678901234567> (Sandip) to Nika Community! #42',
  );
  assert.equal(renderTemplate('{username} left {server}', member), 'Sandip left Nika Community');
});

test('default templates are available for both message types', () => {
  assert.ok(DEFAULTS.welcome.includes('{user}'));
  assert.ok(DEFAULTS.goodbye.includes('{server}'));
});
