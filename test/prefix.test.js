'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { parsePrefixMessage } = require('../src/handlers/message.handler');

test('prefix is case-insensitive for nika, Nika and NIKA', () => {
  for (const prefix of ['nika', 'Nika', 'NIKA']) {
    assert.deepEqual(parsePrefixMessage(prefix + ' ping', 'nika'), { name: 'ping', args: [] });
  }
});

test('does not match a word that merely starts with the prefix', () => {
  assert.equal(parsePrefixMessage('nikabot ping', 'nika'), null);
});

test('parses quoted arguments', () => {
  assert.deepEqual(parsePrefixMessage('nika remind "hello there"', 'nika'), { name: 'remind', args: ['hello there'] });
});

test('supports direct bot mention commands', () => {
  assert.deepEqual(parsePrefixMessage('<@123456789012345678> ping', 'nika', '123456789012345678'), { name: 'ping', args: [] });
});
