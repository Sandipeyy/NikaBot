'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/database/connection');
const { createGuildRepository } = require('../src/database/repositories/guild.repository');
const { createTicketRepository } = require('../src/database/repositories/ticket.repository');
const { createSuggestionRepository } = require('../src/database/repositories/suggestion.repository');
const { createReminderRepository } = require('../src/database/repositories/reminder.repository');
const { createSelfRoleRepository } = require('../src/database/repositories/self-role.repository');
const { createVerificationRepository } = require('../src/database/repositories/verification.repository');
const { createAutoroleRepository } = require('../src/database/repositories/autorole.repository');

function fixture(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nikabot-tools-'));
  const db = openDatabase(path.join(directory, 'bot.sqlite'));
  try {
    createGuildRepository(db).ensure('guild-a');
    run(db);
  } finally {
    db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

test('ticket configuration, open tickets and closing stay scoped to a server', () => fixture(db => {
  const repo = createTicketRepository(db);
  repo.setSettings('guild-a', 'category-1', 'role-1');
  assert.equal(repo.settings('guild-a').support_role_id, 'role-1');
  const id = repo.create('guild-a', 'user-1', 'channel-1');
  assert.equal(repo.openForUser('guild-a', 'user-1').ticket_id, id);
  assert.equal(repo.close(id, 'guild-a'), true);
  assert.equal(repo.openForUser('guild-a', 'user-1'), null);
}));

test('a member cannot create two open tickets in the same server', () => fixture(db => {
  const repo = createTicketRepository(db);
  repo.create('guild-a', 'user-1', 'channel-1');
  assert.throws(() => repo.create('guild-a', 'user-1', 'channel-2'), /UNIQUE constraint failed/);
  assert.equal(repo.openForUser('guild-a', 'user-1').channel_id, 'channel-1');
}));

test('self-assignable roles are stored and isolated by guild', () => fixture(db => {
  const repo = createSelfRoleRepository(db);
  assert.equal(repo.add('guild-a', 'role-1', 'Announcements', 'admin-1'), true);
  assert.equal(repo.add('guild-a', 'role-1', 'Announcements', 'admin-1'), false);
  assert.equal(repo.list('guild-a')[0].label, 'Announcements');
  assert.equal(repo.list('guild-b').length, 0);
  assert.equal(repo.remove('guild-a', 'role-1'), true);
}));

test('verification settings can be updated and disabled', () => fixture(db => {
  const repo = createVerificationRepository(db);
  repo.set('guild-a', 'channel-1', 'role-1', 'message-1');
  assert.equal(repo.get('guild-a').role_id, 'role-1');
  repo.set('guild-a', 'channel-2', 'role-2', 'message-2');
  assert.equal(repo.get('guild-a').channel_id, 'channel-2');
  assert.equal(repo.remove('guild-a'), true);
  assert.equal(repo.get('guild-a'), null);
}));

test('autorole setting is scoped to a guild', () => fixture(db => {
  const repo = createAutoroleRepository(db);
  repo.set('guild-a', 'role-1');
  assert.equal(repo.get('guild-a'), 'role-1');
  assert.equal(repo.get('guild-b'), null);
  repo.clear('guild-a');
  assert.equal(repo.get('guild-a'), null);
}));

test('suggestions can be submitted and reviewed once', () => fixture(db => {
  const repo = createSuggestionRepository(db);
  repo.setSettings('guild-a', 'suggestions', 'reviewers');
  const id = repo.create('guild-a', 'user-1', 'Add more community events', 'suggestions', 'message-1');
  assert.equal(repo.get('guild-a', id).message_id, 'message-1');
  assert.equal(repo.review('guild-a', id, 'accepted'), true);
  assert.equal(repo.review('guild-a', id, 'rejected'), false);
}));

test('reminders are user-scoped, cancellable and only marked delivered after send', () => fixture(db => {
  const repo = createReminderRepository(db);
  const id = repo.create('guild-a', 'channel-1', 'user-1', 'Check the project', '2026-01-01T00:00:00.000Z');
  assert.equal(repo.list('guild-a', 'user-2').length, 0);
  assert.equal(repo.due('2026-01-02T00:00:00.000Z').length, 1);
  assert.equal(repo.markDelivered(id), true);
  assert.equal(repo.due('2026-01-02T00:00:00.000Z').length, 0);
  const next = repo.create('guild-a', 'channel-1', 'user-1', 'Another reminder', '2026-02-01T00:00:00.000Z');
  assert.equal(repo.cancel('guild-a', 'user-1', next), true);
}));
