// Wordloom boot and the one loop: input is read every frame, the round advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between four screens:
// title, how-to-play, play and round over.
//
// ?seed=N fixes the dealt letters. ?shot=howto|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP_SECONDS } from './config.js';
import { createRandom } from './random.js';
import { backtrackPath, clearPath, tileIndex } from './grid.js';
import { clearTrace, createGame, cut, hint, startRound, tapTile, tick, weave } from './game.js';
import { createInput, inside, tileAtPoint } from './input.js';
import { buttonsFor, createRenderer, SCREEN_HOWTO, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
window.__wordloom = game;

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  void scene;
  let painted = 0;
  function paint() {
    renderer.draw(game, readBest(), { x: -1, y: -1 }, { row: 2, col: 2 });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function beginRound() {
    startRound(game);
    announce('Playing. 120 seconds. Trace a word, then weave it.');
  }

  function finishRound() {
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    announce(`Time's up. Score ${game.score}. Best ${best}.`);
  }

  function handleClicks() {
    for (const point of input.takeClicks()) {
      const buttons = buttonsFor(game.screen);
      if (game.screen === SCREEN_TITLE) {
        if (inside(point, buttons.play)) beginRound();
        else if (inside(point, buttons.howto)) game.screen = SCREEN_HOWTO;
      } else if (game.screen === SCREEN_HOWTO) {
        if (inside(point, buttons.play)) beginRound();
        else if (inside(point, buttons.back)) game.screen = SCREEN_TITLE;
      } else if (game.screen === SCREEN_PLAY) {
        if (inside(point, buttons.weave)) weave(game);
        else if (inside(point, buttons.cut)) cut(game);
        else if (inside(point, buttons.hint)) hint(game);
        else if (inside(point, buttons.clear)) clearTrace(game);
        else {
          const tile = tileAtPoint(point.x, point.y);
          if (tile !== -1) tapTile(game, tile);
        }
      } else if (game.screen === SCREEN_OVER) {
        if (inside(point, buttons.again)) beginRound();
        else if (inside(point, buttons.title)) game.screen = SCREEN_TITLE;
      }
    }
  }

  function stepBack() {
    const path = game.grid.path;
    if (path.length <= 1) clearPath(game.grid);
    else backtrackPath(game.grid, path[path.length - 2]);
  }

  /** Trace the adjacent tile holding `letter`, if one can join the path. */
  function traceLetter(letter) {
    const grid = game.grid;
    const upper = letter.toUpperCase();
    const candidates = [];
    for (let index = 0; index < grid.tiles.length; index += 1) {
      if (grid.tiles[index].letter === upper && !grid.path.includes(index)) candidates.push(index);
    }
    for (const index of candidates) {
      if (tapTile(game, index)) return;
    }
  }

  function handleKeys() {
    for (const key of input.takeKeys()) {
      if (game.screen === SCREEN_TITLE) {
        if (key === 'Enter' || key === ' ') beginRound();
        else if (key === 'h' || key === 'H') game.screen = SCREEN_HOWTO;
      } else if (game.screen === SCREEN_HOWTO) {
        if (key === 'Enter' || key === ' ') beginRound();
        else if (key === 'Escape' || key === 'Backspace') game.screen = SCREEN_TITLE;
      } else if (game.screen === SCREEN_PLAY) {
        if (key.startsWith('Arrow')) input.moveCursor(key);
        else if (key === 'Enter') {
          if (game.grid.path.length > 0) weave(game);
          else tapTile(game, tileIndex(input.cursor.row, input.cursor.col));
        } else if (key === ' ') {
          tapTile(game, tileIndex(input.cursor.row, input.cursor.col));
        } else if (key === 'Backspace') stepBack();
        else if (key === 'Escape') clearTrace(game);
        else if (key === 'c' || key === 'C') cut(game);
        else if (key === 'h' || key === 'H') hint(game);
        else if (/^[a-zA-Z]$/.test(key)) traceLetter(key);
      } else if (game.screen === SCREEN_OVER) {
        if (key === 'Enter' || key === ' ') beginRound();
        else if (key === 'Escape') game.screen = SCREEN_TITLE;
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleClicks();
    handleKeys();
    if (game.screen === SCREEN_PLAY) {
      while (accumulator >= STEP_SECONDS) {
        tick(game, STEP_SECONDS);
        accumulator -= STEP_SECONDS;
        if (game.screen === SCREEN_OVER) {
          finishRound();
          break;
        }
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game, best, input.hover, input.cursor);
  }

  announce('Wordloom. Press Enter to play, or H for how to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
