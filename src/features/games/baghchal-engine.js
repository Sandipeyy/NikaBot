const N = 5;
const TOTAL_GOATS = 20;
const CAPTURE_LIMIT = 5;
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
  if (state.turn === 'g' && state.goatsToPlace === 0 && !hasMove(state, 'g'))
    return finish(state, 't');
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

module.exports = { N, point, CAPTURE_LIMIT, initialState, legalMoves, applyMove, botMove, linked, finish };
