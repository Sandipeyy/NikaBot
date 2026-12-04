const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const crypto = require('crypto');
const { db } = require('../../core/database');

const N = 5;
const TOTAL_GOATS = 20;
const CAPTURE_LIMIT = 5;
const EXPIRES = 24 * 60 * 60 * 1000;
const point = (r, c) => r * N + c;
const rc = n => [Math.floor(n / N), n % N];

function linked(a, b) {
  const [ar, ac] = rc(a), [br, bc] = rc(b);
  const dr = Math.abs(br - ar), dc = Math.abs(bc - ac);
  if (dr + dc === 1) return true;
  return dr === 1 && dc === 1 && (ar + ac) % 2 === 0;
}
const neighbors = Array.from({ length: 25 }, (_, a) =>
  Array.from({ length: 25 }, (_, b) => b).filter(b => linked(a, b)));

function initialState() {
  const board = Array(25).fill(null);
  [0, 4, 20, 24].forEach(i => { board[i] = 't'; });
  return { board, goatsToPlace: TOTAL_GOATS, captured: 0, turn: 'g', selected: null, halfMoves: 0, status: 'active', winner: null };
}

function legalMoves(state, from, piece = state.board[from]) {
  if (!piece || state.board[from] !== piece || (piece === 'g' && state.goatsToPlace > 0)) return [];
  const result = [];
  for (const to of neighbors[from]) {
    if (state.board[to] === null) result.push({ from, to, capture: null });
    if (piece !== 't' || state.board[to] !== 'g') continue;
    const [r, c] = rc(from), [mr, mc] = rc(to);
    const tr = mr + mr - r, tc = mc + mc - c;
    if (tr < 0 || tr >= N || tc < 0 || tc >= N) continue;
    const landing = point(tr, tc);
    if (linked(to, landing) && state.board[landing] === null)
      result.push({ from, to: landing, capture: to });
  }
  return result;
}

function hasMove(state, piece) {
  return state.board.some((p, i) => p === piece && legalMoves(state, i, piece).length > 0);
}
function finish(state, winner) {
  state.status = winner === 'draw' ? 'draw' : 'finished';
  state.winner = winner;
  state.selected = null;
  return state;
}
function checkEnd(state) {
  if (state.captured >= CAPTURE_LIMIT) return finish(state, 't');
  if (state.halfMoves >= 100) return finish(state, 'draw');
  if (state.turn === 't' && !hasMove(state, 't')) return finish(state, 'g');
  if (state.turn === 'g' && state.goatsToPlace === 0 && !hasMove(state, 'g')) return finish(state, 't');
}

function applyMove(state, from, to) {
  if (state.status !== 'active') return { error: 'This game has ended.' };
  if (state.turn === 'g' && state.goatsToPlace > 0) {
    if (from !== null || state.board[to] !== null) return { error: 'Choose an empty point to place a goat.' };
    state.board[to] = 'g';
    state.goatsToPlace--;
    state.halfMoves = 0;
    state.turn = 't';
    checkEnd(state);
    return { state };
  }
  const piece = state.turn;
  const move = legalMoves(state, from, piece).find(m => m.to === to);
  if (!move) return { error: 'That move is not legal. Choose a connected empty point.' };
  state.board[from] = null;
  state.board[to] = piece;
  if (move.capture !== null) {
    state.board[move.capture] = null;
    state.captured++;
    state.halfMoves = 0;
  } else state.halfMoves++;
  state.turn = piece === 'g' ? 't' : 'g';
  state.selected = null;
  checkEnd(state);
  return { state, capture: move.capture !== null };
}

function botMove(state) {
  const moves = state.board.flatMap((p, from) => p === 't' ? legalMoves(state, from, 't') : []);
  if (!moves.length) return finish(state, 'g');
  const captures = moves.filter(m => m.capture !== null);
  const pool = captures.length ? captures : moves;
  if (captures.length) {
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    applyMove(state, chosen.from, chosen.to);
    return state;
  }
  const scored = pool.map(m => {
    const [r, c] = rc(m.to);
    return { ...m, score: 4 - Math.abs(2 - r) - Math.abs(2 - c) };
  });
  const high = Math.max(...scored.map(m => m.score));
  const best = scored.filter(m => m.score === high);
  const chosen = best[Math.floor(Math.random() * best.length)];
  applyMove(state, chosen.from, chosen.to);
  return state;
}

function payload(game, state) {
  const rows = ['     A   B   C   D   E', ...Array.from({ length: N }, (_, r) =>
    (r + 1) + '  ' + state.board.slice(r * N, r * N + N)
      .map(p => p === 't' ? ' T ' : p === 'g' ? ' G ' : ' · ').join(''))];
  const turn = state.turn === 'g' ? 'Goats' : 'Tigers';
  const status = state.status === 'active'
    ? '**Turn:** ' + turn + (state.goatsToPlace > 0 ? ' · Place a goat' : ' · Move a piece')
    : state.status === 'draw' ? '**Draw.** 100 moves passed without a capture.'
      : '**' + (state.winner === 'g' ? 'Goats win!' : 'Tigers win!') + '**';
  const embed = new EmbedBuilder()
    .setColor(state.status !== 'active' ? 0x95a5a6 : 0x5865f2)
    .setTitle('🐅 Bagh-Chal · Tigers & Goats')
    .setDescription(rows.join('\n') + '\n\n' + status)
    .addFields(
      { name: 'Goats to place', value: String(state.goatsToPlace), inline: true },
      { name: 'Goats captured', value: state.captured + '/' + CAPTURE_LIMIT, inline: true },
      { name: 'Players', value: '<@' + game.goat_user + '> (Goats)\n' + (game.bot ? 'NikaBot (Tigers)' : '<@' + game.tiger_user + '> (Tigers)') },
    )
    .setFooter({ text: 'Tap a point · Select a piece, then its destination · T = Tiger, G = Goat' });
  const components = [];
  for (let r = 0; r < N; r++) {
    const row = new ActionRowBuilder();
    for (let c = 0; c < N; c++) {
      const i = point(r, c), p = state.board[i];
      row.addComponents(new ButtonBuilder()
        .setCustomId('bc:' + game.id + ':' + i)
        .setLabel(p === 't' ? '🐅' : p === 'g' ? '🐐' : '·')
        .setStyle(i === state.selected ? ButtonStyle.Primary : p === 't' ? ButtonStyle.Danger : p === 'g' ? ButtonStyle.Success : ButtonStyle.Secondary)
        .setDisabled(state.status !== 'active'));
    }
    components.push(row);
  }
  return { embeds: [embed], components };
}

