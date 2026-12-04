// LETTER LOOT rendering: everything the player sees is plain DOM — one
// button per tile, a word bar, a score panel and two overlays. renderAll
// repaints the whole view from the game state, so the state is the only
// source of truth.
import { SIZE, cellKey } from './grid.js';
import { MIN_WORD, ROUND_SECONDS, selectedWord } from './game.js';

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

function el(id) {
  return document.getElementById(id);
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function renderBoard(game) {
  const board = el('board');
  board.innerHTML = '';
  const selected = new Map(game.selection.map(([r, c], i) => [cellKey(r, c), i + 1]));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.dataset.r = r;
      tile.dataset.c = c;
      tile.textContent = game.grid[r][c];
      if (VOWELS.has(game.grid[r][c])) tile.classList.add('vowel');
      const order = selected.get(cellKey(r, c));
      if (order !== undefined) {
        tile.classList.add('selected');
        if (order === game.selection.length) tile.classList.add('last');
        const badge = document.createElement('span');
        badge.className = 'order';
        badge.textContent = order;
        tile.appendChild(badge);
      }
      board.appendChild(tile);
    }
  }
}

function renderHud(game) {
  el('score').textContent = game.score;
  el('best').textContent = Math.max(game.bestScore, game.score);
  el('time').textContent = formatTime(game.timeLeft);
  const fill = el('timerfill');
  fill.style.width = (100 * game.timeLeft / ROUND_SECONDS) + '%';
  fill.classList.toggle('low', game.timeLeft <= 15);
  el('combo').textContent = game.combo > 1 ? 'x' + game.combo : '—';
  const word = selectedWord(game);
  const bar = el('current-word');
  bar.textContent = word ? word.toUpperCase() : 'Tap letters to spell a word';
  bar.classList.toggle('typing', word.length > 0);
  bar.classList.toggle('short', word.length > 0 && word.length < MIN_WORD);
  el('btn-submit').disabled = word.length < MIN_WORD || game.phase !== 'playing';
  el('btn-shuffle').textContent = `⇄ Shuffle (${game.shufflesLeft})`;
  el('btn-shuffle').disabled = game.shufflesLeft <= 0 || game.phase !== 'playing';
  const msg = el('message');
  msg.textContent = game.message;
  msg.className = 'message ' + (game.messageKind || '');
  const found = el('found');
  found.innerHTML = '';
  if (game.found.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No words looted yet — your haul shows up here.';
    found.appendChild(li);
  } else {
    for (const w of game.found.slice(0, 12)) {
      const li = document.createElement('li');
      li.textContent = w.toUpperCase();
      found.appendChild(li);
    }
  }
}

function renderOverlays(game) {
  el('start-screen').classList.toggle('hidden', game.phase !== 'start');
  const end = el('end-screen');
  end.classList.toggle('hidden', game.phase !== 'over');
  if (game.phase === 'over') {
    el('final-score').textContent = game.score;
    el('final-words').textContent = game.found.length;
    el('final-best-word').textContent = game.bestWord ? game.bestWord.toUpperCase() : '—';
    el('final-best').textContent = Math.max(game.bestScore, game.score);
    el('end-title').textContent = game.score >= game.bestScore && game.score > 0
      ? '★ New best score! ★'
      : "Time's up!";
  }
}

export function renderAll(game) {
  renderBoard(game);
  renderHud(game);
  renderOverlays(game);
}
