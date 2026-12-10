---
id: CHG34
guid: 0645fe27-4d12-4094-940f-7a04002ff90f
---

# PLAN - the releases Pick installs the package's own dependencies, and a failed Pick says one line

## Why

RELEASES CHG7 (#4663) makes Pick of `packages/kaal-releases` ready-to-pack, but `prepare releases` stays red: the Pick step of `kaal-releases.yml` installs only the PACKAGES tool, never the package, so the bundled `@kaihacksai/kaal-shares` is missing and Pick says needs-fix. `kaal-guides.yml` already installs the package first. The step also fails with a long comment and "exit code 1": the reader cannot tell why. (Owner advice: reduce the message to a short, crisp statement.)

## From

1. `kaal-releases.yml` runs `npm ci` for the PACKAGES tool only, then Pick.
2. A failed Pick or Pack ends the step with the runner's bare exit code.

## To

1. Before Pick, `kaal-releases.yml` runs `if [ -f packages/kaal-releases/package-lock.json ]; then npm ci --ignore-scripts --prefix packages/kaal-releases; fi`, as `kaal-guides.yml` does. A failed installation fails the job (the runner's verdict, not the package's).
2. One script, `engineering/.kaal/wiring/workflows/pick-line.sh <package> <pick.json>`, owned by Engineering beside `standard.md`, prints exactly one line from the Pick result: `Pick <package>: <verdict> (<finding>; <finding>) → skill kaal-packages`, with `Pick <package>: ready-to-pack` (no Skill, a pass) when there are no findings, and `Pick <package>: UNKNOWN (no readable result) → skill kaal-packages` when the file is missing or not JSON. A failing line names the Skill to use, as the Workflow Standard (CHG35) states: the pointer guides investigation and authorizes no remediation, and UNKNOWN stays distinct from FAIL. It exits 0 for ready-to-pack, 1 otherwise. `kaal-releases.yml` runs Pick, Pack's input only if this line says ready-to-pack, writes the line as the step's `::error::` and summary, and stops there; no other failure output of that step is needed. Other workflows adopt it in their own Changes.
3. Changes the workflow source and adds the script and its Cases. One WIRE replaces `.github/workflows/kaal-releases.yml` and needs the Owner's own go on its exact pull request. No ruleset or required-check change.

## Amendment 2: Pack is reached only when Pick's exit status and its verdict both say success

CPO review of the DO: the step must stay fail-closed. It captures the exit status of Pick as well as the verdict in its JSON, and Pack proceeds only when both establish success: a Pick that exits unsuccessfully stops the step even when its JSON says `ready-to-pack`, and the line then says so (`Pick <package>: UNKNOWN (Pick exited <n>) → skill kaal-packages`, UNKNOWN because the two disagree). This adds one Case, [TC616](gaps/GAP2-a-failed-pick-says-one-line.exit.case.test.ts), which runs the real Pick step of `kaal-releases.yml` with a stub at the place `packages-tool.sh` reaches PACKAGES and proves that Pack is not reached when Pick exits unsuccessfully despite a `ready-to-pack` result. It is a Case added in the DO, so it is stated here first; no existing Case changes.

## Because

A package that bundles a dependency cannot be picked without it, and a failure that names itself is fixed faster than one that shows an exit code.

## Cases

[TC610](gaps/GAP1-pick-installs-the-package.case.test.ts) verifies [GAP1](gaps/GAP1-pick-installs-the-package.md). RED today: the Pick step has no installation of the package.

[TC611](gaps/GAP2-a-failed-pick-says-one-line.case.test.ts) verifies [GAP2](gaps/GAP2-a-failed-pick-says-one-line.md). RED today: the script does not exist.

## Out of scope

The other workflows, the RELEASES package content (CHG7), the WIRE itself, any ruleset.
