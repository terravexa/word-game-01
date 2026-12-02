// Wordloom's grid: the 6x6 letter board, the traced path, the golden thread tile.
// One job: hold letters, answer "can this tile join the path?", weave a word away and
// refill the holes. Scoring, the chain and the clock live in game.js, not here.
import { GRID_COLS, GRID_ROWS, LETTER_BAG, LETTER_POINTS } from './config.js';
import { PREFIXES, WORDS, couldBecomeWord, isWord } from './words.js';

export function tileIndex(row, col) {
  return row * GRID_COLS + col;
}

export function tileRowCol(index) {
  return { row: Math.floor(index / GRID_COLS), col: index % GRID_COLS };
}

export function createGrid(random) {
  const tiles = [];
  for (let i = 0; i < GRID_ROWS * GRID_COLS; i += 1) {
    tiles.push({ letter: random.pick(LETTER_BAG), golden: false });
  }
  return { tiles, random, path: [], thread: -1 };
}

export function tileAt(grid, row, col) {
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
  return grid.tiles[tileIndex(row, col)];
}

function adjacent(a, b) {
  const pa = tileRowCol(a);
  const pb = tileRowCol(b);
  return Math.abs(pa.row - pb.row) <= 1 && Math.abs(pa.col - pb.col) <= 1 && a !== b;
}

/** The tile a new word must start on, or -1 when any tile may start one. */
export function threadTile(grid) {
  return grid.thread;
}

/** Can `index` join the current path? A fresh path must start on the golden thread when one glows. */
export function canAdd(grid, index) {
  if (grid.path.includes(index)) return false;
  if (grid.path.length === 0) {
    return grid.thread === -1 || index === grid.thread;
  }
  return adjacent(grid.path[grid.path.length - 1], index);
}

/** Add a tile to the path when the rules allow it; returns true when it joined. */
export function addToPath(grid, index) {
  if (!canAdd(grid, index)) return false;
  grid.path.push(index);
  return true;
}

/** Step the path back to (and including) `index`, or clear it entirely. */
export function backtrackPath(grid, index) {
  if (index === -1) {
    grid.path = [];
    return;
  }
  const at = grid.path.indexOf(index);
  if (at !== -1) grid.path = grid.path.slice(0, at + 1);
}

export function clearPath(grid) {
  grid.path = [];
}

export function pathWord(grid) {
  return grid.path.map((i) => grid.tiles[i].letter).join('');
}

export function pathStatus(grid) {
  const word = pathWord(grid);
  if (word.length < 3) return 'short';
  if (isWord(word)) return 'word';
  if (couldBecomeWord(word)) return 'prefix';
  return 'dead';
}

/** Points for a word before the chain multiplier: letter points, +2 for each letter past 4. */
export function wordBasePoints(word) {
  let sum = 0;
  for (const ch of word) sum += LETTER_POINTS[ch] ?? 1;
  if (word.length > 4) sum += (word.length - 4) * 2;
  return sum;
}

/**
 * Weave the traced path away. The last tile stays behind as the golden thread; every other
 * traced tile is consumed and the column refills from above with fresh letters. Returns null
 * when the path is not a word, else { word, base, golden }.
 */
export function weavePath(grid) {
  const word = pathWord(grid);
  if (!isWord(word)) return null;
  const last = grid.path[grid.path.length - 1];
  const consumed = grid.path.slice(0, -1);
  const base = wordBasePoints(word);
  for (const index of consumed) {
    const { row, col } = tileRowCol(index);
    for (let r = row; r > 0; r -= 1) {
      grid.tiles[tileIndex(r, col)] = grid.tiles[tileIndex(r - 1, col)];
    }
    grid.tiles[tileIndex(0, col)] = { letter: grid.random.pick(LETTER_BAG), golden: false };
  }
  for (const tile of grid.tiles) tile.golden = false;
  grid.tiles[last].golden = true;
  grid.thread = last;
  grid.path = [];
  return { word, base, golden: last };
}

/** Cut the thread: no golden tile, so the next word may start anywhere. */
export function cutThread(grid) {
  if (grid.thread !== -1) grid.tiles[grid.thread].golden = false;
  grid.thread = -1;
  grid.path = [];
}

/** All words the board currently holds, best first — the autopilot and the hint button use this. */
export function findWords(grid, fromIndex, maxLen) {
  const found = [];
  const starts = fromIndex === -1 ? [...Array(GRID_ROWS * GRID_COLS).keys()] : [fromIndex];
  for (const start of starts) {
    const seen = new Set([start]);
    const walk = (index, text) => {
      const next = text + grid.tiles[index].letter;
      if (next.length >= 3 && WORDS.has(next)) {
        found.push({ word: next, path: [...seen], base: wordBasePoints(next) });
      }
      if (next.length >= maxLen || !PREFIXES.has(next)) return;
      const { row, col } = tileRowCol(index);
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const nRow = row + dr;
          const nCol = col + dc;
          if (nRow < 0 || nRow >= GRID_ROWS || nCol < 0 || nCol >= GRID_COLS) continue;
          const nIndex = tileIndex(nRow, nCol);
          if (seen.has(nIndex)) continue;
          seen.add(nIndex);
          walk(nIndex, next);
          seen.delete(nIndex);
        }
      }
    };
    walk(start, '');
  }
  found.sort((a, b) => b.base - a.base || b.word.length - a.word.length);
  return found;
}
