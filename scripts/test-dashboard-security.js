const assert = require('assert');
const { sameOrigin, canManageGuild } = require('../src/dashboard/request-security');

assert.strictEqual(sameOrigin('https://nika.is-a.bot/guild/1', 'https://nika.is-a.bot'), true);
assert.strictEqual(sameOrigin('https://nika.is-a.bot.attacker.test/', 'https://nika.is-a.bot'), false);
assert.strictEqual(sameOrigin('http://nika.is-a.bot/', 'https://nika.is-a.bot'), false);
assert.strictEqual(sameOrigin('not a URL', 'https://nika.is-a.bot'), false);
assert.strictEqual(canManageGuild('32'), true);
assert.strictEqual(canManageGuild('8'), true);
assert.strictEqual(canManageGuild('0'), false);
assert.strictEqual(canManageGuild('invalid'), false);
console.log('Dashboard security tests passed.');
