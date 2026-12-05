// Drawing only: the game's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred, the margin filled with the backdrop colour. The grid
// sits in the middle, score and quests on the left, the word being woven and the words already
// woven on the right — everything a screenshot needs to show the game at a glance.
import { BOARD, FIELD, FONT, LETTER_VALUES, PALETTE, ROUND } from './config.js';
import { cellCol, cellRow } from './board.js';
import { chainMultiplier } from './game.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_HELP = 'help';
export const SCREEN_OVER = 'over';

const PANEL = { left: 24, width: 330, top: 24 };
const SIDE = { left: 918, width: 338, top: 24 };

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.arcTo(x + width, y, x + width, y + radius, radius);
  context.lineTo(x + width, y + height - radius);
  context.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  context.lineTo(x + radius, y + height);
  context.arcTo(x, y + height, x, y + height - radius, radius);
  context.lineTo(x, y + radius);
  context.arcTo(x, y, x + radius, y, radius);
  context.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const fonts = new Map();

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align, weight) {
    const key = `${weight || ''}${size}`;
    if (!fonts.has(key)) fonts.set(key, `${weight ? weight + ' ' : ''}${size}px ${FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.textBaseline = 'middle';
    context.fillText(value, x, y);
  }

  function panel(x, y, width, height) {
    roundRect(context, x, y, width, height, 16);
    context.fillStyle = PALETTE.panel;
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    context.stroke();
  }

  function tileCenter(index) {
    const step = BOARD.tile + BOARD.gap;
    return {
      x: BOARD.x + cellCol(index) * step + BOARD.tile / 2,
      y: BOARD.y + cellRow(index) * step + BOARD.tile / 2,
    };
  }

  function drawTile(state, index, cursor) {
    const tile = state.tiles[index];
    const step = BOARD.tile + BOARD.gap;
    const x = BOARD.x + cellCol(index) * step;
    const y = BOARD.y + cellRow(index) * step - tile.drop;
    const pathAt = state.path.indexOf(index);
    const selected = pathAt >= 0;
    roundRect(context, x, y, BOARD.tile, BOARD.tile, 14);
    if (selected) {
      context.fillStyle = PALETTE.selected;
      context.fill();
      context.strokeStyle = PALETTE.selectedEdge;
      context.lineWidth = 4;
      context.stroke();
    } else if (tile.golden) {
      context.fillStyle = '#4a3a10';
      context.fill();
      context.strokeStyle = PALETTE.golden;
      context.lineWidth = 3;
      context.stroke();
    } else {
      context.fillStyle = PALETTE.tile;
      context.fill();
      context.strokeStyle = PALETTE.tileEdge;
      context.lineWidth = 2;
      context.stroke();
    }
    if (index === cursor && !selected) {
      roundRect(context, x - 4, y - 4, BOARD.tile + 8, BOARD.tile + 8, 16);
      context.strokeStyle = PALETTE.accent;
      context.lineWidth = 3;
      context.stroke();
    }
    const letterColor = selected ? PALETTE.selectedText : tile.golden ? PALETTE.golden : PALETTE.tileText;
    text(tile.letter, x + BOARD.tile / 2, y + BOARD.tile / 2 - 4, 46, letterColor, 'center', 'bold');
    text(
      String(LETTER_VALUES[tile.letter] || 1),
      x + BOARD.tile - 14,
      y + BOARD.tile - 14,
      15,
      selected ? PALETTE.selectedText : PALETTE.tileValue,
      'center',
    );
    if (tile.golden && !selected) {
      text('★', x + 16, y + 16, 16, PALETTE.golden, 'center');
    }
    if (selected) {
      text(String(pathAt + 1), x + 16, y + 16, 15, PALETTE.selectedText, 'center', 'bold');
    }
  }

  function drawPathLine(state) {
    if (state.path.length < 2) return;
    context.beginPath();
    const first = tileCenter(state.path[0]);
    context.moveTo(first.x, first.y);
    for (let i = 1; i < state.path.length; i += 1) {
      const point = tileCenter(state.path[i]);
      context.lineTo(point.x, point.y);
    }
    context.strokeStyle = 'rgba(255, 225, 168, 0.85)';
    context.lineWidth = 7;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.stroke();
  }

  function drawBoard(state, cursor) {
    const shakeX = state.shake > 0 ? Math.sin(state.elapsed * 70) * 5 * state.shake : 0;
    context.save();
    context.translate(shakeX, 0);
    for (let index = 0; index < state.tiles.length; index += 1) drawTile(state, index, cursor);
    drawPathLine(state);
    context.restore();
  }

  function drawLeftPanel(state, best, muted) {
    panel(PANEL.left, PANEL.top, PANEL.width, 672);
    const x = PANEL.left + 24;
    text('LETTERLOOM', x, 58, 34, PALETTE.text, 'left', 'bold');
    text('weave words · chase the chain', x, 88, 16, PALETTE.muted);
    text('SCORE', x, 126, 15, PALETTE.muted, 'left', 'bold');
    text(String(state.score), x, 156, 40, PALETTE.text, 'left', 'bold');
    text(`Best ${best}`, x + 170, 156, 18, PALETTE.muted);
    // The clock: a bar that drains and reddens.
    const frac = Math.max(0, state.timeLeft / ROUND.seconds);
    text('TIME', x, 196, 15, PALETTE.muted, 'left', 'bold');
    text(`${Math.ceil(state.timeLeft)}s`, x + PANEL.width - 48, 196, 20, state.timeLeft <= 10 ? PALETTE.bad : PALETTE.text, 'right', 'bold');
    roundRect(context, x, 212, PANEL.width - 48, 14, 7);
    context.fillStyle = '#17102a';
    context.fill();
    roundRect(context, x, 212, Math.max(8, (PANEL.width - 48) * frac), 14, 7);
    context.fillStyle = state.timeLeft <= 10 ? PALETTE.timerLow : PALETTE.timer;
    context.fill();
    // Level progress toward the next target.
    text(`LEVEL ${state.level}`, x, 252, 15, PALETTE.muted, 'left', 'bold');
    text(`target ${state.target}`, x + PANEL.width - 48, 252, 16, PALETTE.muted, 'right');
    const levelFrac = Math.min(1, state.score / state.target);
    roundRect(context, x, 268, PANEL.width - 48, 10, 5);
    context.fillStyle = '#17102a';
    context.fill();
    roundRect(context, x, 268, Math.max(6, (PANEL.width - 48) * levelFrac), 10, 5);
    context.fillStyle = PALETTE.accent;
    context.fill();
    // The chain: the twist. Shows what letter starts the next link.
    text('CHAIN', x, 306, 15, PALETTE.chain, 'left', 'bold');
    text(`x${chainMultiplier(state.chain).toFixed(1)}`, x + 90, 306, 22, PALETTE.chain, 'left', 'bold');
    for (let i = 0; i < 6; i += 1) {
      context.beginPath();
      context.arc(x + 170 + i * 20, 306, 7, 0, Math.PI * 2);
      context.fillStyle = i < state.chain ? PALETTE.chain : '#3a2d5e';
      context.fill();
    }
    if (state.lastWord !== '') {
      const nextLetter = state.lastWord[state.lastWord.length - 1];
      text(`Start the next word with “${nextLetter}”`, x, 336, 17, PALETTE.text);
      text(`to grow the chain (last: ${state.lastWord})`, x, 358, 15, PALETTE.muted);
    } else {
      text('Weave any word to start.', x, 336, 17, PALETTE.text);
      text('Then start each word with the', x, 358, 15, PALETTE.muted);
      text('last letter of the one before.', x, 378, 15, PALETTE.muted);
    }
    // The current quest.
    roundRect(context, x, 400, PANEL.width - 48, 86, 12);
    context.fillStyle = '#2c2150';
    context.fill();
    context.strokeStyle = PALETTE.golden;
    context.lineWidth = 2;
    context.stroke();
    text('★ QUEST', x + 16, 424, 15, PALETTE.golden, 'left', 'bold');
    if (state.quest !== null) {
      text(state.quest.text, x + 16, 450, 17, PALETTE.text);
      text(`+${state.quest.points} pts · +${ROUND.questBonusSeconds}s`, x + 16, 472, 14, PALETTE.muted);
    }
    // Controls, always on screen.
    text('HOW TO WEAVE', x, 520, 15, PALETTE.muted, 'left', 'bold');
    text('Drag or click touching tiles,', x, 544, 15, PALETTE.text);
    text('release (or Enter) to weave.', x, 564, 15, PALETTE.text);
    text('Arrows move · Space picks ·', x, 592, 15, PALETTE.muted);
    text('type a letter to jump · ⌫ undo', x, 612, 15, PALETTE.muted);
    text('P pause · H help · M sound', x, 632, 15, PALETTE.muted);
    if (muted) text('sound off', x, 660, 14, PALETTE.bad);
  }

  function drawRightPanel(state) {
    panel(SIDE.left, SIDE.top, SIDE.width, 672);
    const x = SIDE.left + 24;
    text('WEAVING', x, 58, 15, PALETTE.muted, 'left', 'bold');
    let current = '';
    for (const index of state.path) current += state.tiles[index].letter;
    text(current === '' ? '—' : current, x, 96, 36, current === '' ? PALETTE.muted : PALETTE.selected, 'left', 'bold');
    if (current.length > 0 && current.length < ROUND.minWord) {
      text(`needs ${ROUND.minWord}+ letters`, x, 126, 15, PALETTE.muted);
    }
    if (state.feedbackTime > 0 && state.feedback !== '') {
      text(state.feedback, x, 150, 16, state.feedbackKind === 'bad' ? PALETTE.bad : PALETTE.good);
    }
    text(`WORDS WOVEN (${state.found.length})`, x, 196, 15, PALETTE.muted, 'left', 'bold');
    const shown = state.found.slice(0, 13);
    for (let i = 0; i < shown.length; i += 1) {
      const word = shown[i];
      text(word, x, 226 + i * 26, 19, i === 0 ? PALETTE.text : PALETTE.muted, 'left', i === 0 ? 'bold' : '');
      text(String(word.length), x + SIDE.width - 48, 226 + i * 26, 15, PALETTE.tileValue, 'right');
    }
    if (state.found.length === 0) {
      text('No words yet — drag through', x, 226, 16, PALETTE.muted);
      text('touching letters to weave one.', x, 248, 16, PALETTE.muted);
    }
    let longest = '';
    for (const word of state.found) if (word.length > longest.length) longest = word;
    text('LONGEST WORD', x, 592, 15, PALETTE.muted, 'left', 'bold');
    text(longest === '' ? '—' : longest, x, 620, 22, PALETTE.text, 'left', 'bold');
    text(`Best chain x${chainMultiplier(state.bestChain).toFixed(1)}`, x, 652, 16, PALETTE.chain);
  }

  function drawPopups(state) {
    for (const popup of state.popups) {
      const alpha = Math.min(1, popup.life);
      context.globalAlpha = alpha;
      text(popup.text, popup.x, popup.y, 34, PALETTE.good, 'center', 'bold');
      context.globalAlpha = 1;
    }
  }

  function overlayPanel(width, height) {
    context.fillStyle = 'rgba(10, 6, 24, 0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    panel(x, y, width, height);
    return { x, y };
  }

  function drawTitle(state, best) {
    const { x, y } = overlayPanel(760, 520);
    const cx = FIELD.width / 2;
    text('LETTERLOOM', cx, y + 64, 54, PALETTE.text, 'center', 'bold');
    text('Weave words. Chase the chain. Beat the clock.', cx, y + 104, 20, PALETTE.chain, 'center');
    const lines = [
      'Drag (or click) through touching letter tiles — diagonals count —',
      'to spell a word of 3+ letters. Release to weave it. Its tiles are',
      're-dealt fresh, so the board never runs dry.',
      '',
      'THE TWIST — THE CHAIN: start each new word with the last letter',
      'of the word before it and your multiplier grows (up to x4.0).',
      'Break the chain and it resets. Golden ★ tiles score half again.',
      'Quests and level targets add points and seconds.',
      '',
      '90 seconds on the clock. How long a chain can you weave?',
    ];
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], cx, y + 152 + i * 24, 17, lines[i].startsWith('THE TWIST') ? PALETTE.chain : PALETTE.text, 'center');
    }
    text('Press Enter or click to start', cx, y + 452, 22, PALETTE.selected, 'center', 'bold');
    if (best > 0) text(`Best score ${best}`, cx, y + 484, 16, PALETTE.muted, 'center');
    void state;
    void x;
  }

  function drawHelp() {
    const { y } = overlayPanel(800, 560);
    const cx = FIELD.width / 2;
    text('HOW TO PLAY', cx, y + 52, 36, PALETTE.text, 'center', 'bold');
    const lines = [
      'GOAL: weave as many words as you can in 90 seconds.',
      'Reach the level target to gain +20s and a harder target.',
      '',
      'WEAVING: drag across touching tiles (diagonals count), or click',
      'them one by one. Release the drag — or press Enter — to weave.',
      'Words need 3+ letters and must be in the dictionary.',
      'Woven tiles are re-dealt, so the board keeps flowing.',
      '',
      'THE CHAIN (the twist): a word that starts with the last letter',
      'of your previous word grows the chain: x1.5, x2.0, x2.5 … x4.0.',
      'Any other word resets it to x1.0. Watch the pink meter.',
      '',
      'GOLDEN ★ tiles: each one in your path adds +50% to the word.',
      'QUESTS: finish the ★ quest for bonus points and +6 seconds.',
      'Longer words and rare letters (J Q X Z) score more.',
      '',
      'KEYS: Arrows/WASD move · Space picks a tile · type a letter to',
      'jump to a touching tile · Enter weaves · Backspace undoes ·',
      'Esc clears · P pause · H help · M sound · R new round',
    ];
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], cx, y + 98 + i * 21, 16, PALETTE.text, 'center');
    }
    text('Press H or click to return', cx, y + 522, 19, PALETTE.selected, 'center', 'bold');
  }

  function drawPaused() {
    const { y } = overlayPanel(520, 240);
    const cx = FIELD.width / 2;
    text('PAUSED', cx, y + 80, 40, PALETTE.text, 'center', 'bold');
    text('Press P, Enter or click to keep weaving', cx, y + 140, 19, PALETTE.selected, 'center');
    text('R starts a fresh round', cx, y + 172, 16, PALETTE.muted, 'center');
  }

  function drawOver(state, best) {
    const { y } = overlayPanel(680, 480);
    const cx = FIELD.width / 2;
    text("TIME! ROUND OVER", cx, y + 58, 38, PALETTE.text, 'center', 'bold');
    text(`Score ${state.score}`, cx, y + 112, 44, PALETTE.selected, 'center', 'bold');
    text(state.score >= best && state.score > 0 ? 'A new best!' : `Best ${best}`, cx, y + 150, 18, PALETTE.muted, 'center');
    let longest = '';
    for (const word of state.found) if (word.length > longest.length) longest = word;
    const stats = [
      `Words woven: ${state.found.length}`,
      `Longest word: ${longest === '' ? '—' : longest}`,
      `Best chain: x${chainMultiplier(state.bestChain).toFixed(1)}`,
      `Level reached: ${state.level}`,
    ];
    for (let i = 0; i < stats.length; i += 1) {
      text(stats[i], cx, y + 196 + i * 30, 20, PALETTE.text, 'center');
    }
    const recent = state.found.slice(0, 8).join('  ·  ');
    if (recent !== '') text(recent, cx, y + 336, 16, PALETTE.muted, 'center');
    text('Press Enter or click to weave again', cx, y + 404, 22, PALETTE.selected, 'center', 'bold');
  }

  function draw(state, screen, best, cursor, muted) {
    resize();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    drawLeftPanel(state, best, muted);
    drawRightPanel(state);
    drawBoard(state, screen === SCREEN_PLAY ? cursor : -1);
    drawPopups(state);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_HELP) drawHelp();
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
