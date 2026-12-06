# Rubik's Cube Solver — make.fun rubiks-cube-solver-01

A solver for [Build the best Rubik's Cube solver, 6 December 2026](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206) on make.fun.

## How it runs

Node 22 runs `main.ts` at the repository root. For every instance under `/input/<id>/` it reads
`cube.txt` (a 54-letter facelet string in Kociemba's order) and writes its answer to
`/output/<id>/solution.txt`, creating the directory itself. The whole set shares one 60-second
wall; every budget below is a deterministic node count, never the clock, so two executions of
the same set write byte-identical outputs.

## How it solves

The core is Herbert Kociemba's two-phase algorithm as implemented by cubejs 1.3.2 (MIT — see
`LICENSE` and `NOTICE`), in `cube.mjs` / `twophase.mjs`. The house baseline stops that search at
its first solution of at most 22 moves on a single view of the cube. This entry searches much
harder around it (`main.ts`, `rot.mjs`):

1. **Screening** — all 24 whole-cube rotations, each on the cube and on its inverse (48 views),
   get a small node budget. A rotated view changes which axis the two-phase subgroup is built
   on; the inverse cube often searches very differently.
2. **Polish** — the five best views from screening are re-searched with a medium budget; a view
   that looks average at screening depth sometimes polishes into the shortest solution.
3. **Shortening attempt** — the winning view is searched once more with `maxLength` one under
   the best length found.

Every candidate is verified by replaying it on the original cube before it can become the
answer, so a frame-mapping mistake can never produce a wrong output. If no view produced a
solution (never seen in testing), a baseline-style first-solution search is the fallback.

On the kit's practice set this scores 700,906 against the house baseline's 585,405, answering
all 10 instances in about 20 seconds of the 60-second wall.
