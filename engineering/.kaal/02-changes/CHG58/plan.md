---
id: CHG58
guid: 3d9d9580-8955-4b15-ae35-8f7ca0df171c
---

# PLAN - a hint on touch: outdated dependencies and old action pins

## Why

Kai: npm is verbose, so a hint on every touch of a package can surface outdated dependencies, and the same for action pins when `engineering/13-source/github` is touched. A hint, never a FAIL, and never green when it cannot answer. It complements Dependabot for npm (scheduled pull requests, CHG57) and is the only reminder for Actions, which stay out of Dependabot for now (Kai): the source stays the truth and a pin moves only through an ordinary Change. Kai's game plan: prototype in Engineering first.

## From

Nothing tells the author of a pull request that a package they touch has outdated dependencies, or that an action pin in a workflow source is old.

## To

A script `engineering/13-source/github/scripts/outdated-hint.sh <root> <changed-paths-file>`, run by a workflow row on a pull request:

1. For each touched `packages/<name>` that has a `package.json` (and only those), run `npm outdated --json` there. Outdated: `hint: <name>: <dependency> <current> -> <latest>` per dependency. Nothing outdated: `hint: <name>: up to date`. Not answerable (a nonzero exit with no result, an exit other than 0 or 1, a result that is not JSON): `hint: <name>: UNKNOWN (...)`, never "up to date".
2. For each touched workflow or action source under `engineering/13-source/github/`, compare every `uses: <owner>/<repo>@<sha> # <version>` with the latest release of its repository (`gh api repos/<owner>/<repo>/releases/latest`). Older (lower major when the comment names only a major, otherwise any other release) prints a hint. A latest release that cannot be read, or a pin without a version comment, prints `hint: ... UNKNOWN (...)`. Local `./` actions are skipped.
3. A delivery that touches neither prints `hint: nothing to check (no package and no workflow source touched)`. Every line goes to the job summary. The exit status is 0 in every outcome except a usage error (1): a hint never fails the row, and UNKNOWN is visible in the line, not hidden in the exit.

## Because

Outdated is information, so it is a hint: a failing check would block unrelated work for a date. A hint that cannot answer says so and never reads as green. Engineering composes: the row decides when to run; the freshness fact is a package fact, so PACKAGES may supply the npm part later (SHARES supplies the result shape), after the prototype has shown what is useful.

## Test Cases

[TC664](gaps/GAP1-a-touched-package-names-its-outdated-dependencies.case.test.ts) verifies [GAP1](gaps/GAP1-a-touched-package-names-its-outdated-dependencies.md); [TC665](gaps/GAP2-an-unanswered-check-is-unknown-never-green.case.test.ts) verifies [GAP2](gaps/GAP2-an-unanswered-check-is-unknown-never-green.md); [TC666](gaps/GAP3-an-action-pin-in-a-touched-workflow-source-is-compared.case.test.ts) verifies [GAP3](gaps/GAP3-an-action-pin-in-a-touched-workflow-source-is-compared.md); [TC667](gaps/GAP4-only-what-is-touched-is-checked-and-nothing-fails.case.test.ts) verifies [GAP4](gaps/GAP4-only-what-is-touched-is-checked-and-nothing-fails.md). They run the real script with a stub `npm` and a stub `gh` earlier on `PATH`, so the environment is faked and the behaviour is not. RED today (no script, 11 tests); validated GREEN (11/11) against a throwaway script, which was removed.

## Order

The collector `kaal/engineering/outdated-hint` is cut from main. The DO adds the script only. Wiring is separate: one row per workflow, each its own WIRE with Kai's go (the capability workflow shape of the workflow standard, item 9, has no `kaal-packages` workflow yet; the first row can live in an existing one or in that planned workflow).

## Needs (stated, not solved here)

- The row that calls the script, and the network access of the runner for `npm outdated` and `gh`; `gh` needs the job's token with read access to public releases.
- `npm audit` was mentioned and is not in this PLAN: a vulnerability is a different fact from "outdated", with its own handling (Dependabot security updates). It can be a second hint later.
- Whether PACKAGES takes over the npm part.

## Out of scope

Any WIRE, workflow row, ruleset or variable; Dependabot; failing on outdated; a scheduled sweep.
