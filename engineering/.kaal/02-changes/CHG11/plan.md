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

Responsibilities follow the owners (Owner/CPO on #4224): TESTS verifies, CONTROLS directs, prevents, detects and corrects, Engineering composes. The workflow and job names say which is which (CHG9: `KAAL tests` / `verify`, `KAAL controls` / `check`, `KAAL engineers` / `compose`), and Engineering duplicates no CONTROLS machinery.

1. **`KAAL engineers` / `compose packages`** (Engineering): the entry workflow on `pull_request` (and `merge_group`). It reads the packages that declare themselves KAAL packages with `kaal-packages list <packages-dir>` (PACKAGES CHG17 #4222; `kaal` object in the manifest), keeps those affected by the pull request, and hands the list to the next two workflows. A package that does not declare itself is never verified, so KAAL and non-KAAL packages can sit side by side; adding a package changes no workflow. A FAIL or UNKNOWN of `list` fails the job: no list, no verdict.
2. **`KAAL tests` / `verify package <name>`** (TESTS, reusable workflow `kaal-tests.yml` called by the composer; matrix, one check per package, not required): installs the package's own locked dependencies (CHG5), then **compiles** it with Engineering's `ci/compile-package.mjs <dir>`, then observes it with `kaal-tests verify` and uploads the Observer report. The compile is Engineering's use of compilation before TESTS; it reads the package's `kaalBuild` declaration (`language`, `project`, `output`, no second declaration) and uses the package's locked compiler. Pick may compile as part of preparing content, and which capability owns compilation machinery stays open and is not settled here. Output stays in the runner and never becomes a release artifact. A failed or missing compile is UNKNOWN for the package (as a failed install is). TESTS only observes: no judgement in this workflow.
3. **`KAAL controls` / `check packages`** (CONTROLS' judgement composed by Engineering; reusable workflow `kaal-controls.yml`; the only required check of this family): runs always after the matrix and, per package, `debt-check.mjs` of CHG10 (assemble, then `kaal-controls check debt`), and fails when any matrix entry is skipped, cancelled or missing (UNKNOWN, never a pass). The aggregation counts results and judges nothing itself; the judgement and the debt rule are CONTROLS' and CHG10's. Until `check debt` is on main this job cannot be wired; it is not replaced by a local gate.
4. **One workflow per family.** `verify hotfix` (observes fix-less and head) and `verify hosts (Linux|Windows|macOS)` (PRs only, non-required) become jobs of the `KAAL tests` workflow with their own `if` triggers (`merge_group`, pull_request on `hotfixing`). The hotfix composition `compose hotfix` joins the `KAAL engineers` workflow; its judgement moves to `KAAL controls` / `check hotfix` when CONTROLS delivers it. The old workflow files are deleted in the same installing `.github` WIRE.
5. **Wiring.** All of this is `.github`: one WIRE, Kai's own go, no auto-merge; ruleset required checks change only by Kai's go. Open for the DO: a required check from a reusable workflow is reported as `<caller job> / <called job>`; the ruleset must require the name GitHub actually shows, which the DO verifies on a live run before the WIRE.

## Because

A required check that is built from declarations stays correct as packages come and go, and a per-package check says which package failed. UNKNOWN stays UNKNOWN (missing dist, failed compile, failed install), so the gate never turns missing evidence into a pass. One workflow per family keeps the Actions list readable and lets later jobs be composed by Engineering on top.

## Cases

[TC25](gaps/GAP1-packages-from-paths.case.test.ts) verifies [GAP1](gaps/GAP1-packages-from-paths.md); [TC26](gaps/GAP2-no-check-per-package.case.test.ts) verifies [GAP2](gaps/GAP2-no-check-per-package.md); [TC27](gaps/GAP3-no-compile-step.case.test.ts) verifies [GAP3](gaps/GAP3-no-compile-step.md); [TC28](gaps/GAP4-more-than-one-workflow-per-family.case.test.ts) verifies [GAP4](gaps/GAP4-more-than-one-workflow-per-family.md). All are RED today. The Cases read the workflow source, so they stay RED until the installing WIRE puts the files in place.

## Out of scope

`kaal-packages list` (PACKAGES CHG17, draft), `kaal-controls check debt` and the debt rule (CHG10, CONTROLS CHG3), the `compose hotfix` judge itself (CONTROLS `check hotfix` later), ruleset changes, and settling which capability owns compilation machinery (open; Pick may compile as part of preparing content).

## Sequence

PLAN may merge now. The DO waits for CHG7 and CHG9 promotions (workflow names, hotfix jobs), PACKAGES CHG17 DO (`list`) and CHG10 DO (debt rule); the Cases are RED meanwhile by design.
