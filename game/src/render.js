// Wordloom's renderer: every pixel the player sees. One job: paint the game state on the
// canvas — title, how-to-play, the round in progress, and the end screen — plus the
// buttons main.js hit-tests (buttonsFor, same rectangles both sides use).
import { COLORS, GRID_COLS, GRID_ROWS, GRID_X, GRID_Y, LETTER_POINTS, MAX_CHAIN, ROUND_SECONDS, THREAD_FRAY_SECONDS, TILE, TILE_GAP, VIEW_H, VIEW_W } from './config.js';
import { pathStatus, pathWord, threadTile, tileRowCol, wordBasePoints } from './grid.js';
import { ratingFor } from './game.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** The clickable buttons on each screen, in game coordinates. */
export function buttonsFor(screen) {
  if (screen === SCREEN_TITLE) {
    return {
      play: { x: 440, y: 470, w: 400, h: 68 },
      howto: { x: 440, y: 554, w: 400, h: 56 },
    };
  }
  if (screen === SCREEN_HOWTO) {
    return {
      play: { x: 660, y: 644, w: 340, h: 54 },
      back: { x: 280, y: 644, w: 340, h: 54 },
    };
  }
  if (screen === SCREEN_PLAY) {
    return {
      weave: { x: 668, y: 396, w: 260, h: 62 },
      cut: { x: 944, y: 396, w: 260, h: 62 },
      hint: { x: 668, y: 470, w: 260, h: 48 },
      clear: { x: 944, y: 470, w: 260, h: 48 },
    };
  }
  return {
    again: { x: 440, y: 520, w: 400, h: 64 },
    title: { x: 440, y: 600, w: 400, h: 56 },
  };
}

function tileRect(index) {
  const { row, col } = tileRowCol(index);
  return { x: GRID_X + col * (TILE + TILE_GAP), y: GRID_Y + row * (TILE + TILE_GAP), w: TILE, h: TILE };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Verdana, Geneva, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function button(ctx, rect, label, enabled, style) {
  ctx.fillStyle = enabled ? style.fill : '#3a3352';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = enabled ? style.edge : '#555070';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, style.size ?? 22, enabled ? style.ink : '#8a84a3', 'center', '700');
}

function wrapLines(ctx, str, maxWidth, size) {
  ctx.font = `400 ${size}px Verdana, Geneva, sans-serif`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, COLORS.bg);
  grad.addColorStop(1, COLORS.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // A faint loom of scattered letters behind everything.
  ctx.fillStyle = 'rgba(122, 92, 255, 0.07)';
  ctx.font = '700 34px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const letters = 'WORDLOOMWEAVECHAINTHREADGOLD';
  for (let i = 0; i < letters.length; i += 1) {
    const x = 40 + ((i * 173) % 1240);
    const y = 30 + ((i * 97) % 660);
    ctx.fillText(letters[i], x, y);
  }
}

function drawTitleScreen(ctx, best) {
  drawBackground(ctx);
  text(ctx, 'W O R D L O O M', VIEW_W / 2, 150, 84, COLORS.gold, 'center', '800');
  text(ctx, 'Weave words. Chain the golden thread. Beat the clock.', VIEW_W / 2, 222, 26, COLORS.ink);
  text(ctx, 'A fresh twist on wordplay — no two rounds deal the same board.', VIEW_W / 2, 258, 19, COLORS.muted);
  // A little woven demo: three golden tiles spelling W-O-W.
  const demo = ['W', 'O', 'W'];
  for (let i = 0; i < 3; i += 1) {
    const x = VIEW_W / 2 - 120 + i * 100;
    ctx.fillStyle = i === 1 ? COLORS.tileGold : COLORS.tile;
    roundRect(ctx, x, 310, 76, 76, 12);
    ctx.fill();
    ctx.strokeStyle = i === 1 ? COLORS.tileGoldEdge : COLORS.tileEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, demo[i], x + 38, 349, 40, i === 1 ? '#241d3d' : COLORS.ink, 'center', '800');
  }
  text(ctx, 'Trace a word, WEAVE it, and the last letter turns to gold.', VIEW_W / 2, 420, 20, COLORS.accent);
  const buttons = buttonsFor(SCREEN_TITLE);
  button(ctx, buttons.play, '▶  PLAY', true, { fill: COLORS.button, edge: COLORS.buttonEdge, ink: '#ffffff', size: 26 });
  button(ctx, buttons.howto, 'HOW TO PLAY', true, { fill: COLORS.panel, edge: COLORS.panelEdge, ink: COLORS.ink, size: 20 });
  if (best > 0) text(ctx, `Best score: ${best}`, VIEW_W / 2, 648, 18, COLORS.muted);
  text(ctx, 'Click PLAY, or press Enter.  •  H shows how to play.', VIEW_W / 2, 680, 15, COLORS.muted);
}

