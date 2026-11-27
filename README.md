# diff-speed entry — make.fun bounty

[![make.fun](https://make.fun/badge/diff-speed-01-run-20261126/flamice/diff-speed-entry-20261127/participation.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![entry](https://make.fun/badge/diff-speed-01-run-20261126/flamice/diff-speed-entry-20261127/entry.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![owner](https://make.fun/badge/diff-speed-01-run-20261126/flamice/diff-speed-entry-20261127/owner.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

Entry for the make.fun bounty "Diff two texts faster" (diff-speed-01-run-20261126):
a faster drop-in for makefun-diff 1.0.0. `solve.js` exports `run({old, new})` returning
the exact same patch string as the reference, using line interning to integer IDs and a
typed-array Myers frontier with the reference's deletion tie-break. `main.ts` is the kit
driver. MIT licensed.
