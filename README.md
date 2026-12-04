# word-game-20261204

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lujianjun1978730/word-game-20261204/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lujianjun1978730/word-game-20261204/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**LETTER LOOT** — a word-grid heist. Steal words from a 6×6 letter grid before the 120-second clock runs out. [Play it on make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## The wordplay twist

Every word you loot makes the board **collapse**: the stolen tiles vanish, the letters above rain down, and fresh letters drop in from the top. The grid you are looting is never the same twice — a great word can open up a better one, or bury the word you were about to spell. Long words pay more, and looting a word within 6 seconds of the last one raises a combo multiplier up to ×4, so the game rewards fast chains. Three shuffles per round; if a collapse leaves no word on the board, fresh letters arrive free.

## Rules

- Chain adjacent letters — up, down, sideways, or diagonally — to spell a real English word of 3 or more letters.
- A word can only be looted once per round. Longer words are worth more: 3 letters 30, 4 letters 50, 5 letters 80, 6 letters 120, 7 letters 170, 8+ letters 230 points, times the combo (×1 to ×4).
- One round lasts 120 seconds. When the clock hits zero, the vault closes and your haul is scored; the best score is kept between rounds.

## Controls

- **Mouse or touch:** tap or drag across tiles to spell. Tap the last tile again to take it back; tap an earlier tile to cut the word there.
- **Enter** — loot the word · **Esc** — clear · **S** — shuffle the board (3 per round)
- **Loot it / Clear / Shuffle** buttons do the same, on screen.

The how-to-play screen inside the game shows all of this, so the rules travel with the screenshots.

## Run it

```sh
python3 -m http.server --directory game
# then open http://localhost:8000 in a browser
```

No install, no network at runtime, no account. The game is static files under `game/` — open `game/index.html` from any static server and play. `?shot=start|play|end&seed=N` renders fixed states (start screen, mid-round, end screen) for screenshots.

## Layout

- `main.ts` — entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.
- `game/index.html`, `game/styles.css` — page and styling.
- `game/src/rng.js` — seeded RNG (deterministic boards for screenshots).
- `game/src/words.js` — ~2,000-word dictionary plus prefix set.
- `game/src/grid.js` — board generation (hidden words guaranteed), word search, cascades.
- `game/src/game.js` — round state, scoring, combos, shuffles.
- `game/src/render.js`, `game/src/input.js`, `game/src/audio.js`, `game/src/main.js` — display, mouse/touch/keyboard input, WebAudio blips, boot and screenshot presets.
- `screenshots/` — 3 real renders in a browser (start, mid-round, end), 1280×800 JPEG.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
