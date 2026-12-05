// The letter board: a 5x5 grid of tiles, how a fresh one is woven (dictionary words planted
// along wandering paths, the rest dealt from a weighted letter bag, a few tiles gilded), and
// the path rules a woven word must obey (touching tiles, no tile twice).
import { BOARD, LETTER_BAG } from './config.js';
import { nextInt, pick, shuffled } from './random.js';
import { PRIZE_WORDS, WORDS } from './words.js';

/** The eight neighbours of a cell, diagonals included. */
export const NEIGHBOURS = [
  [-1, -1], [0, -1], [1, -1],
  [-1, 0], [1, 0],
  [-1, 1], [0, 1], [1, 1],
];

export function cellIndex(col, row) {
  return row * BOARD.cols + col;
}

export function cellCol(index) {
  return index % BOARD.cols;
}

export function cellRow(index) {
  return Math.floor(index / BOARD.cols);
}

/** Whether two cells touch, diagonals included (and are not the same cell). */
export function touches(a, b) {
  const dc = Math.abs(cellCol(a) - cellCol(b));
  const dr = Math.abs(cellRow(a) - cellRow(b));
  return dc <= 1 && dr <= 1 && dc + dr > 0;
}

/** One letter dealt from the weighted bag. */
export function dealLetter(random) {
  return LETTER_BAG[nextInt(random, LETTER_BAG.length)];
}

/** A fresh tile: a letter, whether it is golden, and how far it still has to drop in (pixels). */
export function makeTile(random, golden) {
  return { letter: dealLetter(random), golden: golden === true, drop: 0, flash: 0 };
}

/**
 * Try to plant `word` on the grid along a wandering path of free or matching cells.
 * Returns true when the whole word was planted.
 */
function plantWord(random, letters, word) {
  const starts = shuffled(random, letters.map((_, index) => index));
  for (const start of starts) {
    const path = [start];
    const used = new Set([start]);
    let ok = letters[start] === '' || letters[start] === word[0];
    for (let i = 1; ok && i < word.length; i += 1) {
      const from = path[path.length - 1];
      const options = [];
      for (const [dc, dr] of NEIGHBOURS) {
        const col = cellCol(from) + dc;
        const row = cellRow(from) + dr;
        if (col < 0 || row < 0 || col >= BOARD.cols || row >= BOARD.rows) continue;
        const next = cellIndex(col, row);
        if (used.has(next)) continue;
        if (letters[next] !== '' && letters[next] !== word[i]) continue;
        options.push(next);
      }
      if (options.length === 0) {
        ok = false;
        break;
      }
      const next = pick(random, options);
      path.push(next);
      used.add(next);
    }
    if (ok) {
      for (let i = 0; i < word.length; i += 1) letters[path[i]] = word[i];
      return true;
    }
  }
  return false;
}

/**
 * Weave a fresh board: plant a handful of dictionary words (one of them a long prize word) so
 * the board always hides real finds, deal the rest from the bag, and gild a few tiles.
 * Returns { tiles, planted } where planted names the words hidden on the board.
 */
export function weaveBoard(random) {
  const letters = new Array(BOARD.cols * BOARD.rows).fill('');
  const planted = [];
  const prize = pick(random, PRIZE_WORDS);
  if (plantWord(random, letters, prize)) planted.push(prize);
  const pool = shuffled(random, WORDS.filter((word) => word.length >= 3 && word.length <= 5));
  for (const word of pool) {
    if (planted.length >= BOARD.seededWords) break;
    if (plantWord(random, letters, word)) planted.push(word);
  }
  const tiles = letters.map((letter) => {
    const tile = makeTile(random, false);
    if (letter !== '') tile.letter = letter;
    return tile;
  });
  const order = shuffled(random, tiles.map((_, index) => index));
  for (let i = 0; i < BOARD.goldenTiles; i += 1) tiles[order[i]].golden = true;
  return { tiles, planted };
}

/** The word a path spells on this board. */
export function pathWord(tiles, path) {
  let word = '';
  for (const index of path) word += tiles[index].letter;
  return word;
}

/** Whether `index` may extend `path`: unused, and touching the path's last tile (or first). */
export function canExtend(path, index) {
  if (path.includes(index)) return false;
  if (path.length === 0) return true;
  return touches(path[path.length - 1], index);
}

/** Replace the tiles a woven word used with fresh letters that drop in; keeps the gold count. */
export function refreshTiles(random, tiles, path) {
  let goldLost = 0;
  for (const index of path) {
    if (tiles[index].golden) goldLost += 1;
    tiles[index] = makeTile(random, false);
    tiles[index].drop = 40 + nextInt(random, 40);
  }
  // Gild fresh tiles elsewhere so the board always carries its golden tiles.
  const plain = tiles.map((tile, index) => (tile.golden ? -1 : index)).filter((index) => index >= 0);
  const order = shuffled(random, plain);
  for (let i = 0; i < goldLost && i < order.length; i += 1) tiles[order[i]].golden = true;
}
