# C49 change

Asked by the CPO through the coordinator (28 Nov), from the retro of core C251 (#3040): the hand-written embed file list failed Acceptance again after a green local run. Derive it or check it locally.

## What happens today

| Step | Where | Who sees a drift |
| --- | --- | --- |
| a Change adds `dist/id-claims.js` | the Change's own DO | nobody: no Case compares the shipped files |
| the PR's Cases run | the Case lane | green |
| Acceptance packs the tarball and compares it with `EXPECTED_TARBALL` | `embed.test.mjs`, only there | the author, after the PR was pushed |

## The design

One list, generated, checked by the same tool that writes it.

1. **`engineering/acceptance/tarball-list.json`** is the list: a sorted array of the paths of the kaal-core tarball. It replaces the inline `EXPECTED_TARBALL`, which the Acceptance test now reads from this file. The test's assertion is unchanged: the packed tarball equals the list.
2. **`engineering/acceptance/tarball-list.mjs`** is the tool, with two modes:
   - `--write` packs a dry run of kaal-core (`npm pack --dry-run --json --ignore-scripts` in `packages/kaal-core`, after the build) and writes the sorted file list to the JSON file. A DO that changes a shipped file runs it and commits the result, so the diff of the list is reviewed with the change that caused it.
   - `--check` does the same dry run and exits 1 naming each file added and each file removed against the JSON file; exit 0 when equal; exit 2 when the dry run cannot be read, never a pass.
3. **The check runs before the push**, by the author: HOW TO WORK names `node engineering/acceptance/tarball-list.mjs --check` after `npm run build` in kaal-core. Acceptance remains the full proof, with the packed tarball and not a dry run.

The tool's options, which the Cases use: `--list <file>` (default `engineering/acceptance/tarball-list.json`) and `--dry-run-output <file>` (default: run the dry run). The paths in the file are prefixed `package/`, as `tarEntries` reads them from the tarball.

## Design questions, with recommendations

1. **Derive the list in the test itself, from the same dry run.** Recommend no: the test would compare the package with itself and could never fail, which removes the proof Acceptance gives that the tarball is exactly the intended contents. The reviewed list is the intent; the tool only makes writing it cheap and checking it early.
2. **A Case in the Case lane that builds kaal-core and runs `--check`.** Recommend no for this Change: it costs a build in every Case run and the lane may not hold `dist/` (it is not tracked). If the Owner wants the check in CI, that is a workflow WIRE with its own Owner go and its own Change.
3. **Where the JSON lives.** Beside the test, in `engineering/acceptance/`, since it is the Acceptance's expectation.

## What this Change pins (Cases, plain `.test.mjs`)

The Cases use a stand-in for the dry run (a canned `npm pack --json` output passed to the tool), so they need no build and no network.

- T1765: `embed.test.mjs` holds no inline list of tarball paths and reads `tarball-list.json`; the JSON file is a sorted array with no duplicate. RED until the DO.
- T1766: `--check` against a dry run that has one file more and one file fewer than the list exits 1 and names both files; against an equal one it exits 0. RED until the DO.
- T1767: `--check` against an unreadable dry run exits 2 and prints no pass; `--write` writes the sorted list and a second `--write` leaves it unchanged. RED until the DO.

## Not in this Change

A workflow change or WIRE, a Case in the Case lane that builds, a change to what Acceptance asserts, or the list of any other package.
