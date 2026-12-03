'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { safeEqual, securityHeaders, createRateLimiter } = require('../src/core/dashboard');

test('dashboard token comparison accepts equal values', () => {
  assert.equal(safeEqual('a'.repeat(40), 'a'.repeat(40)), true);
});

test('dashboard token comparison rejects different values and lengths', () => {
  assert.equal(safeEqual('secret-token', 'wrong-token'), false);
  assert.equal(safeEqual('short', 'a much longer token'), false);
  assert.equal(safeEqual('', ''), true);
});

test('dashboard responses include browser security headers', () => {
  const headers = securityHeaders();
  assert.equal(headers['Cache-Control'], 'no-store');
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['Referrer-Policy'], 'no-referrer');
  assert.equal(headers['Cross-Origin-Opener-Policy'], 'same-origin');
  assert.equal(headers['Cross-Origin-Resource-Policy'], 'same-origin');
  assert.equal(headers['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()');
});

test('dashboard rate limiter allows the configured count and returns retry time', () => {
  const limit = createRateLimiter({ limit: 2, windowMs: 1000 });
  assert.equal(limit('ip-a', 100).allowed, true);
  assert.equal(limit('ip-a', 200).allowed, true);
  const blocked = limit('ip-a', 300);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfter, 1);
  assert.equal(limit('ip-b', 300).allowed, true);
  assert.equal(limit('ip-a', 1100).allowed, true);
});