const HOWTO_LINES = [
  ['THE TWIST — THE GOLDEN THREAD', 'When you weave a word, its last letter stays behind as a golden thread tile. Your next word MUST start on that golden tile. Each chained word raises your multiplier: x1, x2, x3, x4, x5. Break the chain and it falls back to x1.'],
  ['HOW TO WEAVE', 'Click letter tiles next to each other (up, down, sideways or diagonal) to trace a word of 3 letters or more. Click WEAVE, or press Enter, to weave it. Woven letters vanish and fresh letters fall in from above.'],
  ['THE THREAD FRAYS', 'A golden thread lasts 12 seconds. If no word starts on it in time, it frays away and the chain resets. Stuck? Press CUT THREAD to cut it yourself and start anywhere — but the chain resets to x1.'],
  ['CONTROLS', 'Mouse: click tiles to trace, click a traced tile to step back. Keyboard: arrows move the cursor, Enter traces or weaves, Backspace steps back, C cuts the thread, H hints a word, Esc clears the trace.'],
  ['THE ROUND', 'You have 120 seconds. Longer words and rarer letters pay more. Ratings run from Threadling to Grand Loomkeeper.'],
];

function drawHowtoScreen(ctx) {
  drawBackground(ctx);
  text(ctx, 'HOW TO PLAY', VIEW_W / 2, 52, 44, COLORS.gold, 'center', '800');
  let y = 108;
  for (const [head, body] of HOWTO_LINES) {
    text(ctx, head, 110, y, 20, COLORS.accent, 'left', '700');
    y += 28;
    const lines = wrapLines(ctx, body, 1060, 17);
    for (const line of lines) {
      text(ctx, line, 110, y, 17, COLORS.ink, 'left', '400');
      y += 23;
    }
    y += 10;
  }
  const buttons = buttonsFor(SCREEN_HOWTO);
  button(ctx, buttons.back, '←  BACK', true, { fill: COLORS.panel, edge: COLORS.panelEdge, ink: COLORS.ink, size: 20 });
  button(ctx, buttons.play, '▶  PLAY NOW', true, { fill: COLORS.button, edge: COLORS.buttonEdge, ink: '#ffffff', size: 22 });
}

