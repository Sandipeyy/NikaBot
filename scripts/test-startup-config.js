const assert = require('node:assert/strict');
const validateStartupConfig = require('../src/core/startup-config');

assert.equal(validateStartupConfig({ BOT_TOKEN: 'token', CLIENT_ID: '123' }), true);
assert.throws(
  () => validateStartupConfig({ CLIENT_ID: '123' }),
  /BOT_TOKEN is required/,
);
assert.throws(
  () => validateStartupConfig({ BOT_TOKEN: 'token' }),
  /CLIENT_ID is required/,
);
assert.throws(
  () => validateStartupConfig({
    BOT_TOKEN: 'token',
    CLIENT_ID: '123',
    NODE_ENV: 'production',
    SESSION_SECRET: 'too-short',
  }),
  /SESSION_SECRET must be set/,
);
assert.equal(validateStartupConfig({
  BOT_TOKEN: 'token',
  CLIENT_ID: '123',
  NODE_ENV: 'production',
  SESSION_SECRET: 'a'.repeat(32),
}), true);
console.log('Startup configuration tests passed.');
