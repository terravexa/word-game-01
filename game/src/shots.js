// The screenshot scenes behind ?shot=howto|play|end. Each one plays the real rules forward
// from a fresh board for a fixed stretch, steered by a simple autopilot (find the best word
// the board holds, trace it, weave it, cut the thread when it leads nowhere), so every frame
// is what a real round looks like and the same seed always gives the same frame.
import { findWords, threadTile } from './grid.js';
import { cut, startRound, tapTile, tick, weave } from './game.js';

const PLAY_SECONDS = 45;
const STEP = 0.5;
/** Simulated seconds a human takes between weaves, so a staged round reads like a real one. */
const THINK_SECONDS = 3.5;

/** Play one autopilot move: weave the best word on the board, or cut a dead thread. */
function autopilotMove(game) {
  const found = findWords(game.grid, threadTile(game.grid), 7);
  if (found.length === 0) {
    if (threadTile(game.grid) !== -1) cut(game);
    return false;
  }
  const best = found[0];
  for (const index of best.path) tapTile(game, index);
  weave(game);
  return true;
}

/**
 * Set `game` to the named scene (howto, play or end; any other name is howto) and leave its
 * screen ready to draw.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    game.screen = 'howto';
    return;
  }
  startRound(game);
  const seconds = name === 'end' ? Infinity : PLAY_SECONDS;
  let elapsed = 0;
  let guard = 0;
  while (elapsed < seconds && game.screen === 'play' && guard < 4000) {
    guard += 1;
    autopilotMove(game);
    // A human thinks between weaves: advance the clock in small steps so the thread can
    // fray and the timer can run, exactly as it would in a real round.
    for (let t = 0; t < THINK_SECONDS; t += STEP) {
      tick(game, STEP);
      elapsed += STEP;
      if (game.screen !== 'play') break;
    }
  }
}
