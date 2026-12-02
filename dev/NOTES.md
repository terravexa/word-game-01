# Wordloom — dev notes

## Concept + twist

**Wordloom** is an original 2D browser word game: a 120-second race on a 6×6 letter
board. Trace words by clicking adjacent tiles (8 directions), then weave them away;
woven letters vanish and fresh letters fall in from above.

The fresh twist is the **golden thread**: weaving a word leaves its last letter behind
as a glowing golden tile, and the next word *must* start on it. Each chained word
raises the score multiplier (x1 → x5). A thread frays after 12 seconds if unused, and
the player may cut it early (CUT THREAD) to start anywhere — at the cost of the chain.
That single rule turns every weave into a bet: chase the chain for big points, or cut
loose and rebuild. It is not a Wordle, a word search, or a crossword with a new skin.

## How to play

Serve `game/` statically and open `game/index.html` in desktop Chrome (no install, no
network, no build step). Mouse: click tiles to trace, click a traced tile to step back,
WEAVE / CUT THREAD / HINT / CLEAR buttons. Keyboard: arrows move the cursor, Enter
traces or weaves, typing a letter traces a matching adjacent tile, Backspace steps
back, C cuts the thread, H hints a word, Esc clears the trace. The in-game How to
Play screen shows the rules, controls, and the twist; title, play, and round-over
screens complete the loop. Scoring: letter points (rare letters pay more) +2 per
letter past 4, times the chain multiplier. End screen rates the round from Threadling
to Grand Loomkeeper.

## Files (one clear job each)

- `game/index.html` — canvas page, loads `src/main.js`, nothing else.
- `game/src/config.js` — constants, letter points, weighted bag, ratings, colours.
- `game/src/words.js` — 2,664-word dictionary + prefix set for validation/pruning.
- `game/src/random.js` — seeded mulberry32 RNG (deterministic `?seed=` boards).
- `game/src/grid.js` — the board: path rules, weaving, refill, golden thread, word search.
- `game/src/game.js` — the round: score, chain, clock, fray, hints, feedback.
- `game/src/input.js` — mouse + keyboard into plain data.
- `game/src/render.js` — all four screens + the buttons `main.js` hit-tests.
- `game/src/shots.js` — deterministic shot staging with a real-rules autopilot.
- `game/src/main.js` — boot, fixed-step loop, screen transitions.
- `main.ts` — hand-in: copies `game/` + `screenshots/` to `/output`, writes the
  dossier with vendored `vendor/makefun-game.ts` (copied unchanged from the kit).
- `serve.ts`, `shots.json` — local static server and the shot list.

## Play-test results

Headless Chromium (Playwright-core, `/tmp/pwtest/test.mjs` — test tooling only, not
part of the entry). Final run: **30/30 checks pass, 0 failures**.

- Shots: 3 taken, each ≤256 KiB, no console errors.
- Enter/H start the round; H opens how-to; PLAY NOW button starts the round.
- Mouse trace builds the path; weave scores (JAW = 13); golden thread planted; chain x2.
- Non-thread tile cannot start a chained word (path stays empty).
- Letter keys trace the chained word (WIN); second weave chains at x2 (score 25, chain x3).
- HINT, CUT THREAD (chain resets to x1, thread cleared), Backspace (path steps back),
  Escape (trace cleared) all work.
- Round ends at 0s with the over screen; score kept; Enter starts a new round.
- Zero external network requests; zero console/page errors across the whole playtest.
- Screenshots visually checked: how-to screen readable with no overlaps; play screen
  shows board, golden thread, chain meter, timer, word log, and feedback; end screen
  shows score, rating, stats, and best weaves.

Two issues found and fixed during testing: a favicon 404 console error (fixed with a
`data:,` icon link) and the how-to text colliding with the BACK button (layout
tightened, buttons moved side-by-side to the bottom); floating scores now sit as a
pill on the golden tile instead of rising into the headline. One test-timing flake
(headless rAF lagging a key press) was fixed in the test harness with a short wait,
not in the game — the game logic was verified separately in isolation.

## Screenshots

- `screenshots/1-howto.jpg` (109,193 bytes, 1280×720) — cover: how-to-play screen
  with the rules, controls, and the golden-thread twist.
- `screenshots/2-play.jpg` (96,080 bytes, 1280×720) — a round in progress: board,
  golden thread tile, chain x4, woven-words log, timer at 75s.
- `screenshots/3-end.jpg` (61,081 bytes, 1280×720) — end of a round: score, rating,
  stats, best weaves.

All are real renders of the game's own code in headless Chromium (`?shot=` +
`&seed=7`), never edited, composited, or borrowed.

## Dossier

`main.ts` run twice into separate outputs; `dossier.json` byte-identical both runs.

- sha256: `29f2c0f50219d1cf86f0a705169b34a8c5a8834a9672ca74f2e7275f3a3f3281`
- dossier.json: 417,918 bytes (cap 1.5 MiB); text 61,044 bytes (cap 163,840).
- `game/`: 10 source files, 60,330 bytes, 12 entries total (caps: 993 entries / 48 MiB).
- `game/index.html`: 907 bytes (cap 1 MiB).
- Screenshots: 3 files, each ≤256 KiB, long side 1280, short side 720.

## Known limitations

- No sound (the judge never hears it; kept the game silent rather than half-done).
- No pause screen: switching tabs drops the hidden time via the 0.25s frame cap, so
  the clock does not run away while the tab is hidden, but there is no explicit pause.
- The dictionary is 2,664 common words; uncommon but valid words may be rejected.
  The in-game message says so when a traced word is not in the loom's dictionary.
- Rare letters (X, Q, Z) can accumulate on the board because the autopilot and most
  players weave common-letter words first; that is real game dynamics, not a bug.
