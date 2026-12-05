// The rules and state of a Letterloom round, with no drawing and no browser in it: the board,
// the path being woven, score, the chain multiplier, quests, levels and the clock. step()
// advances one fixed step; submitPath() judges the woven path and returns what happened as
// bit flags, so the caller can react (sound, announcements) without the game knowing screens.
import { LETTER_VALUES, ROUND, SCORE } from './config.js';
import { canExtend, pathWord, refreshTiles, weaveBoard } from './board.js';
import { pick } from './random.js';
import { isWord } from './words.js';

export const EVENT_WORD = 1;
export const EVENT_REFUSED = 2;
export const EVENT_QUEST = 4;
export const EVENT_LEVEL = 8;
export const EVENT_OVER = 16;
export const EVENT_TICK = 32;

/** The quests a round can ask for, one at a time. Each pays points and seconds. */
export const QUESTS = [
  { id: 'long', text: 'Weave a word of 6+ letters', points: 150, test: (word) => word.length >= 6 },
  { id: 'gold', text: 'Weave through a golden tile', points: 100, test: (word, gold) => gold >= 1 },
  { id: 'chain', text: 'Reach a chain of 3', points: 200, test: (word, gold, chain) => chain >= 3 },
  { id: 'vowel', text: 'Weave a word with 3 vowels', points: 120, test: (word) => (word.match(/[AEIOU]/g) || []).length >= 3 },
  { id: 'rare', text: 'Use a J, Q, X or Z', points: 150, test: (word) => /[JQXZ]/.test(word) },
  { id: 'five', text: 'Weave a word of exactly 5', points: 110, test: (word) => word.length === 5 },
];

/** Points for one accepted word, before the chain multiplier: length, letters and gold. */
export function wordPoints(word, goldenCount) {
  let letters = 0;
  for (const letter of word) letters += LETTER_VALUES[letter] || 1;
  const base = (SCORE.perLength[Math.min(word.length, 8)] || 30) + letters * 5;
  return Math.round(base * (1 + SCORE.goldenBonus * goldenCount));
}

/** The multiplier the current chain gives: 1x, then half again per link, capped. */
export function chainMultiplier(chain) {
  return Math.min(1 + SCORE.chainStep * chain, SCORE.chainCap);
}

export function createGame(random) {
  const state = {
    tiles: [],
    planted: [],
    path: [],
    score: 0,
    level: 1,
    target: ROUND.firstTarget,
    timeLeft: ROUND.seconds,
    chain: 0,
    bestChain: 0,
    lastWord: '',
    found: [],
    quest: null,
    feedback: '',
    feedbackKind: '',
    feedbackTime: 0,
    lastPoints: 0,
    popups: [],
    shake: 0,
    over: false,
    elapsed: 0,
  };

  function nextQuest() {
    state.quest = pick(random, QUESTS);
  }

  function reset() {
    const woven = weaveBoard(random);
    state.tiles = woven.tiles;
    state.planted = woven.planted;
    state.path = [];
    state.score = 0;
    state.level = 1;
    state.target = ROUND.firstTarget;
    state.timeLeft = ROUND.seconds;
    state.chain = 0;
    state.bestChain = 0;
    state.lastWord = '';
    state.found = [];
    state.feedback = '';
    state.feedbackKind = '';
    state.feedbackTime = 0;
    state.lastPoints = 0;
    state.popups = [];
    state.shake = 0;
    state.over = false;
    state.elapsed = 0;
    nextQuest();
  }

  function setFeedback(text, kind) {
    state.feedback = text;
    state.feedbackKind = kind;
    state.feedbackTime = 2.2;
  }

  /** Add a tile to the path when the rules allow; returns whether it joined. */
  function extendPath(index) {
    if (state.over) return false;
    if (state.path.length > 0 && state.path[state.path.length - 1] === index) return false;
    // Stepping back onto the previous tile undoes the last step (dragging back).
    if (state.path.length >= 2 && state.path[state.path.length - 2] === index) {
      state.path.pop();
      return true;
    }
    if (!canExtend(state.path, index)) return false;
    state.path.push(index);
    return true;
  }

  /** Take the last tile off the path (Backspace). */
  function undoStep() {
    if (state.path.length > 0) state.path.pop();
  }

  function clearPath() {
    state.path = [];
  }

  /**
   * Judge the woven path. An accepted word scores (length + letters, gold, chain), its tiles
   * are re-dealt, and the chain grows when the word starts with the last word's last letter.
   */
  function submitPath() {
    if (state.over || state.path.length < ROUND.minWord) return 0;
    const word = pathWord(state.tiles, state.path);
    if (state.found.includes(word)) {
      setFeedback(`${word} already woven`, 'bad');
      state.shake = 0.3;
      clearPath();
      return EVENT_REFUSED;
    }
    if (!isWord(word)) {
      setFeedback(`${word} is not in the dictionary`, 'bad');
      state.shake = 0.3;
      clearPath();
      return EVENT_REFUSED;
    }
    let events = EVENT_WORD;
    const goldenCount = state.path.filter((index) => state.tiles[index].golden).length;
    const chained = state.lastWord !== '' && word[0] === state.lastWord[state.lastWord.length - 1];
    state.chain = chained ? state.chain + 1 : 0;
    state.bestChain = Math.max(state.bestChain, state.chain);
    const points = Math.round(wordPoints(word, goldenCount) * chainMultiplier(state.chain));
    state.score += points;
    state.lastPoints = points;
    state.found.unshift(word);
    state.lastWord = word;
    state.popups.push({ text: `+${points}`, x: 640, y: 300, life: 1.1 });
    setFeedback(
      chained ? `${word} +${points} — chain x${chainMultiplier(state.chain).toFixed(1)}` : `${word} +${points}`,
      'good',
    );
    refreshTiles(random, state.tiles, state.path);
    clearPath();
    if (state.quest !== null && state.quest.test(word, goldenCount, state.chain)) {
      state.score += state.quest.points;
      state.timeLeft += ROUND.questBonusSeconds;
      setFeedback(`Quest done: ${state.quest.text} (+${state.quest.points}, +${ROUND.questBonusSeconds}s)`, 'good');
      events |= EVENT_QUEST;
      nextQuest();
    }
    if (state.score >= state.target) {
      state.level += 1;
      state.target = Math.round(state.target * ROUND.targetGrowth);
      state.timeLeft += ROUND.levelBonusSeconds;
      setFeedback(`Level ${state.level}! +${ROUND.levelBonusSeconds}s — target ${state.target}`, 'good');
      events |= EVENT_LEVEL;
    }
    return events;
  }

  /** Advance one fixed step: the clock, tile drop-ins, feedback and popups fade. */
  function step(dt) {
    let events = 0;
    if (!state.over) {
      state.elapsed += dt;
      state.timeLeft -= dt;
      if (state.timeLeft <= 10 && state.timeLeft > 0 && Math.floor(state.timeLeft) !== Math.floor(state.timeLeft + dt)) {
        events |= EVENT_TICK;
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.over = true;
        events |= EVENT_OVER;
      }
    }
    for (const tile of state.tiles) {
      if (tile.drop > 0) tile.drop = Math.max(0, tile.drop - dt * 320);
      if (tile.flash > 0) tile.flash = Math.max(0, tile.flash - dt * 2);
    }
    if (state.feedbackTime > 0) state.feedbackTime -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    for (const popup of state.popups) {
      popup.life -= dt;
      popup.y -= dt * 36;
    }
    state.popups = state.popups.filter((popup) => popup.life > 0);
    return events;
  }

  reset();
  return { state, reset, extendPath, undoStep, clearPath, submitPath, step };
}
