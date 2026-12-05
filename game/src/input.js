// Keyboard and pointer input. Dragging across tiles weaves a path (releasing submits it);
// clicking tiles one by one weaves too. On the keyboard, arrows or WASD move a cursor, Space
// picks the tile under it, typing a letter jumps to a touching tile with that letter, Enter
// submits, Backspace undoes a step. One-shot presses are queued as actions and taken once by
// the loop, so a press between two frames is never lost and never counted twice.
import { BOARD, FIELD } from './config.js';
import { cellIndex } from './board.js';

export const ACTION_TILE = 'tile';
export const ACTION_SUBMIT = 'submit';
export const ACTION_UNDO = 'undo';
export const ACTION_CLEAR = 'clear';
export const ACTION_PAUSE = 'pause';
export const ACTION_HELP = 'help';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_LETTER = 'letter';
export const ACTION_DRAG_END = 'drag-end';

/** The tile index under a logical playfield point, or -1 when the point misses the grid. */
export function tileAt(x, y) {
  const step = BOARD.tile + BOARD.gap;
  const col = Math.floor((x - BOARD.x) / step);
  const row = Math.floor((y - BOARD.y) / step);
  if (col < 0 || row < 0 || col >= BOARD.cols || row >= BOARD.rows) return -1;
  const localX = x - BOARD.x - col * step;
  const localY = y - BOARD.y - row * step;
  if (localX > BOARD.tile || localY > BOARD.tile) return -1;
  return cellIndex(col, row);
}

export function createInput(target) {
  const actions = [];
  let cursor = cellIndex(2, 2);
  let dragging = false;
  let dragTiles = 0;
  let lastTile = -1;

  // The same fit-and-centre transform the renderer uses, so a pointer lands on the tile drawn.
  function toLogical(event) {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    const scale = Math.min(width / FIELD.width, height / FIELD.height);
    const offsetX = (width - FIELD.width * scale) / 2;
    const offsetY = (height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX * ratio - offsetX) / scale,
      y: (event.clientY * ratio - offsetY) / scale,
    };
  }

  function queueTile(index) {
    if (index < 0 || index === lastTile) return;
    lastTile = index;
    cursor = index;
    dragTiles += 1;
    actions.push({ type: ACTION_TILE, index });
  }

  target.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    const index = tileAt(point.x, point.y);
    dragging = true;
    dragTiles = 0;
    lastTile = -1;
    if (index >= 0) queueTile(index);
    else actions.push({ type: ACTION_CONFIRM });
    event.preventDefault();
  });
  target.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const point = toLogical(event);
    queueTile(tileAt(point.x, point.y));
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    actions.push({ type: ACTION_DRAG_END, dragged: dragTiles >= 2 });
    lastTile = -1;
  }
  target.addEventListener('pointerup', endDrag);
  target.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (code === 'ArrowLeft' || code === 'KeyA') cursor = cellIndex(Math.max(0, (cursor % BOARD.cols) - 1), Math.floor(cursor / BOARD.cols));
    else if (code === 'ArrowRight' || code === 'KeyD') cursor = cellIndex(Math.min(BOARD.cols - 1, (cursor % BOARD.cols) + 1), Math.floor(cursor / BOARD.cols));
    else if (code === 'ArrowUp' || code === 'KeyW') cursor = cellIndex(cursor % BOARD.cols, Math.max(0, Math.floor(cursor / BOARD.cols) - 1));
    else if (code === 'ArrowDown' || code === 'KeyS') cursor = cellIndex(cursor % BOARD.cols, Math.min(BOARD.rows - 1, Math.floor(cursor / BOARD.cols) + 1));
    else if (code === 'Space') {
      if (!event.repeat) actions.push({ type: ACTION_TILE, index: cursor });
    } else if (code === 'Enter') {
      if (!event.repeat) actions.push({ type: ACTION_SUBMIT });
    } else if (code === 'Backspace') actions.push({ type: ACTION_UNDO });
    else if (code === 'Escape') {
      if (!event.repeat) actions.push({ type: ACTION_CLEAR });
    } else if (code === 'KeyP') {
      if (!event.repeat) actions.push({ type: ACTION_PAUSE });
    } else if (code === 'KeyH') {
      if (!event.repeat) actions.push({ type: ACTION_HELP });
    } else if (code === 'KeyM') {
      if (!event.repeat) actions.push({ type: ACTION_MUTE });
    } else if (code === 'KeyR') {
      if (!event.repeat) actions.push({ type: ACTION_RESTART });
    } else if (/^Key[A-Z]$/.test(code)) {
      actions.push({ type: ACTION_LETTER, letter: code.slice(3) });
    } else return;
    event.preventDefault();
  });

  return {
    /** The queued actions since the last call. */
    takeActions() {
      return actions.splice(0, actions.length);
    },
    /** The keyboard cursor's tile index. */
    cursor() {
      return cursor;
    },
    /** Move the keyboard cursor (after a letter jump or a click). */
    setCursor(index) {
      cursor = index;
    },
  };
}