function drawPlayScreen(ctx, game, best, hover, cursor) {
  drawBackground(ctx);
  const grid = game.grid;
  const shake = game.clock < game.shakeUntil ? Math.sin(game.clock * 90) * 4 : 0;

  // Top bar: title, score, best, timer.
  text(ctx, 'WORDLOOM', 110, 34, 26, COLORS.gold, 'left', '800');
  text(ctx, `SCORE  ${game.score}`, 640, 34, 26, COLORS.ink, 'center', '700');
  text(ctx, `BEST  ${Math.max(best, game.score)}`, 900, 34, 18, COLORS.muted, 'center', '600');
  const timeFrac = Math.max(0, game.timeLeft / ROUND_SECONDS);
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 1020, 20, 160, 26, 8);
  ctx.fill();
  ctx.fillStyle = game.timeLeft < 20 ? COLORS.bad : COLORS.accent;
  if (timeFrac > 0) {
    roundRect(ctx, 1022, 22, 156 * timeFrac, 22, 6);
    ctx.fill();
  }
  text(ctx, `${Math.ceil(game.timeLeft)}s`, 1100, 34, 17, COLORS.ink, 'center', '700');

  // Current word: big, coloured by whether it is a word yet.
  const word = pathWord(grid);
  const status = pathStatus(grid);
  const wordColor = status === 'word' ? COLORS.good : status === 'dead' ? COLORS.bad : COLORS.ink;
  text(ctx, word === '' ? 'Trace a word on the board…' : word, 350, 92, 40, wordColor, 'center', '800');
  let sub = '';
  if (status === 'word') sub = `A word! Worth ${wordBasePoints(word)} × chain x${game.chain} = ${wordBasePoints(word) * game.chain} points — press Enter or WEAVE.`;
  else if (status === 'prefix') sub = 'Keep going — this could become a word.';
  else if (status === 'dead') sub = 'No word starts this way — click a traced tile to step back.';
  else if (word.length > 0) sub = 'At least 3 letters make a word.';
  else if (threadTile(grid) !== -1) sub = 'Start your word on the golden thread tile.';
  text(ctx, sub, 350, 126, 16, COLORS.muted);

  // The board.
  ctx.save();
  ctx.translate(shake, 0);
  for (let index = 0; index < grid.tiles.length; index += 1) {
    const rect = tileRect(index);
    const tile = grid.tiles[index];
    const inPath = grid.path.includes(index);
    const pathPos = grid.path.indexOf(index);
    const isHover = hover.x >= rect.x && hover.x <= rect.x + rect.w && hover.y >= rect.y && hover.y <= rect.y + rect.h;
    const isCursor = cursor.row * GRID_COLS + cursor.col === index;
    const isHint = game.hintPath !== null && game.clock < game.hintUntil && game.hintPath[0] === index;
    ctx.fillStyle = tile.golden ? COLORS.tileGold : inPath ? COLORS.tileSel : COLORS.tile;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.strokeStyle = tile.golden ? COLORS.tileGoldEdge : inPath ? COLORS.tileSelEdge : isHint ? COLORS.good : isCursor ? COLORS.accent : COLORS.tileEdge;
    ctx.lineWidth = inPath || tile.golden || isCursor || isHint ? 3 : 2;
    ctx.stroke();
    if (isHover && !inPath) {
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
      ctx.fill();
    }
    text(ctx, tile.letter, rect.x + rect.w / 2, rect.y + rect.h / 2 - 6, 34, tile.golden ? '#241d3d' : COLORS.ink, 'center', '800');
    text(ctx, String(LETTER_POINTS[tile.letter] ?? 1), rect.x + rect.w - 14, rect.y + rect.h - 14, 13, tile.golden ? '#5a4305' : COLORS.muted, 'center', '700');
    if (inPath) {
      text(ctx, String(pathPos + 1), rect.x + 14, rect.y + 14, 13, '#d9ccff', 'center', '700');
    }
  }
  // The traced path as a line through the tiles.
  if (grid.path.length > 1) {
    ctx.strokeStyle = 'rgba(185, 165, 255, 0.9)';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < grid.path.length; i += 1) {
      const rect = tileRect(grid.path[i]);
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }
  // Floating scores: a pill on the golden tile itself, fading where it was earned —
  // never rising into the headline above the board.
  for (const f of game.floats) {
    const age = game.clock - f.born;
    const rect = tileRect(f.tile);
    const alpha = Math.max(0, 1 - age / 1.2);
    const label = `${f.text}${f.chain > 1 ? `  (x${f.chain})` : ''}`;
    ctx.font = '800 24px Verdana, Geneva, sans-serif';
    const tw = ctx.measureText(label).width;
    const px = rect.x + rect.w / 2 - tw / 2 - 10;
    const py = rect.y + rect.h / 2 - 18 - age * 14;
    ctx.globalAlpha = alpha * 0.92;
    ctx.fillStyle = '#241d3d';
    roundRect(ctx, px, py, tw + 20, 36, 18);
    ctx.fill();
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = alpha;
    text(ctx, label, rect.x + rect.w / 2, py + 19, 24, COLORS.gold, 'center', '800');
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Right panel: chain, thread, buttons, word log, feedback.
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 648, 150, 556, 200, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'CHAIN', 680, 176, 16, COLORS.muted, 'left', '700');
  let chainText = `x${game.chain}`;
  if (game.chain >= MAX_CHAIN) chainText += '  MAX';
  text(ctx, chainText, 680, 212, 40, COLORS.gold, 'left', '800');
  const thread = threadTile(grid);
  const threadText = thread === -1
    ? 'No golden thread yet — weave a word to plant one.'
    : `Golden thread: ${grid.tiles[thread].letter} — next word starts there. Frays in ${Math.max(0, Math.ceil(THREAD_FRAY_SECONDS - game.threadAge))}s.`;
  const threadLines = wrapLines(ctx, threadText, 500, 16);
  let ty = 252;
  for (const line of threadLines) {
    text(ctx, line, 680, ty, 16, COLORS.ink, 'left', '400');
    ty += 22;
  }
  text(ctx, `Words woven: ${game.wordsWoven.length}   Longest: ${game.longestWord || '—'}   Best chain: x${game.bestChain}`, 680, 322, 15, COLORS.muted, 'left', '600');

  const buttons = buttonsFor(SCREEN_PLAY);
  const canWeave = status === 'word';
  button(ctx, buttons.weave, 'WEAVE  ⏎', canWeave, { fill: '#2e7d4f', edge: COLORS.good, ink: '#ffffff', size: 22 });
  button(ctx, buttons.cut, 'CUT THREAD  (C)', thread !== -1, { fill: COLORS.panel, edge: COLORS.danger, ink: COLORS.ink, size: 18 });
  button(ctx, buttons.hint, 'HINT  (H)', true, { fill: COLORS.panel, edge: COLORS.panelEdge, ink: COLORS.ink, size: 17 });
  button(ctx, buttons.clear, 'CLEAR  (Esc)', word.length > 0, { fill: COLORS.panel, edge: COLORS.panelEdge, ink: COLORS.ink, size: 17 });

  // Word log.
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, 648, 536, 556, 120, 14);
  ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.stroke();
  text(ctx, 'WOVEN WORDS', 680, 562, 15, COLORS.muted, 'left', '700');
  const recent = game.wordsWoven.slice(-5).reverse();
  if (recent.length === 0) {
    text(ctx, 'Nothing woven yet — your words will appear here.', 680, 600, 16, COLORS.muted, 'left', '400');
  } else {
    let ly = 592;
    for (const entry of recent) {
      text(ctx, `${entry.word}`, 680, ly, 17, COLORS.ink, 'left', '700');
      text(ctx, `+${entry.points}`, 1170, ly, 17, COLORS.gold, 'right', '700');
      ly += 24;
      if (ly > 640) break;
    }
  }

  // Feedback line under the board.
  if (game.message !== '' && game.clock < game.messageUntil) {
    const color = game.messageKind === 'good' ? COLORS.good : game.messageKind === 'bad' ? COLORS.bad : COLORS.muted;
    text(ctx, game.message, 350, 688, 17, color, 'center', '600');
  }
}

