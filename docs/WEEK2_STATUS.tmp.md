# Week 2 ids promised by week.yaml (written in run 1)

`week2/week.yaml`'s checklist already references the ids below. Later runs must create them **exactly**
(or edit the checklist in the same run). The content check needs every checklist item to have ≥1 lesson and
≥1 drill, so these were filled in up front.

## Lessons not yet written
`groups` lists only the 4 written lessons; the rest are commented out in `week.yaml` (the loader throws on a
missing lesson file). Uncomment each one when its file is added:
- Foundations: mutable-collections, collection-pipelines, strings-building-parsing, interfaces-and-players,
  io-and-main, testing-state
- PPT skills (`lessons: []` now): skill-model-the-domain, skill-legal-moves, skill-apply-undo, skill-game-over,
  skill-simple-ai

## Pre-PPT
`preppt/preppt.yaml` and `preppt/files/{Disc.kt, FourInARow.starter.kt, FourInARow.solution.kt}` are
PLACEHOLDERS (parts: [], tests: []) so the week loads. Replace them all. Checklist expects parts:
p1-model, p2-board, p3-game, p4-over, p5-players, p6-loop.

## Check status at the end of run 1
- `npm run typecheck`: clean.
- `npm run check:content`: 85 problems, all expected. 79 are "unknown lesson/drill/pre-PPT part" for the ids
  in this file; the other 6 are "no drills / <40 / <16 write / empty level".
- `npm run check:kotlin`: all Week 2 lesson examples and checks pass. 2 failures are expected, both from the
  placeholder pre-PPT having 0 tests ("no test results returned").
- `npm run coverage` has not been run yet. Run it once the week is complete.

## Drills (id → level, `lesson:` back-link)
warm-up (`drills/warm-up.yaml`):
- w2-enum-opposite → enums-deeper
- w2-enum-entries → enums-deeper
- w2-data-copy → classes-deeper
- w2-char-offset → chars-and-coordinates
- w2-grid-index → arrays-and-grids
- w2-remove-last → mutable-collections
- w2-flatmap → collection-pipelines
- w2-join-row → strings-building-parsing
- w2-interface-impl → interfaces-and-players
- w2-seeded-random → interfaces-and-players
- w2-readln-null → io-and-main
- w2-assert-null → testing-state

standard (`drills/standard.yaml`):
- s2-enum-when → enums-deeper
- s2-require-range → classes-deeper
- s2-parse-square → chars-and-coordinates
- s2-square-name → chars-and-coordinates
- s2-count-in-grid → arrays-and-grids
- s2-history-stack → mutable-collections
- s2-neighbours → skill-legal-moves (or collection-pipelines)
- s2-render-grid → strings-building-parsing
- s2-parse-command → strings-building-parsing
- s2-strategy → interfaces-and-players
- s2-seeded-pick → interfaces-and-players
- s2-line-of-three → skill-game-over
- s2-apply-undo → skill-apply-undo
- s2-trim-indent → testing-state

stretch (`drills/stretch.yaml`):
- x2-class-vs-data → classes-deeper
- x2-grid-copy → arrays-and-grids
- x2-aliasing → mutable-collections
- x2-knight-moves → skill-legal-moves
- x2-regex-move → strings-building-parsing
- x2-greedy-player → skill-simple-ai
- x2-game-loop → io-and-main
- x2-winner → skill-game-over
- x2-undo-test → testing-state
- x2-minimax-depth → skill-simple-ai

ppt-strength (`drills/ppt-strength.yaml`):
- p2-parse-coordinate → chars-and-coordinates
- p2-rook-moves → skill-legal-moves
- p2-render-labelled → strings-building-parsing
- p2-parse-move → strings-building-parsing
- p2-winner-four → skill-game-over
- p2-undo-restores → skill-apply-undo
- p2-lookahead-win → skill-simple-ai

