// AES-256-GCM helpers for dashboard cookies and database backups.
// New data uses SESSION_SECRET. Legacy BOT_TOKEN-encrypted backups remain readable.
const crypto = require('crypto');

function derive(secret) {
  return crypto.scryptSync(secret, 'discord-bot-v1', 32);
}

function currentKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  }
  return derive(secret);
}

function legacyKey() {
  return process.env.BOT_TOKEN ? derive(process.env.BOT_TOKEN) : null;
}

function encrypt(buf) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', currentKey(), iv);
  const encrypted = Buffer.concat([cipher.update(buf), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]);
}

function decryptWithKey(buf, key) {
  if (!Buffer.isBuffer(buf) || buf.length < 29) {
    throw new Error('Encrypted data is too small to be valid.');
  }
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
  decipher.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]);
}

function decrypt(buf) {
  try {
    return decryptWithKey(buf, currentKey());
  } catch (primaryError) {
    // Compatibility for backups created before SESSION_SECRET was required.
    const oldKey = legacyKey();
    if (!oldKey) throw primaryError;
    return decryptWithKey(buf, oldKey);
  }
}

const seal = value => encrypt(Buffer.from(JSON.stringify(value))).toString('base64url');

function unseal(value) {
  try {
    return JSON.parse(decrypt(Buffer.from(String(value), 'base64url')).toString());
  } catch {
    return null;
  }
}

module.exports = { encrypt, decrypt, seal, unseal };
