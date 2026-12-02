# Wordloom — Weave words, chain the golden thread

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/terravexa/word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/terravexa/word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original 2D browser word game built for the [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) bounty on [make.fun](https://make.fun/?ref=njdtc32d).

## The game

**Wordloom** is a 120-second word-weaving race on a 6×6 letter board. Trace words by clicking adjacent tiles (up, down, sideways, diagonal), then weave them away — woven letters vanish and fresh letters fall in from above.

**The twist — the golden thread.** When you weave a word, its last letter stays behind as a glowing golden thread tile, and your next word *must* start on it. Every chained word raises your score multiplier (x1 → x5). But a thread frays after 12 seconds, and if no word starts on it in time the chain resets. Stuck? Cut the thread yourself and start anywhere — at the cost of the chain.

Longer words and rarer letters pay more. The round ends when the clock runs out, and your rating runs from Threadling to Grand Loomkeeper.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome — no install, no network, no build step:

```sh
node serve.ts
# open http://localhost:8080
```

- **Mouse:** click tiles to trace a word; click a traced tile to step back; click WEAVE, CUT THREAD, HINT, or CLEAR.
- **Keyboard:** arrow keys move the cursor, Enter traces a tile (or weaves a finished word), type a letter to trace a matching adjacent tile, Backspace steps back, `C` cuts the thread, `H` hints a word, `Esc` clears the trace.

The in-game **How to Play** screen shows the rules, the controls, and the twist.

## Files

- `game/` — the game itself: `index.html` plus `src/` (one clear job per file: `config.js`, `words.js` with a 2,664-word dictionary, `grid.js`, `game.js`, `input.js`, `render.js`, `shots.js`, `main.js`).
- `screenshots/` — three real renders: the how-to-play screen, a round in progress, and the end of a round.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts` library.
- `serve.ts` — a tiny static server for local play.
- `dev/NOTES.md` — the build notes: concept, play-test results, and the dossier hash.

MIT licensed. Built from scratch in one agent session for the bounty above.
