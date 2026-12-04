// LETTER LOOT board: a 6x6 grid of letter tiles. Words are spelled by
// chaining adjacent tiles (including diagonals), like Boggle. A solved word's
// tiles vanish, the letters above fall down, and fresh letters drop in —
// looting the grid. The board is built so a game is never stuck: a few
// dictionary words are hidden in it on purpose, and a board with no word at
// all is rebuilt before it is shown.
import { isPrefix, isWord, WORDS } from './words.js';
import { pick, shuffle } from './rng.js';

export const SIZE = 6;

// Letter frequencies, roughly English: vowels are common, so boards stay
// playable. One string, one letter per entry, picked at random. Lowercase,
// like the dictionary: the tiles show them uppercased with CSS.
const BAG =
  'aaaaaaaaabbccdddeeeeeeeeeeeeffgghhiiiiiiiiijkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz';

const NEIGHBOURS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

export function neighbours(r, c) {
  const out = [];
  for (const [dr, dc] of NEIGHBOURS) {
    const nr = r + dr;
    const nc = c + dc;
    if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) out.push([nr, nc]);
  }
  return out;
}

function randomLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

// A random walk of `length` adjacent cells, never revisiting a cell.
function randomPath(rng, length) {
  const startR = Math.floor(rng() * SIZE);
  const startC = Math.floor(rng() * SIZE);
  const path = [[startR, startC]];
  const used = new Set([startR + ',' + startC]);
  while (path.length < length) {
    const [r, c] = path[path.length - 1];
    const options = neighbours(r, c).filter(([nr, nc]) => !used.has(nr + ',' + nc));
    if (options.length === 0) return null;
    const [nr, nc] = pick(rng, options);
    path.push([nr, nc]);
    used.add(nr + ',' + nc);
  }
  return path;
}

// Hide a word's letters along a random path. A cell already holding the
// right letter may be reused; a cell holding another letter blocks the path.
function hideWord(grid, rng, word) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const path = randomPath(rng, word.length);
    if (!path) continue;
    let ok = true;
    for (let i = 0; i < word.length; i++) {
      const [r, c] = path[i];
      if (grid[r][c] !== '' && grid[r][c] !== word[i]) { ok = false; break; }
    }
    if (!ok) continue;
    for (let i = 0; i < word.length; i++) {
      const [r, c] = path[i];
      grid[r][c] = word[i];
    }
    return true;
  }
  return false;
}

function emptyGrid() {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(''));
}

export function newGrid(rng) {
  const words = shuffle(rng, [...WORDS].filter((w) => w.length >= 3 && w.length <= 6));
  for (let attempt = 0; attempt < 25; attempt++) {
    const grid = emptyGrid();
    for (let i = 0; i < 5; i++) hideWord(grid, rng, words[(attempt * 5 + i) % words.length]);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (grid[r][c] === '') grid[r][c] = randomLetter(rng);
      }
    }
    if (findWords(grid).length >= 4) return grid;
  }
  // Extremely unlikely fallback: a plain random board.
  const grid = emptyGrid();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) grid[r][c] = randomLetter(rng);
  }
  return grid;
}

// Every dictionary word of 3+ letters spelled by one adjacent path on the
// board, found by depth-first search that stops down a dead prefix. Capped,
// so the playability check stays fast.
export function findWords(grid, limit = 60) {
  const found = new Set();
  const seen = new Set();
  const walk = (r, c, word, path) => {
    if (found.size >= limit) return;
    const next = word + grid[r][c];
    if (next.length >= 3 && isWord(next)) found.add(next);
    if (!isPrefix(next)) return;
    for (const [nr, nc] of neighbours(r, c)) {
      const key = nr + ',' + nc;
      if (path.has(key)) continue;
      path.add(key);
      walk(nr, nc, next, path);
      path.delete(key);
    }
  };
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      walk(r, c, '', new Set([r + ',' + c]));
      if (found.size >= limit) return [...found];
    }
  }
  return [...found];
}

// Remove the cells of a solved word, drop the letters above down, and fill
// the tops with fresh letters. Returns the new grid.
export function collapse(grid, cells, rng) {
  const next = grid.map((row) => row.slice());
  for (const [r, c] of cells) next[r][c] = '';
  for (let c = 0; c < SIZE; c++) {
    let write = SIZE - 1;
    for (let r = SIZE - 1; r >= 0; r--) {
      if (next[r][c] !== '') {
        next[write][c] = next[r][c];
        if (write !== r) next[r][c] = '';
        write--;
      }
    }
    for (let r = write; r >= 0; r--) next[r][c] = randomLetter(rng);
  }
  return next;
}

export function cellKey(r, c) {
  return r + ',' + c;
}

// One adjacent path spelling `word` on the board, or null. Used by the
// screenshot presets, so a demo round plays real words on a real board.
export function findPath(grid, word) {
  const walk = (r, c, index, path) => {
    if (grid[r][c] !== word[index]) return null;
    const next = [...path, [r, c]];
    if (index === word.length - 1) return next;
    for (const [nr, nc] of neighbours(r, c)) {
      if (path.some(([pr, pc]) => pr === nr && pc === nc)) continue;
      const found = walk(nr, nc, index + 1, next);
      if (found) return found;
    }
    return null;
  };
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] !== word[0]) continue;
      const found = walk(r, c, 0, []);
      if (found) return found;
    }
  }
  return null;
}