function drawOverScreen(ctx, game, best) {
  drawBackground(ctx);
  const rating = ratingFor(game.score);
  text(ctx, "TIME'S UP!", VIEW_W / 2, 110, 56, COLORS.gold, 'center', '800');
  text(ctx, `You wove ${game.wordsWoven.length} word${game.wordsWoven.length === 1 ? '' : 's'} into the loom.`, VIEW_W / 2, 168, 22, COLORS.ink);
  text(ctx, `SCORE  ${game.score}`, VIEW_W / 2, 236, 52, COLORS.ink, 'center', '800');
  text(ctx, `Rating: ${rating.name} — ${rating.blurb}`, VIEW_W / 2, 292, 20, COLORS.accent);
  if (game.score >= best && game.score > 0) text(ctx, '★ New best score! ★', VIEW_W / 2, 326, 20, COLORS.gold, 'center', '700');
  const stats = [
    `Longest word: ${game.longestWord || '—'}`,
    `Best chain: x${game.bestChain}`,
    `Threads cut: ${game.cuts}   Threads frayed: ${game.frayed}`,
  ];
  let y = 380;
  for (const line of stats) {
    text(ctx, line, VIEW_W / 2, y, 20, COLORS.muted);
    y += 34;
  }
  const top = game.wordsWoven.slice().sort((a, b) => b.points - a.points).slice(0, 3);
  if (top.length > 0) {
    text(ctx, `Best weaves: ${top.map((e) => `${e.word} (+${e.points})`).join('  •  ')}`, VIEW_W / 2, y + 8, 18, COLORS.ink);
  }
  const buttons = buttonsFor(SCREEN_OVER);
  button(ctx, buttons.again, '↻  WEAVE AGAIN', true, { fill: COLORS.button, edge: COLORS.buttonEdge, ink: '#ffffff', size: 24 });
  button(ctx, buttons.title, 'TITLE', true, { fill: COLORS.panel, edge: COLORS.panelEdge, ink: COLORS.ink, size: 20 });
  text(ctx, 'Press Enter to weave again.', VIEW_W / 2, 680, 15, COLORS.muted);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(game, best, hover, cursor) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (game.screen === SCREEN_TITLE) drawTitleScreen(ctx, best);
      else if (game.screen === SCREEN_HOWTO) drawHowtoScreen(ctx);
      else if (game.screen === SCREEN_PLAY) drawPlayScreen(ctx, game, best, hover, cursor);
      else drawOverScreen(ctx, game, best);
    },
  };
}
