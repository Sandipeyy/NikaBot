'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');
const { createAutomodRepository } = require('../src/database/repositories/automod.repository');
const { LINK_PATTERN, INVITE_PATTERN, getViolation } = require('../src/services/automod.service');

function makeMessage(content, mentionCount = 0) {
  return {
    content,
    guild: { id: 'guild-1' },
    author: { id: 'user-1' },
    mentions: { users: { size: mentionCount } },
  };
}

test('AutoMod settings and honeypot counts are stored separately per server', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-automod-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try {
    const guilds = createGuildRepository(db);
    guilds.ensure('guild-1');
    guilds.ensure('guild-2');
    const repository = createAutomodRepository(db);
    repository.update('guild-1', { enabled: 1, honeypotChannelId: 'trap-1' });
    repository.update('guild-2', { honeypotChannelId: 'trap-2' });
    repository.recordCatch('guild-1', 'trap-1', 'user-1', 'message-1');
    repository.recordCatch('guild-1', 'trap-1', 'user-2', 'message-2');

    assert.equal(repository.get('guild-1').honeypot_catches, 2);
    assert.equal(repository.get('guild-2').honeypot_catches, 0);
    assert.equal(repository.get('guild-1').honeypot_channel_id, 'trap-1');
    assert.equal(repository.recent('guild-1', 10).length, 2);
  } finally {
    db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test('AutoMod recognizes links and Discord invites', () => {
  assert.equal(LINK_PATTERN.test('https://example.com'), true);
  assert.equal(INVITE_PATTERN.test('https://discord.gg/example'), true);
  assert.equal(INVITE_PATTERN.test('ordinary message'), false);
});

test('AutoMod checks enabled filters and mention threshold', () => {
  const settings = { block_links: 1, block_invites: 1, mention_limit: 3 };
  assert.equal(getViolation(makeMessage('https://example.com'), settings), 'Link');
  assert.equal(getViolation(makeMessage('discord.gg/example'), settings), 'Discord invite link');
  assert.equal(getViolation(makeMessage('hello', 3), settings), 'Mention spam');
  assert.equal(getViolation(makeMessage('hello', 1), settings), null);
});
