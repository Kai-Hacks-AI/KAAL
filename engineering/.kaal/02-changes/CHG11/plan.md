---
id: CHG11
guid: 724e46d2-1b82-42ef-9452-e7cc887b055e
---

# PLAN - one `KAAL tests` workflow, packages found by self-declaration

## Why

`kaal-tests.yml` verifies the packages a pull request touches in one job, gating on all of them. Four things stand in the way of making it the one required check (Kai 12-07): the package list is computed from paths, not declared by the packages; there is no check per package; a missing build (dist) shows as UNKNOWN with no compile step in front of it; and the hotfix and OS checks live in their own workflows although the standing rule is at most one workflow per family (`KAAL <verb>`, detail in job names, per-job `if`).

## From

One job `verify packages` selects affected packages from changed paths, installs, observes and gates in a single run. `verify hotfix` and the three `verify hosts` checks are separate workflow files.

## To

1. **list packages** (job): reads the packages that declare themselves KAAL packages with `kaal-packages list <packages-dir>` (PACKAGES CHG17 #4222; `kaal` object in the manifest) and keeps those affected by the pull request. A package that does not declare itself is never verified here, so KAAL and non-KAAL packages can sit side by side. Adding a package changes no workflow. A FAIL (malformed declaration) or UNKNOWN (unreadable manifest) of `list` fails the job: no list, no verdict.
2. **verify package &lt;name&gt;** (matrix job, one check per package, not required): installs the package's own locked dependencies (CHG5), **compiles** it, observes it with `kaal-tests verify`, uploads the Observer report. The compile step is Engineering's, as consumer: `ci/compile-package.mjs <dir>` reads the package's own `kaalBuild` declaration (`language`, `project`, `output`; the same field Pick reads, no second declaration) and compiles with the package's locked compiler (compilation is part of Pick, Kai 12-07; there is no `build` verb and CI never packs). Output stays in the runner and never becomes a release artifact; Pick rebuilds with its own pins. A failed or missing compile is UNKNOWN for the package (as a failed install is).
3. **verify packages** (aggregator, the only required check of this family): `needs` the matrix, runs always, and gates on all reports with `tests-gate.mjs` (with the CHG10 debt rule once it is on main). A skipped, cancelled or missing matrix entry is UNKNOWN, never a pass.
4. **One workflow per family.** `verify hotfix` (workflow `KAAL tests`, observes fix-less and head) and `verify hosts (Linux|Windows|macOS)` (PRs only, non-required) become jobs of `kaal-tests.yml` with their own `if` triggers (`merge_group`, pull_request on `hotfixing`); `compose hotfix` and the other Engineering checks move into one `KAAL engineers` workflow. The old workflow files are deleted in the same installing `.github` WIRE.
5. **Wiring.** All of this is `.github`: one WIRE, Kai's own go, no auto-merge; ruleset required checks change only by Kai's go.

## Because

A required check that is built from declarations stays correct as packages come and go, and a per-package check says which package failed. UNKNOWN stays UNKNOWN (missing dist, failed compile, failed install), so the gate never turns missing evidence into a pass. One workflow per family keeps the Actions list readable and lets later jobs be composed by Engineering on top.

## Cases

[TC25](gaps/GAP1-packages-from-paths.case.test.ts) verifies [GAP1](gaps/GAP1-packages-from-paths.md); [TC26](gaps/GAP2-no-check-per-package.case.test.ts) verifies [GAP2](gaps/GAP2-no-check-per-package.md); [TC27](gaps/GAP3-no-compile-step.case.test.ts) verifies [GAP3](gaps/GAP3-no-compile-step.md); [TC28](gaps/GAP4-more-than-one-workflow-per-family.case.test.ts) verifies [GAP4](gaps/GAP4-more-than-one-workflow-per-family.md). All are RED today. The Cases read the workflow source, so they stay RED until the installing WIRE puts the files in place.

## Out of scope

`kaal-packages list` (PACKAGES CHG17, draft), `kaal-controls check debt` and the debt rule (CHG10, CONTROLS CHG3), the `compose hotfix` judge itself (CONTROLS `check hotfix` later), ruleset changes, and moving compilation to another capability (a later decision; it stays inside Pick).

## Sequence

PLAN may merge now. The DO waits for CHG7 and CHG9 promotions (workflow names, hotfix jobs), PACKAGES CHG17 DO (`list`) and CHG10 DO (debt rule); the Cases are RED meanwhile by design.
