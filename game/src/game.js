// Wordloom's round: score, chain, clock, feedback. One job: the rules above the board.
// The board itself lives in grid.js; this file decides what a weave is worth, when the
// thread frays, and when the round ends. It never touches the DOM or the canvas.
import { MAX_CHAIN, RATINGS, ROUND_SECONDS, THREAD_FRAY_SECONDS } from './config.js';
import { addToPath, backtrackPath, clearPath, createGrid, cutThread, findWords, pathStatus, pathWord, threadTile, weavePath } from './grid.js';

export function ratingFor(score) {
  let rating = RATINGS[0];
  for (const candidate of RATINGS) {
    if (score >= candidate.min) rating = candidate;
  }
  return rating;
}

export function createGame(random) {
  return {
    random,
    grid: createGrid(random),
    screen: 'title',
    score: 0,
    chain: 1,
    bestChain: 1,
    timeLeft: ROUND_SECONDS,
    wordsWoven: [],
    longestWord: '',
    cuts: 0,
    frayed: 0,
    threadAge: 0,
    message: '',
    messageKind: '',
    messageUntil: 0,
    floats: [],
    hintPath: null,
    hintUntil: 0,
    clock: 0,
    shakeUntil: 0,
  };
}

export function startRound(game) {
  game.grid = createGrid(game.random);
  game.screen = 'play';
  game.score = 0;
  game.chain = 1;
  game.bestChain = 1;
  game.timeLeft = ROUND_SECONDS;
  game.wordsWoven = [];
  game.longestWord = '';
  game.cuts = 0;
  game.frayed = 0;
  game.threadAge = 0;
  game.message = 'Trace a word on the grid, then WEAVE it.';
  game.messageKind = 'info';
  game.floats = [];
  game.hintPath = null;
  game.clock = 0;
}

function say(game, text, kind) {
  game.message = text;
  game.messageKind = kind;
  game.messageUntil = game.clock + 3.5;
}

/** Tap a tile: extend the path, or step back to a tile already in it. Returns true on a change. */
export function tapTile(game, index) {
  if (game.screen !== 'play') return false;
  if (game.grid.path.includes(index)) {
    backtrackPath(game.grid, index);
    return true;
  }
  if (!addToPath(game.grid, index)) {
    const word = pathWord(game.grid);
    if (game.grid.path.length === 0 && threadTile(game.grid) !== -1) {
      say(game, 'Start on the golden thread tile — the next word begins there.', 'bad');
    } else if (word.length > 0) {
      say(game, 'That tile is not next to your word.', 'bad');
    }
    game.shakeUntil = game.clock + 0.25;
    return false;
  }
  const status = pathStatus(game.grid);
  if (status === 'word') say(game, `"${pathWord(game.grid)}" is a word — WEAVE it!`, 'good');
  else if (status === 'dead') say(game, `"${pathWord(game.grid)}" leads nowhere — tap a tile to step back.`, 'bad');
  return true;
}

export function clearTrace(game) {
  clearPath(game.grid);
}

/** Weave the traced word. Returns the points scored, or 0 when the path is not a word. */
export function weave(game) {
  if (game.screen !== 'play') return 0;
  const word = pathWord(game.grid);
  if (word.length < 3) {
    say(game, 'Trace at least 3 letters first.', 'bad');
    game.shakeUntil = game.clock + 0.25;
    return 0;
  }
  const woven = weavePath(game.grid);
  if (!woven) {
    say(game, `"${word}" is not in the loom's dictionary.`, 'bad');
    game.shakeUntil = game.clock + 0.35;
    return 0;
  }
  const points = woven.base * game.chain;
  game.score += points;
  game.bestChain = Math.max(game.bestChain, game.chain);
  game.wordsWoven.push({ word: woven.word, points });
  if (woven.word.length > game.longestWord.length) game.longestWord = woven.word;
  game.floats.push({ text: `+${points}`, tile: woven.golden, born: game.clock, chain: game.chain });
  game.chain = Math.min(game.chain + 1, MAX_CHAIN);
  game.bestChain = Math.max(game.bestChain, game.chain);
  game.threadAge = 0;
  say(game, `"${woven.word}" woven for ${points} points — chain now x${game.chain}.`, 'good');
  return points;
}

/** Cut the thread on purpose: the chain resets, and the next word may start anywhere. */
export function cut(game) {
  if (game.screen !== 'play' || threadTile(game.grid) === -1) return;
  cutThread(game.grid);
  game.chain = 1;
  game.cuts += 1;
  say(game, 'Thread cut. Chain reset to x1 — start anywhere.', 'info');
}

/** Flash the first tile of the best word the board holds right now. */
export function hint(game) {
  if (game.screen !== 'play') return null;
  const found = findWords(game.grid, threadTile(game.grid), 7);
  if (found.length === 0) {
    say(game, 'No word starts on the thread — CUT it and start fresh.', 'bad');
    return null;
  }
  game.hintPath = found[0].path;
  game.hintUntil = game.clock + 2.5;
  say(game, `Hint: a ${found[0].word.length}-letter word starts on the glowing tile.`, 'info');
  return found[0];
}

/** Advance the clock: the round timer, the fraying thread, the floating scores. */
export function tick(game, dt) {
  game.clock += dt;
  if (game.screen !== 'play') return;
  game.timeLeft -= dt;
  game.floats = game.floats.filter((f) => game.clock - f.born < 1.2);
  if (game.hintPath && game.clock > game.hintUntil) game.hintPath = null;
  if (threadTile(game.grid) !== -1) {
    game.threadAge += dt;
    if (game.threadAge >= THREAD_FRAY_SECONDS) {
      cutThread(game.grid);
      game.chain = 1;
      game.frayed += 1;
      say(game, 'The golden thread frayed away! Chain reset — start anywhere.', 'bad');
    }
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = 'over';
  }
}
