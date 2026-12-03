'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../src/core/config');
const validEnv = { BOT_TOKEN: 'test-token', CLIENT_ID: '123456789012345678', DATABASE_PATH: './tmp/test.sqlite' };

test('loads valid configuration and defaults to nika prefix', () => {
  const config = loadConfig(validEnv);
  assert.equal(config.prefix, 'nika');
  assert.equal(config.prefixEnabled, true);
  assert.equal(config.presenceStatsEnabled, false);
  assert.equal(config.databasePath, './tmp/test.sqlite');
});

test('rejects missing bot credentials', () => {
  assert.throws(() => loadConfig({}), /BOT_TOKEN is required/);
});

test('parses owner IDs and disables prefix commands explicitly', () => {
  const config = loadConfig({ ...validEnv, OWNER_IDS: '123456789012345678,234567890123456789', ENABLE_PREFIX_COMMANDS: 'false' });
  assert.deepEqual(config.ownerIds, ['123456789012345678', '234567890123456789']);
  assert.equal(config.prefixEnabled, false);
});

test('presence statistics are opt-in and parse boolean values strictly', () => {
  const enabled = loadConfig({ ...validEnv, ENABLE_PRESENCE_STATS: 'true' });
  assert.equal(enabled.presenceStatsEnabled, true);
  assert.throws(() => loadConfig({ ...validEnv, ENABLE_PRESENCE_STATS: 'sometimes' }), /ENABLE_PRESENCE_STATS must be true or false/);
  assert.throws(() => loadConfig({ ...validEnv, ENABLE_PREFIX_COMMANDS: 'sometimes' }), /ENABLE_PREFIX_COMMANDS must be true or false/);
});

test('rejects unsafe or malformed prefixes', () => {
  assert.throws(() => loadConfig({ ...validEnv, PREFIX: 'bad prefix' }), /PREFIX must be/);
  assert.throws(() => loadConfig({ ...validEnv, PREFIX: 'x'.repeat(17) }), /PREFIX must be/);
});

test('loads a protected dashboard listener', () => {
  const config = loadConfig({ ...validEnv, DASHBOARD_TOKEN: 'x'.repeat(40), DASHBOARD_PORT: '10000' });
  assert.equal(config.dashboardPort, 10000);
  assert.equal(config.dashboardToken, 'x'.repeat(40));
});

test('requires a long dashboard token and a valid port', () => {
  assert.throws(() => loadConfig({ ...validEnv, DASHBOARD_PORT: '10000' }), /DASHBOARD_TOKEN is required/);
  assert.throws(() => loadConfig({ ...validEnv, DASHBOARD_TOKEN: 'short', DASHBOARD_PORT: '10000' }), /at least 32 characters/);
  assert.throws(() => loadConfig({ ...validEnv, DASHBOARD_TOKEN: 'x'.repeat(40), DASHBOARD_PORT: '70000' }), /valid TCP port/);
});
