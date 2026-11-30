# C67 change

## What changes

One line in one source file: `name: KAAL` becomes `name: KAAL tests` in `packages/kaal-engineering/13-source/workflows/ci.yml`. Nothing else in the file changes. The job names (`Hosting (…)`, `Acceptance (…)`, the lane checks, `Guard`, `Guard (…)`) are the check contexts and stay exactly as they are, so no required check, ruleset entry or Guard declaration is touched; GitHub names a check by its job, not by its workflow.

## Why this name

It is specific (not the bare `KAAL`), says what the workflow does (it runs KAAL's tests) and is unique among the workflow names. It is not `KAAL merge group`, `KAAL Branching` or any other name in use.

## Checked before writing this

- Workflow names that other files read: `workflows: [...]` triggers name `Change Isolation review relay` and `sync verify`, never `KAAL`. No `workflow_run` trigger names the workflow `KAAL`.
- Release's `verify-workflow-names` judge reads only the name of each file; the rename shrinks CTL36's baseline by one entry, in the same pull request as the installed copy (Release's WIRE).
- I did not trace every script that prints or filters runs by the workflow name `KAAL` (a tool that lists runs by name would stop finding them). The DO greps `.github`, `engineering`, `packages` and the docs for the bare string and reports what it finds before changing the line.

## One new Case

T1975 (F265), RED in this PLAN (`.red.mjs`): the source `ci.yml` has a top-level `name` that is not the bare `KAAL`, is not empty and is not the name of another workflow source or installed workflow; and its job names are exactly the five it has today. RED today: the name is `KAAL`.

## Not here

No WIRE, no rename of the installed copy, no ruleset, no CTL36 change (Release owns the baseline shrink and the exit). `branching-audit.yml` has no Engineering source; its name is Release's.
