// The screenshot scenes behind ?shot=title|play|help|over. Each one plays the real rules
// forward from a fresh board: it searches the grid for dictionary words, weaves them through
// the game's own submitPath (chaining when it can), and leaves a half-woven word on the board
// for the play scene, so every frame is what a real round looks like and the same seed always
// gives the same frame.
import { touches } from './board.js';
import { SCREEN_HELP, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { WORDS } from './words.js';

/** A path of touching tiles spelling `word` on this board, or null. Depth-first, deterministic. */
export function findWordPath(tiles, word) {
  function search(index, at, path, used) {
    if (tiles[index].letter !== word[at]) return null;
    path.push(index);
    used.add(index);
    if (at === word.length - 1) return path.slice();
    for (let next = 0; next < tiles.length; next += 1) {
      if (used.has(next) || !touches(index, next)) continue;
      const found = search(next, at + 1, path, used);
      if (found !== null) return found;
    }
    path.pop();
    used.delete(index);
    return null;
  }
  for (let start = 0; start < tiles.length; start += 1) {
    if (tiles[start].letter !== word[0]) continue;
    const found = search(start, 0, [], new Set());
    if (found !== null) return found;
  }
  return null;
}

/** The first dictionary word (3-6 letters) playable on this board, optionally starting with a letter. */
function findPlayable(game, firstLetter) {
  let tried = 0;
  // Longest first, so staged scenes show the satisfying finds a good player makes.
  for (const length of [6, 5, 4, 3]) {
    for (const word of WORDS) {
      if (word.length !== length) continue;
      if (firstLetter !== '' && word[0] !== firstLetter) continue;
      if (game.state.found.includes(word)) continue;
      tried += 1;
      if (tried > 900) return null;
      const path = findWordPath(game.state.tiles, word);
      if (path !== null) return { word, path };
    }
  }
  return null;
}

/** Weave one word through the real rules; returns whether one was woven. */
function weaveOne(game, chained) {
  const last = game.state.lastWord;
  const firstLetter = chained && last !== '' ? last[last.length - 1] : '';
  const found = findPlayable(game, firstLetter) || findPlayable(game, '');
  if (found === null) return false;
  game.clearPath();
  for (const index of found.path) game.extendPath(index);
  game.submitPath();
  return true;
}

/** Let re-dealt tiles land: staged scenes are still frames, so no tile is mid-drop. */
function settle(game) {
  for (const tile of game.state.tiles) tile.drop = 0;
}

/**
 * Set `game` to the named scene (title, play, help or over; any other name is title) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, game) {
  game.reset();
  if (name === 'play') {
    weaveOne(game, false);
    weaveOne(game, true);
    weaveOne(game, true);
    weaveOne(game, true);
    // Leave a word half-woven on the board so the frame shows weaving in progress.
    const next = findPlayable(game, game.state.lastWord === '' ? '' : game.state.lastWord[game.state.lastWord.length - 1]) || findPlayable(game, '');
    if (next !== null) {
      game.clearPath();
      const partial = Math.max(2, next.path.length - 1);
      for (let i = 0; i < partial; i += 1) game.extendPath(next.path[i]);
    }
    game.state.timeLeft = 47;
    game.state.feedbackTime = 2;
    settle(game);
    return { screen: SCREEN_PLAY, best: Math.max(game.state.score, 1250) };
  }
  if (name === 'help') {
    weaveOne(game, false);
    weaveOne(game, true);
    settle(game);
    return { screen: SCREEN_HELP, best: 1250 };
  }
  if (name === 'over') {
    for (let i = 0; i < 7; i += 1) weaveOne(game, true);
    game.state.timeLeft = 0;
    game.state.over = true;
    settle(game);
    return { screen: SCREEN_OVER, best: Math.max(game.state.score, 1250) };
  }
  weaveOne(game, false);
  weaveOne(game, true);
  game.clearPath();
  settle(game);
  return { screen: SCREEN_TITLE, best: 1250 };
}
