const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const security = require('../src/core/security');

function encryptLegacy(buffer, secret) {
  const key = crypto.scryptSync(secret, 'discord-bot-v1', 32);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
}

test('new encrypted values round-trip with SESSION_SECRET', () => {
  const previousSecret = process.env.SESSION_SECRET;
  const previousToken = process.env.BOT_TOKEN;
  try {
    process.env.SESSION_SECRET = 'v2-test-secret-'.padEnd(48, 'x');
    process.env.BOT_TOKEN = 'legacy-test-token';
    const input = Buffer.from('NikaBot V2 encrypted payload');
    assert.deepEqual(security.decrypt(security.encrypt(input)), input);

    const session = { user: { id: '123' }, iat: Date.now() };
    assert.deepEqual(security.unseal(security.seal(session)), session);
  } finally {
    if (previousSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previousSecret;
    if (previousToken === undefined) delete process.env.BOT_TOKEN;
    else process.env.BOT_TOKEN = previousToken;
  }
});

test('legacy BOT_TOKEN-encrypted backups remain readable', () => {
  const previousSecret = process.env.SESSION_SECRET;
  const previousToken = process.env.BOT_TOKEN;
  try {
    process.env.SESSION_SECRET = 'new-v2-secret-'.padEnd(48, 'y');
    process.env.BOT_TOKEN = 'old-bot-token';
    const input = Buffer.from('legacy backup fixture');
    assert.deepEqual(security.decrypt(encryptLegacy(input, process.env.BOT_TOKEN)), input);
  } finally {
    if (previousSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previousSecret;
    if (previousToken === undefined) delete process.env.BOT_TOKEN;
    else process.env.BOT_TOKEN = previousToken;
  }
});

test('new encryption refuses a missing or weak SESSION_SECRET', () => {
  const previousSecret = process.env.SESSION_SECRET;
  try {
    process.env.SESSION_SECRET = 'short';
    assert.throws(() => security.encrypt(Buffer.from('test')), /SESSION_SECRET/);
  } finally {
    if (previousSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previousSecret;
  }
});
