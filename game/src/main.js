// LETTER LOOT boot: builds the game, wires the input, runs the 120-second
// clock, and keeps the best score in localStorage. Screenshot presets
// (?shot=start|play|end&seed=N) render fixed states of the real game — the
// start screen, a round in progress, and the end of a round — so the entry's
// screenshots are true renders of this code.
import { mulberry32, randomSeed } from './rng.js';
import { createGame, endRound, ROUND_SECONDS, submitWord } from './game.js';
import { findPath, findWords } from './grid.js';
import { bindInput } from './input.js';
import { renderAll } from './render.js';
import { sfx } from './audio.js';

const BEST_KEY = 'letter-loot-best';
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = params.has('seed') ? Number(params.get('seed')) || 1 : randomSeed();

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) || 0);
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Best score is a nicety; the game plays on without it.
  }
}

let game = createGame(mulberry32(seed));
game.bestScore = loadBest();

function startRound() {
  game.phase = 'playing';
  game.timeLeft = ROUND_SECONDS;
  renderAll(game);
}

function restart() {
  // Keep the same object the input handlers already hold: refill it with a
  // fresh round instead of replacing it.
  const best = Math.max(game.bestScore, game.score);
  Object.assign(game, createGame(mulberry32(randomSeed())));
  game.bestScore = best;
  startRound();
}

bindInput(game, { start: startRound, restart });

// The clock: 5 ticks a second while a round runs.
setInterval(() => {
  if (game.phase !== 'playing') return;
  game.timeLeft = Math.max(0, game.timeLeft - 0.2);
  if (game.timeLeft <= 0) {
    endRound(game);
    if (game.score > 0) saveBest(Math.max(game.bestScore, game.score));
    sfx.end();
  }
  renderAll(game);
}, 200);

// Screenshot presets: play two real words on the real board, then leave a
// third word half-spelled (play) or finish the round (end). Words are picked
// fresh from the current board each time, since looting changes the grid.
function presetRound() {
  game.phase = 'playing';
  for (let i = 0; i < 2; i++) {
    const word = findWords(game.grid).find((w) => w.length >= 3 && !game.found.includes(w));
    if (!word) break;
    const path = findPath(game.grid, word);
    if (!path) continue;
    game.selection = path;
    submitWord(game, performance.now());
  }
  const next = findWords(game.grid).find((w) => w.length >= 3 && !game.found.includes(w));
  if (next) {
    const path = findPath(game.grid, next);
    if (path) game.selection = path;
  }
}

if (shot === 'play') {
  presetRound();
} else if (shot === 'end') {
  presetRound();
  game.selection = [];
  game.timeLeft = 0;
  endRound(game);
}

renderAll(game);
