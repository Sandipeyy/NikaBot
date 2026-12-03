'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../src/core/config');
const validEnv = { BOT_TOKEN: 'test-token', CLIENT_ID: '123456789012345678', DATABASE_PATH: './tmp/test.sqlite' };

test('loads valid configuration and defaults to nika prefix', () => {
  const config = loadConfig(validEnv);
  assert.equal(config.prefix, 'nika');
  assert.equal(config.prefixEnabled, true);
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
