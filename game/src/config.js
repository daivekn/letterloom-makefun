// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const BOARD = {
  cols: 5,
  rows: 5,
  /** Pixel size of one tile and the gap between tiles, in logical pixels. */
  tile: 92,
  gap: 10,
  /** Top-left corner of the grid on the playfield. */
  x: 390,
  y: 120,
  /** How many dictionary words are woven into every fresh board so it always has finds. */
  seededWords: 7,
  /** Golden tiles on the board at any time: words woven through them score half again each. */
  goldenTiles: 3,
};

export const ROUND = {
  /** Seconds on the clock when a round starts. */
  seconds: 90,
  /** Extra seconds a completed quest or a level-up adds. */
  questBonusSeconds: 6,
  levelBonusSeconds: 20,
  /** Score that finishes level 1; each later level asks half as much again. */
  firstTarget: 600,
  targetGrowth: 1.5,
  /** The shortest word the loom accepts. */
  minWord: 3,
};

export const SCORE = {
  /** Points per letter by word length, before letter values, gold and the chain. */
  perLength: { 3: 30, 4: 50, 5: 80, 6: 120, 7: 180, 8: 260 },
  /** Each golden tile in the path multiplies the word by this much extra. */
  goldenBonus: 0.5,
  /** The chain multiplier grows by this per link, up to the cap. */
  chainStep: 0.5,
  chainCap: 4,
};

/** Letter values, Letterloom's own: rare letters are worth more. */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/**
 * How often each letter is dealt into a fresh tile (a weighted bag, roughly English frequency
 * with extra vowels so short words keep appearing).
 */
export const LETTER_BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export const PALETTE = {
  backdrop: '#141021',
  panel: '#221a38',
  panelEdge: '#3a2d5e',
  tile: '#2e2450',
  tileEdge: '#574a8f',
  tileText: '#f3efff',
  tileValue: '#b7a8e8',
  selected: '#ffb84d',
  selectedEdge: '#ffe1a8',
  selectedText: '#2a1a05',
  golden: '#ffd94d',
  goldenEdge: '#fff3b0',
  good: '#5ee08a',
  bad: '#ff6b6b',
  text: '#f3efff',
  muted: '#a79bcf',
  accent: '#8f7bff',
  chain: '#ff8fd1',
  timer: '#5ee08a',
  timerLow: '#ff6b6b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letterloom.best';
