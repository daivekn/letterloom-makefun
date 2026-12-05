// Boot and the one loop: input is read every frame, the game advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The
// game moves between five screens: title, play, paused, help and round over.
//
// ?seed=N fixes the board. ?shot=title|play|help|over (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { touches } from './board.js';
import {
  createGame,
  EVENT_LEVEL,
  EVENT_OVER,
  EVENT_QUEST,
  EVENT_REFUSED,
  EVENT_TICK,
  EVENT_WORD,
} from './game.js';
import {
  ACTION_CLEAR,
  ACTION_CONFIRM,
  ACTION_DRAG_END,
  ACTION_HELP,
  ACTION_LETTER,
  ACTION_MUTE,
  ACTION_PAUSE,
  ACTION_RESTART,
  ACTION_SUBMIT,
  ACTION_TILE,
  ACTION_UNDO,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import {
  createRenderer,
  SCREEN_HELP,
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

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
  let painted = 0;
  function paint() {
    renderer.draw(game.state, scene.screen, scene.best, -1, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each word.
  function announce(message) {
    status.textContent = message;
  }

  function startRound() {
    game.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Weave words from touching tiles. Start each word with the last letter of the one before to grow the chain.');
  }

  function endRound() {
    screen = SCREEN_OVER;
    if (game.state.score > best) {
      best = game.state.score;
      saveBest(best);
    }
    audio.over();
    announce(`Round over. Score ${game.state.score}. Best ${best}.`);
  }

  function react(events) {
    if (events & EVENT_WORD) {
      audio.word(game.state.chain);
      announce(game.state.feedback);
    }
    if (events & EVENT_REFUSED) {
      audio.refuse();
      announce(game.state.feedback);
    }
    if (events & (EVENT_QUEST | EVENT_LEVEL)) audio.fanfare();
    if (events & EVENT_TICK) audio.tick(0);
    if (events & EVENT_OVER) endRound();
  }

  /** A typed letter: jump to a touching tile with that letter (any tile when the path is empty). */
  function letterJump(letter) {
    const state = game.state;
    const from = state.path.length === 0 ? -1 : state.path[state.path.length - 1];
    for (let index = 0; index < state.tiles.length; index += 1) {
      if (state.tiles[index].letter !== letter) continue;
      if (state.path.includes(index)) continue;
      if (from >= 0 && !touches(from, index)) continue;
      if (game.extendPath(index)) {
        input.setCursor(index);
        audio.tick(state.path.length);
      }
      return;
    }
  }

  function handleActions() {
    for (const action of input.takeActions()) {
      if (action.type === ACTION_MUTE) {
        announce(audio.toggleMute() ? 'Sound off.' : 'Sound on.');
        continue;
      }
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        if (action.type === ACTION_CONFIRM || action.type === ACTION_SUBMIT || action.type === ACTION_RESTART) startRound();
        else if (action.type === ACTION_HELP) screen = SCREEN_HELP;
        continue;
      }
      if (screen === SCREEN_HELP) {
        if (action.type === ACTION_HELP || action.type === ACTION_CONFIRM || action.type === ACTION_CLEAR || action.type === ACTION_SUBMIT) screen = SCREEN_PLAY;
        continue;
      }
      if (screen === SCREEN_PAUSED) {
        if (action.type === ACTION_PAUSE || action.type === ACTION_CONFIRM || action.type === ACTION_SUBMIT) {
          screen = SCREEN_PLAY;
          announce('Playing.');
        } else if (action.type === ACTION_RESTART) startRound();
        continue;
      }
      // Playing.
      if (action.type === ACTION_TILE) {
        if (game.extendPath(action.index)) audio.tick(game.state.path.length);
      } else if (action.type === ACTION_LETTER) letterJump(action.letter);
      else if (action.type === ACTION_UNDO) game.undoStep();
      else if (action.type === ACTION_CLEAR) {
        if (game.state.path.length > 0) game.clearPath();
        else screen = SCREEN_PAUSED;
      } else if (action.type === ACTION_SUBMIT) react(game.submitPath());
      else if (action.type === ACTION_DRAG_END) {
        if (action.dragged) react(game.submitPath());
      } else if (action.type === ACTION_PAUSE) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (action.type === ACTION_HELP) screen = SCREEN_HELP;
      else if (action.type === ACTION_RESTART) startRound();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        react(game.step(STEP));
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(game.state, screen, best, input.cursor(), audio.muted);
  }

  // Leaving the tab pauses a running round rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Letterloom. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
