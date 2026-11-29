# C217 baseline

The baseline is `main` at 01e10982 (hosting through C212 and the C185 promotion), without hosting/C214, which is on its collector and promotes in its own order.

- `packages/kaal-hosting` uses the old numbering: `00-changes` (132 files), `01-intent`, `02-requirements`, `03-architecture`, `04-test` (61), `05-src` (39), `06-defects` (23), and `kaal` (3). Engineering's tools (engineering/C54 DO #3260, not merged) say: 258 moves, 0 conflicts, 4 unplaced (`05-src/AGENTS.md`, `kaal/Hosting.md`, `kaal/core/README.md`, `kaal/core/register.md`). `moves.json` in this folder is that dry run with the git blob of every file.
- `check-layout` says FAIL: each old folder is named, `kaal` has no home, and `10-intent` to `14-operations` are missing.
- `dist` is built by `04-test/engineering-check/build.mjs` from `05-src`, `01-intent` to `03-architecture`, `06-defects`, `kaal` and `04-test/package-check`, and is the only thing the package ships (`files: ["dist"]`, `main`, `bin` and `exports` all point into it).
- 2799 references from outside the package name a path of it (`check-references`): 2487 are in `engineering/change-isolation/transitions.json` (the history of past transitions), 310 in `engineering/release-management` (308 in a history record of collector files, one Change record, four in the source of `sync-act.yml`, which name the package root and `dist`), 2 in `package-lock.json` (the workspace link). Only the three history files name a path that moves. Imports by the package name (152) resolve through the workspace link and do not name a folder.
- Hosting's Cases T1 to T1858 and the whole `test:publisher` script are GREEN on Node 24 (four environmental failures on Node 22 are known).