That is 43 ids. The checker also wants ≥40 drills total and ≥16 of type `write`, and every level non-empty;
extra drills beyond this list are fine. Reminder: no Pawn Race logic in any drill (use other games/settings).

## Run 2 status (lessons 5–10)
- Written and listed in `week.yaml` Foundations: mutable-collections, collection-pipelines,
  strings-building-parsing, interfaces-and-players, io-and-main, testing-state (2–4 runnable examples each;
  testing-state has two `mode: test` JUnit examples; checks `<id>-c1`, `<id>-c2`, one predict + one mc each).
  Foundations is now complete; only the PPT-skills lessons remain commented out.
- `npm run check:content`: 75 problems, all expected. 69 are "unknown lesson/drill/pre-PPT part"
  (lessons: only the skill-* ids now; plus all drill ids and pre-PPT parts above), 6 are "no drills / <40 / <16 write / empty level".
- `npm run check:kotlin`: 219 programs, 217 pass. The 2 failures are the placeholder pre-PPT (0 tests), as in run 1.
- Notes for later runs: interfaces-and-players uses Nim (Player.take(sticks)); io-and-main uses a guessing
  game with `playLines(game, lines: List<String>)`; testing-state uses a Garage and a TicTacToe with undo —
  pick different settings for drills/skills to avoid repetition. `readln` appears only in non-run ```kotlin fences.

## Run 3 status (PPT-skills lessons 11–15)
- Written and listed in `week.yaml` group `ppt-skills` (comment block removed): skill-model-the-domain,
  skill-legal-moves, skill-apply-undo, skill-game-over, skill-simple-ai. All 15 Week 2 lessons now exist.
  Each has 2–3 examples (skill-legal-moves has one `mode: test`), one note "In the lab" (hedged), checks
  `<id>-c1`, `<id>-c2` (one predict + one mc each). skill-simple-ai opens with an "Optional extension" note;
  its minimax is depth-limited (depth 4 on a mid-game tic-tac-toe position, plus visited counts at depth 2/4/6).
- Settings used (avoid repeating in drills/pre-PPT): King's Crossing (two kings, walls, 5×5) for modelling;
  king/knight/rook on a 5×5 map-board for legal moves; 3×3 red/blue capturing tokens for apply/undo;
  tic-tac-toe lines + a two-king race with stalemate for game-over; tic-tac-toe random/greedy/minimax for AI.
- `npm run check:content`: 66 problems, all expected: 60 "unknown drill / pre-PPT part", 6 "no drills /
  <40 / <16 write / empty level". No unknown lessons remain.
- `npm run check:kotlin`: 236 programs, 234 pass. The 2 failures are the placeholder pre-PPT (0 tests).

## Run 4 status (drill book)
- Written: `drills/{warm-up,standard,stretch,ppt-strength}.yaml`, 46 drills. All 43 ids above exist with the
  listed lessons, plus 3 extra ppt-strength drills: p2-column-drop → arrays-and-grids, p2-move-to-string →
  classes-deeper, p2-all-moves → collection-pipelines (added to the week.yaml checklist: grids, classes, pipelines).
- Counts: warm-up 12, standard 14, stretch 10, ppt-strength 10; write 26, predict 8, fill 6, mc 6.
- Settings used in drills (pre-PPT can reuse the column-drop idea, it is Connect Four anyway): Heading enum,
  theatre Seat, word Editor undo, Piles of counters, Strip (1-row three-in-a-row) greedy, Race to 10 game loop,
  Race to 4 negamax, battleships coords (a–j, 1–10), rook/knight/king moves, knight puzzle parseMove, Canvas
  paint/undo, tic-tac-toe winner/lookahead, four-in-a-row winner, column drop, draughts Hop toString.
- `npm run check:content`: 17 problems, all "unknown pre-PPT part" (placeholder pre-PPT; run 5 fixes).
- `npm run check:kotlin`: 310 programs, 308 pass. The 2 failures are the placeholder pre-PPT (0 tests).
- `npm run coverage` run; docs/COVERAGE.md regenerated.