function activeGame(id, guild) {
  return db.prepare("SELECT * FROM baghchal WHERE id=? AND guild=? AND status='active'").get(id, guild);
}
function save(game, state) {
  game.state = JSON.stringify(state);
  game.updated_at = Date.now();
  db.prepare('UPDATE baghchal SET state=?,status=?,updated_at=? WHERE id=?')
    .run(game.state, state.status, game.updated_at, game.id);
}

async function create(i) {
  const opponent = i.options.getUser('opponent');
  if (opponent && (opponent.bot || opponent.id === i.user.id))
    return i.reply({ content: 'Choose another human member as your opponent.', ephemeral: true });
  if (opponent && !await i.guild.members.fetch(opponent.id).catch(() => null))
    return i.reply({ content: 'That opponent is not a member of this server.', ephemeral: true });
  const ids = [i.user.id, ...(opponent ? [opponent.id] : [])];
  const active = db.prepare("SELECT goat_user,tiger_user FROM baghchal WHERE guild=? AND status='active'").all(i.guildId);
  if (active.some(g => ids.includes(g.goat_user) || ids.includes(g.tiger_user)))
    return i.reply({ content: 'One of those players already has an active Bagh-Chal game.', ephemeral: true });
  const game = {
    id: crypto.randomUUID(), guild: i.guildId, channel: i.channelId, message: null,
    goat_user: i.user.id, tiger_user: opponent?.id || null, bot: opponent ? 0 : 1,
  };
  const state = initialState();
  const message = await i.reply({ ...payload(game, state), fetchReply: true });
  game.message = message.id;
  const now = Date.now();
  db.prepare('INSERT INTO baghchal(id,guild,channel,message,goat_user,tiger_user,bot,state,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)')
    .run(game.id, game.guild, game.channel, game.message, game.goat_user, game.tiger_user, game.bot, JSON.stringify(state), state.status, now, now);
  return message;
}

async function handleComponent(i) {
  const [, id, raw] = i.customId.split(':');
  const index = Number(raw);
  if (!Number.isInteger(index) || index < 0 || index >= 25)
    return i.reply({ content: 'That board point is invalid.', ephemeral: true });
  const game = activeGame(id, i.guildId);
  if (!game) return i.reply({ content: 'This Bagh-Chal game has ended or expired.', ephemeral: true });
  const state = JSON.parse(game.state);
  const expected = state.turn === 'g' ? game.goat_user : game.tiger_user;
  if (game.bot && state.turn === 't')
    return i.reply({ content: 'NikaBot is making its move. Please wait.', ephemeral: true });
  if (i.user.id !== expected)
    return i.reply({ content: 'It is not your turn in this game.', ephemeral: true });

  if (state.turn === 'g' && state.goatsToPlace > 0) {
    const result = applyMove(state, null, index);
    if (result.error) return i.reply({ content: result.error, ephemeral: true });
  } else if (state.selected === null) {
    if (state.board[index] !== state.turn)
      return i.reply({ content: 'Select one of your own pieces first.', ephemeral: true });
    if (!legalMoves(state, index, state.turn).length)
      return i.reply({ content: 'That piece has no legal moves. Select another one.', ephemeral: true });
    state.selected = index;
  } else if (state.selected === index) {
    state.selected = null;
  } else if (state.board[index] === state.turn) {
    state.selected = legalMoves(state, index, state.turn).length ? index : null;
    if (state.selected === null)
      return i.reply({ content: 'That piece has no legal moves. Select another one.', ephemeral: true });
  } else {
    const result = applyMove(state, state.selected, index);
    if (result.error) return i.reply({ content: result.error, ephemeral: true });
  }
  if (game.bot && state.status === 'active' && state.turn === 't') botMove(state);
  save(game, state);
  return i.update(payload(game, state));
}

async function tick(client) {
  const stale = db.prepare("SELECT * FROM baghchal WHERE status='active' AND updated_at<?").all(Date.now() - EXPIRES);
  for (const game of stale) {
    const state = JSON.parse(game.state);
    finish(state, 'draw');
    save(game, state);
    const channel = await client.channels.fetch(game.channel).catch(() => null);
    const message = channel && await channel.messages.fetch(game.message).catch(() => null);
    if (message) await message.edit(payload(game, state)).catch(() => {});
  }
}

const commands = [{
  data: new SlashCommandBuilder()
    .setName('baghchal')
    .setDescription('Play Nepal’s traditional Tigers and Goats board game')
    .addUserOption(o => o.setName('opponent').setDescription('Mention a member for PvP, or leave empty to play NikaBot')),
  run: create,
}];

module.exports = { commands, handleComponent, tick, initialState, legalMoves, applyMove, botMove, linked };
