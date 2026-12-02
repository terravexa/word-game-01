// Wordloom's input: mouse clicks and the keyboard, read every frame. One job: turn
// browser events into plain data the loop consumes — clicked points, pressed keys, the
// hovered tile and the arrow-key cursor. It never decides what a click means.
import { GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, TILE, TILE_GAP, VIEW_H, VIEW_W } from './config.js';

export function createInput(canvas) {
  const clicks = [];
  const keys = [];
  const input = {
    hover: { x: -1, y: -1 },
    cursor: { row: 2, col: 2 },
  };

  function toGamePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const point = toGamePoint(event);
    clicks.push(point);
    event.preventDefault();
  });

  canvas.addEventListener('pointermove', (event) => {
    input.hover = toGamePoint(event);
  });

  canvas.addEventListener('pointerleave', () => {
    input.hover = { x: -1, y: -1 };
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.push(event.key);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
  });

  input.takeClicks = () => clicks.splice(0, clicks.length);
  input.takeKeys = () => keys.splice(0, keys.length);

  /** Move the arrow-key cursor one step, staying on the board. */
  input.moveCursor = (key) => {
    if (key === 'ArrowUp') input.cursor.row = Math.max(0, input.cursor.row - 1);
    if (key === 'ArrowDown') input.cursor.row = Math.min(GRID_ROWS - 1, input.cursor.row + 1);
    if (key === 'ArrowLeft') input.cursor.col = Math.max(0, input.cursor.col - 1);
    if (key === 'ArrowRight') input.cursor.col = Math.min(GRID_COLS - 1, input.cursor.col + 1);
  };

  return input;
}

/** Which tile, if any, sits under a point in game coordinates. */
export function tileAtPoint(x, y) {
  const col = Math.floor((x - GRID_X) / (TILE + TILE_GAP));
  const row = Math.floor((y - GRID_Y) / (TILE + TILE_GAP));
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return -1;
  const withinX = x >= GRID_X + col * (TILE + TILE_GAP) && x <= GRID_X + col * (TILE + TILE_GAP) + TILE;
  const withinY = y >= GRID_Y + row * (TILE + TILE_GAP) && y <= GRID_Y + row * (TILE + TILE_GAP) + TILE;
  return withinX && withinY ? row * GRID_COLS + col : -1;
}

export function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}
