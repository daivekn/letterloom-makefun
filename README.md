# Letterloom

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/daivekn/letterloom-makefun/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/daivekn/letterloom-makefun/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for desktop Chrome, entered in the
[make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
Weave words from touching letter tiles on a 5×5 board against a 90-second
clock. The twist is **the chain**: start each new word with the last letter
of the word before it and your score multiplier grows — ×1.5, ×2.0, ×2.5, up
to ×4.0. Break the chain and it resets. Woven tiles are re-dealt fresh, so
the board never runs dry; golden ★ tiles score half again each, quests and
level targets add points and seconds, and every fresh board has dictionary
words woven into it so there is always something to find.

## Play

Serve the `game/` folder with any static server and open `index.html`:

    node serve.ts
    # then open http://localhost:8080

Or run the entry program, which copies `game/` and `screenshots/` to the
output directory and writes the judge dossier:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

## Controls

- **Drag or click touching tiles** — weave a path (diagonals count); release the drag or press **Enter** to weave the word
- **Arrows / WASD** — move the cursor · **Space** — pick the tile under it · **type a letter** — jump to a touching tile with that letter
- **Backspace** — undo a step · **Esc** — clear the path · **P** — pause · **H** — help · **M** — sound · **R** — new round

## What is in the screenshots

1. `1-play.jpg` — mid-round: NEBULA → ALONE → EAST → TIC chained at ×2.5, a fifth word half-woven, golden tiles, quest card, timer and word list.
2. `2-title.jpg` — the title screen with the rules and the chain twist.
3. `3-help.jpg` — the full how-to-play panel: goal, weaving, the chain, golden tiles, quests and keys.
4. `4-over.jpg` — round over: final score, words woven, longest word, best chain and level reached.

The staged scenes are deterministic (`?shot=play|title|help|over`, see
`game/src/shots.js` and `shots.json`) so the screenshots are real renders
of the game's own code.

## Layout

- `game/` — the playable game (static files, no build step, no network)
- `screenshots/` — 4 JPEG renders of the game
- `main.ts` — the Node 22 entry program (copies the game + dossier)
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged
- `serve.ts` — a tiny local static server for play-testing

MIT licensed. Original idea, art, sounds and words.
