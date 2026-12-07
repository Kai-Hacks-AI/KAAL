---
id: CHG11
guid: 724e46d2-1b82-42ef-9452-e7cc887b055e
---

# PLAN - one `KAAL tests` workflow, packages found by self-declaration

## Why

`kaal-tests.yml` verifies the packages a pull request touches in one job, gating on all of them. Four things stand in the way of making it required (Kai 12-07, Owner/CPO on #4224): the package list is computed from paths, not declared by the packages; no judgement of planned debt separates a Change on its way from a regression; a missing build (dist) shows as UNKNOWN with no compile step in front of it; and the hotfix and OS checks live in their own workflows although the standing rule is at most one workflow per family.

## From

One job `verify packages` selects affected packages from changed paths, installs, observes and gates in a single run. `verify hotfix` and the three `verify hosts` checks are separate workflow files.

## To

Workflows are organised by governed domain, not by execution machinery (CPO): `KAAL packages`, `KAAL tests`, `KAAL controls` (and `KAAL guards`, `KAAL engineers` for what they own) are independent workflows, each applying its own domain standard to its own targets. The `kaal-<name>` command and the `KAAL <name>` workflow are two interfaces to the same capability, not competing implementations. Jobs are named for what they verify (tests) or for their identifiable control objective (controls). There is no generic `check packages`, and no mandatory chain between workflows: no `workflow_call`, no `needs` across families, no aggregator.

1. **Shared selection (Engineering composes).** `ci/select-packages.mjs` returns the packages that declare themselves KAAL packages (`kaal-packages list <packages-dir>`, PACKAGES CHG17 #4222; `kaal` object in the manifest) and are affected by the pull request. Every workflow calls it for its own target selection. A package that does not declare itself is never selected, so KAAL and non-KAAL packages can sit side by side; adding a package changes no workflow. A FAIL or UNKNOWN of `list` fails the calling job: no list, no verdict.
2. **Shared preparation (Engineering composes).** `ci/prepare-package.mjs <dir>` installs the package's own locked dependencies (CHG5) and compiles it. The compile reads the package's `kaalBuild` declaration (`language`, `project`, `output`; no second declaration) and uses the package's locked compiler. This is Engineering's use of compilation before TESTS; Pick may compile as part of preparing content; which capability owns compilation machinery stays open and is not settled here. Output stays in the runner and never becomes a release artifact. A failed install or compile is UNKNOWN for the package.
3. **`KAAL tests` / `verify Test Case standard`** (domain: TESTS' Test Case standard: that a Test Case is identified, traced to its own targets, in one context and beside its target; not the generic execution of all package Cases). Target: the Test Cases of the selected packages. Verification: `kaal-tests check-test-cases <package-dir>`, TESTS' own command, exit code and findings unchanged. Not required until the Owner makes it so (ruleset, Kai's go).
4. **`KAAL controls` / `check undeclared debt`** (domain: CONTROLS' debt, a domain of its own; planned and known debt share the machinery and differ only in origin, and the consumer defines the applicable debt policy in its context (today planned debt from open Changes, CHG10; known debt from DETECTS later, not assumed here); control objective: a RED Case reaches the integration only while an open Change declares it (prevent integration of undeclared debt); not the generic application of all package policies). Target: the Cases of the selected packages against their open Changes. Verification: the job observes its own targets with `kaal-tests verify <package-dir>` (TESTS as instrument; its evidence is its own observation, never another workflow's artifact) after preparation (items 1 and 2), then runs CHG10's `debt-check` per package (assemble per open Change, then `kaal-controls check debt`). A package it cannot observe is UNKNOWN and gates. No duplicate judgement. This is the required check once `check debt` is on main and CHANGES supplies strategy and phase (CHG10); until then it is not wired.

### Domain table

| Workflow / job | Domain standard | Target | Verification or control objective | Command |
| --- | --- | --- | --- | --- |
| `KAAL tests` / `verify Test Case standard` | TESTS: Case standard | Cases of selected packages | Cases conform | `kaal-tests check-test-cases` |
| `KAAL controls` / `check undeclared debt` | CONTROLS: debt standard | RED Cases vs open Changes | a RED is planned by an open Change, else FAIL; absent evidence UNKNOWN | `kaal-controls check debt` over `kaal-tests verify` |
| `KAAL packages` / (PACKAGES' objectives) | PACKAGES: package standard | selected packages | PACKAGES defines direction, detection, correction, prevention | `kaal-packages ...` (not assumed here) |
| `KAAL guards` / (protection points) | GUARDS | boundaries (hooks, CI, tags, schedule) | GUARDS defines | `kaal-guards protect` (not assumed here) |
| `KAAL hosts` / `verify OS (<name>)` | HOSTS: OS interface | kaal-hosts Cases | the OS interface behaves the same on each OS | `kaal-tests verify` as instrument (CHG12) |
| `KAAL changes` / (Emergency Change tests and controls) | CHANGES: Change lifecycle and strategy | Emergency Changes (hotfix) | CHANGES defines; CHG7's interim `verify hotfix` and `compose hotfix` stay until then | `kaal-changes ...` (not assumed here) |

5. **Other domains.** `KAAL packages` jobs are defined by PACKAGES (its direction, detection, correction and prevention objectives) and `KAAL guards` jobs by GUARDS (protection points reusable across Git hooks, CI, tags and scheduled execution); Engineering only composes and wires them and invents none here.
6. **Emergency Change tests and controls are not `KAAL tests`.** The hotfix verification and its judgement are the tests and controls of an Emergency Change; they belong to CHANGES and a `KAAL changes` workflow (CPO, Owner). They leave this Change: CHG7's interim `verify hotfix` and `compose hotfix` stay exactly as installed, under their current names (the ruleset `00 - hotfixing` requires them), and move to `KAAL changes` when CHANGES defines it. CHG11 neither renames nor folds them, and `KAAL tests` carries no hotfix job. One workflow per family stays the standing rule (CHG9's policy): this Change adds no second workflow of a family and has no Case of its own for it, since nothing on main violates it.
6a. **`KAAL hosts` / `verify OS (<name>)`** (domain: HOSTS' OS interface; Linux, Windows, macOS; PRs that touch kaal-hosts; non-required) is an independent workflow and is delivered by its own Change (CHG12), so BOOTS publication does not wait for this redesign.
7. **Wiring.** All of this is `.github`: one WIRE, Kai's own go, no auto-merge; ruleset required checks change only by Kai's go.

## Because

Each domain applies its own standard to its own targets, so a workflow stays correct as packages come and go, says what it verified or which objective it checks, and never depends on another family's machinery. Declarations (not paths) say what a package is. UNKNOWN stays UNKNOWN (missing dist, failed compile, failed install, missing evidence), so no step turns missing evidence into a pass, and each judgement is made once, by its owner, on its own observation.

## Cases

[TC25](gaps/GAP1-packages-from-paths.case.test.ts) verifies [GAP1](gaps/GAP1-packages-from-paths.md); [TC26](gaps/GAP2-no-check-per-package.case.test.ts) verifies [GAP2](gaps/GAP2-no-check-per-package.md) (workflows by domain, no chain); [TC27](gaps/GAP3-no-compile-step.case.test.ts) verifies [GAP3](gaps/GAP3-no-compile-step.md). All three are RED today. The Cases read the workflow source, so they stay RED until the installing WIRE puts the files in place.

## Out of scope

`kaal-packages list` (PACKAGES CHG17, draft), `kaal-controls check debt` and the debt rule (CHG10, CONTROLS CHG3), the hotfix tests and controls (CHANGES, `KAAL changes`), the three-OS HOSTS workflow (CHG12), the jobs of `KAAL packages` (PACKAGES) and `KAAL guards` (GUARDS), ruleset changes, and settling which capability owns compilation machinery (open; Pick may compile as part of preparing content).

## Sequence

PLAN may merge now. The DO waits for CHG7 and CHG9 promotions (workflow names), PACKAGES CHG17 DO (`list`) and CHG10 DO (debt rule); the Cases are RED meanwhile by design.
