// LETTER LOOT input: mouse and touch. Tap a tile to start a word, then tap
// or drag across neighbouring tiles (including diagonals) to grow it. Tap
// the last tile again to take it back; tap an earlier tile to cut the word
// there. Enter loots the word, Esc clears it, S shuffles the board.
import { neighbours } from './grid.js';
import { selectedWord, setMessage, shuffleBoard, submitWord } from './game.js';
import { renderAll } from './render.js';
import { sfx, unlockAudio } from './audio.js';

function tileAt(event) {
  const t = event.target.closest('.tile');
  if (!t) return null;
  return [Number(t.dataset.r), Number(t.dataset.c)];
}

function isAdjacent(game, r, c) {
  if (game.selection.length === 0) return true;
  const [lr, lc] = game.selection[game.selection.length - 1];
  return neighbours(lr, lc).some(([nr, nc]) => nr === r && nc === c);
}

function indexInSelection(game, r, c) {
  return game.selection.findIndex(([sr, sc]) => sr === r && sc === c);
}

export function bindInput(game, hooks) {
  const board = document.getElementById('board');
  let dragging = false;

  const tap = (r, c) => {
    if (game.phase !== 'playing') return;
    unlockAudio();
    const at = indexInSelection(game, r, c);
    if (at === game.selection.length - 1) {
      game.selection.pop(); // tap the last tile again to take it back
    } else if (at >= 0) {
      game.selection = game.selection.slice(0, at + 1); // cut the word here
    } else if (isAdjacent(game, r, c)) {
      game.selection.push([r, c]);
      sfx.tap();
    } else {
      game.selection = [[r, c]]; // a far tile starts a fresh word
      sfx.tap();
    }
    renderAll(game);
  };

  board.addEventListener('pointerdown', (event) => {
    const cell = tileAt(event);
    if (!cell) return;
    event.preventDefault();
    dragging = true;
    tap(cell[0], cell[1]);
  });
  board.addEventListener('pointerover', (event) => {
    if (!dragging) return;
    const cell = tileAt(event);
    if (!cell) return;
    const [r, c] = cell;
    if (indexInSelection(game, r, c) < 0 && isAdjacent(game, r, c)) {
      game.selection.push([r, c]);
      sfx.tap();
      renderAll(game);
    }
  });
  window.addEventListener('pointerup', () => { dragging = false; });
  board.addEventListener('contextmenu', (event) => event.preventDefault());

  const loot = () => {
    if (game.phase !== 'playing') return;
    if (selectedWord(game).length === 0) return;
    const result = submitWord(game, performance.now());
    if (result.ok) sfx.good(); else sfx.bad();
    renderAll(game);
  };
  const clear = () => {
    if (game.phase !== 'playing') return;
    game.selection = [];
    setMessage(game, '', 'info');
    renderAll(game);
  };
  const shuffle = () => {
    if (game.phase !== 'playing') return;
    if (shuffleBoard(game)) sfx.shuffle(); else sfx.bad();
    renderAll(game);
  };

  document.getElementById('btn-submit').addEventListener('click', loot);
  document.getElementById('btn-clear').addEventListener('click', clear);
  document.getElementById('btn-shuffle').addEventListener('click', shuffle);
  document.getElementById('btn-start').addEventListener('click', () => {
    unlockAudio();
    hooks.start();
  });
  document.getElementById('btn-again').addEventListener('click', () => {
    unlockAudio();
    hooks.restart();
  });

  document.addEventListener('keydown', (event) => {
    if (game.phase !== 'playing') return;
    if (event.key === 'Enter') loot();
    else if (event.key === 'Escape') clear();
    else if (event.key === 's' || event.key === 'S') shuffle();
  });
}
