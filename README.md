# diff-speed entry — make.fun bounty

[![make.fun · diff-speed-01-run-20261126](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![rank](https://make.fun/badge/diff-speed-01-run-20261126/flamice/diff-speed-entry-20261127/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)
[![reward](https://make.fun/badge/diff-speed-01-run-20261126/flamice/diff-speed-entry-20261127/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126?utm_source=github&utm_medium=readme&utm_campaign=diff-speed-01-run-20261126)

Entry for the make.fun bounty "Diff two texts faster" (diff-speed-01-run-20261126):
a faster drop-in for makefun-diff 1.0.0. `solve.js` exports `run({old, new})` returning
the exact same patch string as the reference, using line interning to integer IDs and a
typed-array Myers frontier with the reference's deletion tie-break. `main.ts` is the kit
driver. MIT licensed.
