// LETTER LOOT rules and scoring: one 120-second round. Spell words of 3 or
// more letters by chaining adjacent tiles. A real word scores by length and
// its tiles vanish; a fast follow-up word multiplies the points. Three
// shuffles per round; when a cascade leaves no word on the board, the board
// reshuffles itself for free.
import { collapse, findWords, newGrid } from './grid.js';
import { isWord } from './words.js';

export const ROUND_SECONDS = 120;
export const MIN_WORD = 3;
export const COMBO_WINDOW_MS = 6000;
export const MAX_SHUFFLES = 3;

export const POINTS = { 3: 30, 4: 50, 5: 80, 6: 120, 7: 170 };

export function scoreFor(length) {
  if (length >= 8) return 230;
  return POINTS[length] ?? 0;
}

export function createGame(rng) {
  return {
    rng,
    phase: 'start', // 'start' | 'playing' | 'over'
    grid: newGrid(rng),
    selection: [], // [{r, c}] in the order tapped
    score: 0,
    found: [], // words, newest first
    bestWord: '',
    combo: 0,
    lastValidAt: 0,
    timeLeft: ROUND_SECONDS,
    shufflesLeft: MAX_SHUFFLES,
    message: '',
    messageKind: '',
    bestScore: 0,
  };
}

export function selectedWord(game) {
  return game.selection.map(([r, c]) => game.grid[r][c]).join('');
}

export function setMessage(game, text, kind = 'info') {
  game.message = text;
  game.messageKind = kind;
}

export function submitWord(game, now) {
  const word = selectedWord(game);
  const path = game.selection.slice();
  game.selection = [];
  if (word.length < MIN_WORD) {
    setMessage(game, `"${word}" is too short — words need ${MIN_WORD}+ letters.`, 'bad');
    return { ok: false };
  }
  if (game.found.includes(word)) {
    setMessage(game, `"${word}" was already looted!`, 'bad');
    return { ok: false };
  }
  if (!isWord(word)) {
    setMessage(game, `"${word}" is not in the dictionary.`, 'bad');
    return { ok: false };
  }
  const fast = now - game.lastValidAt <= COMBO_WINDOW_MS && game.lastValidAt !== 0;
  game.combo = fast ? Math.min(game.combo + 1, 4) : 1;
  game.lastValidAt = now;
  const points = scoreFor(word.length) * game.combo;
  game.score += points;
  game.found.unshift(word);
  if (word.length > game.bestWord.length) game.bestWord = word;
  game.grid = collapse(game.grid, path, game.rng);
  const comboText = game.combo > 1 ? ` COMBO x${game.combo}!` : '';
  setMessage(game, `+${points} — "${word.toUpperCase()}" looted!${comboText}`, 'good');
  if (findWords(game.grid).length === 0) {
    game.grid = newGrid(game.rng);
    setMessage(game, `+${points} — "${word.toUpperCase()}" looted! No words left — fresh letters!`, 'good');
  }
  return { ok: true, word, points };
}

export function shuffleBoard(game) {
  if (game.shufflesLeft <= 0) {
    setMessage(game, 'No shuffles left this round.', 'bad');
    return false;
  }
  game.shufflesLeft--;
  game.selection = [];
  game.grid = newGrid(game.rng);
  setMessage(game, `Board shuffled — ${game.shufflesLeft} shuffle${game.shufflesLeft === 1 ? '' : 's'} left.`, 'info');
  return true;
}

export function endRound(game) {
  game.phase = 'over';
  game.selection = [];
  if (game.score > game.bestScore) game.bestScore = game.score;
  return game.score;
}
