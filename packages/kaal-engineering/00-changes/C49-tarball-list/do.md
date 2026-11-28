# C49 do

The DO of the merged PLAN (#3119), approved by the CPO. No WIRE, no workflow, no ruleset.

- **`engineering/acceptance/tarball-list.json`** is the list: the 68 sorted paths `EXPECTED_TARBALL` held, moved unchanged (the PLAN said 66, counted before core C251 added two files; no expectation depends on the number).
- **`engineering/acceptance/embed.test.mjs`** reads that file; the inline list is gone and its assertion is unchanged (the packed tarball equals the list).
- **`engineering/acceptance/tarball-list.mjs`** writes (`--write`) and checks (`--check`) the list from `npm pack --dry-run --json --ignore-scripts` of `packages/kaal-core`. `--check` names each file added and each file removed and exits 1; equal exits 0; an unreadable dry run exits 2 and prints no pass.

## How to work

After a change that adds, renames or removes a file kaal-core ships: build it (`npm run build` in `packages/kaal-core`), run `node engineering/acceptance/tarball-list.mjs --check`, and if the change is intended `--write` and commit the list. Acceptance still compares the real tarball with the list.

T1765 to T1767 are green. A run of `--check` against a core build older than main names `dist/id-claims.js` and `.d.ts` as in the list and not in the tarball: the drift this Change is for.
