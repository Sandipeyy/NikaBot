'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');

test('migrations are repeatable and guild settings remain isolated across reopen', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-v2-'));
  const file = path.join(directory, 'bot.sqlite');
  try {
    const db = openDatabase(file);
    const guilds = createGuildRepository(db);
    guilds.ensure('guild-1');
    guilds.ensure('guild-1');
    guilds.ensure('guild-2');
    db.prepare('UPDATE guild_settings SET prefix = ? WHERE guild_id = ?').run('nika', 'guild-1');
    db.prepare('UPDATE guild_settings SET prefix = ? WHERE guild_id = ?').run('NIKA', 'guild-2');
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM guilds').get().count, 2);
    db.close();

    const reopened = openDatabase(file);
    assert.equal(reopened.prepare('SELECT prefix FROM guild_settings WHERE guild_id = ?').get('guild-1').prefix, 'nika');
    assert.equal(reopened.prepare('SELECT prefix FROM guild_settings WHERE guild_id = ?').get('guild-2').prefix, 'NIKA');
    assert.equal(reopened.prepare('SELECT COUNT(*) AS count FROM schema_migrations').get().count, 8);
    reopened.close();
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
