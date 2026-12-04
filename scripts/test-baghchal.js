const assert = require('node:assert/strict');
const game = require('../src/features/games/baghchal-engine');
const feature = require('../src/features/games/baghchal');

const state = game.initialState();
assert.equal(state.board.length, 25);
assert.equal(state.board.filter(piece => piece === 't').length, 4);
assert.equal(state.goatsToPlace, 20);
assert.equal(state.turn, 'g');
assert.equal(game.legalMoves(state, 0, 't').length, 3);
assert.equal(game.legalMoves(state, 12, 't').length, 0);

assert.equal(game.applyMove(state, null, 12).error, undefined);
assert.equal(state.board[12], 'g');
assert.equal(state.goatsToPlace, 19);
assert.equal(state.turn, 't');

const capture = game.initialState();
capture.board[1] = 'g';
capture.turn = 't';
assert.ok(game.legalMoves(capture, 0, 't').some(move => move.to === 2 && move.capture === 1));
assert.equal(game.applyMove(capture, 0, 2).error, undefined);
assert.equal(capture.board[0], null);
assert.equal(capture.board[1], null);
assert.equal(capture.board[2], 't');
assert.equal(capture.captured, 1);

const placement = game.initialState();
placement.board[5] = 'g';
assert.equal(game.legalMoves(placement, 5, 'g').length, 0);
placement.goatsToPlace = 0;
assert.ok(game.legalMoves(placement, 5, 'g').length > 0);

assert.equal(game.linked(0, 6), true);
assert.equal(game.linked(1, 7), false);
assert.equal(game.linked(12, 6), true);
const botGame = game.initialState();
assert.equal(game.applyMove(botGame, null, 12).error, undefined);
game.botMove(botGame);
assert.equal(botGame.turn, 'g');
assert.equal(botGame.board.filter(piece => piece === 't').length, 4);

const rendered = feature.payload({
  id: 'test-game',
  goat_user: '123456789012345678',
  tiger_user: '234567890123456789',
  bot: 0,
}, game.initialState());
assert.equal(rendered.components.length, 5);
assert.ok(rendered.components.every(row => row.components.length === 5));
assert.match(rendered.embeds[0].data.description, /A   B   C   D   E/);
assert.ok(rendered.embeds[0].data.fields[1].value.includes('/5'));

console.log('Bagh-Chal rules and Discord board-render tests passed.');
