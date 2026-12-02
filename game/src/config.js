// Wordloom: the numbers and colours everything else reads. One job: constants.
// The game is a 6x6 letter grid on a 1280x720 canvas; a round lasts 120 seconds.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GRID_ROWS = 6;
export const GRID_COLS = 6;
export const TILE = 76;
export const TILE_GAP = 10;
export const GRID_X = 96;
export const GRID_Y = 150;
export const ROUND_SECONDS = 120;
export const STEP_SECONDS = 1 / 60;
export const MIN_WORD = 3;
export const MAX_CHAIN = 5;
export const THREAD_FRAY_SECONDS = 12;
export const BEST_KEY = 'wordloom-best';

// Letter points: common letters are cheap, rare ones pay. Vowels are 1.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// Weighted letter bag for dealing fresh tiles: English-ish frequencies.
export const LETTER_BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGHHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

// Ratings for the end screen, by score in one 120-second round.
export const RATINGS = [
  { min: 0, name: 'Threadling', blurb: 'Every weaver starts with a single thread.' },
  { min: 60, name: 'Apprentice Weaver', blurb: 'The loom is listening to you now.' },
  { min: 130, name: 'Journeyman Weaver', blurb: 'Your threads hold together. Keep chaining.' },
  { min: 220, name: 'Master Weaver', blurb: 'A tapestry of words — beautifully chained.' },
  { min: 340, name: 'Grand Loomkeeper', blurb: 'The loom itself bows to you.' },
];

export const COLORS = {
  bg: '#171226',
  bg2: '#221a38',
  panel: '#241d3d',
  panelEdge: '#3d2f66',
  ink: '#f4eedd',
  muted: '#b7aed6',
  gold: '#f2b234',
  goldSoft: '#c98f1b',
  tile: '#2e2450',
  tileEdge: '#4a3a7d',
  tileSel: '#7a5cff',
  tileSelEdge: '#b9a5ff',
  tileGold: '#f2b234',
  tileGoldEdge: '#ffe08a',
  good: '#5fd68a',
  bad: '#ff6b6b',
  accent: '#7ee0c3',
  button: '#7a5cff',
  buttonEdge: '#b9a5ff',
  danger: '#e05252',
};
