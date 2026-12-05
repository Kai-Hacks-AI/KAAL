---
id: CHG3
guid: 874cb638-08ef-48b8-847f-ffbad0708f65
---

# PLAN - CI verifies the Cases of a package through TESTS

## Why

CI's `run Cases` job reports an empty run for the capabilities in the new layout (HOSTS #3980, need N1), and an empty report is not verification. The legacy lister behind it (#3985, held) is not extended: Case discovery belongs to TESTS, and GUARDS is not a mandatory intermediary (CPO, 12-05). Engineering owns the wiring and may wire TESTS directly, so the evidence has no circular dependency on GUARDS.

## From

No workflow runs `kaal-tests` on a package. The only Case job is the legacy `run Cases` in `controls-act.yml`, built on a lister that knows `00-changes` only.

## To

A workflow named with the prefix **KAAL tests** (workflow name and every job name, so the GitHub UI shows `KAAL tests: <capability>`), on `pull_request`, that:

- derives the capabilities a pull request touches from its changed paths under `packages/<cap>`, with no Case discovery of its own;
- runs `kaal-tests verify <package-dir>` of each, on the merge result, with `contents: read` and no secret, and keeps the observer@1 report as an artifact;
- fails the job unless the report is complete: an empty `cases` or `complete: false` shows red, never green.

Check names use exactly the four families `KAAL Engineering`, `KAAL tests`, `KAAL controls` and `KAAL guards`, followed by a specific name. The new check starts non-required and sits beside the legacy `run Cases`, which stays until the new one covers what it did. Making it required is a ruleset change and a WIRE for the Owner's own go. `verify Workflow names` (release/CTL36) judges workflow names today, so the DO must show it accepts the new names or state what it needs.

## Needs

[BLK1](blocks/BLK1-tests-verifies-a-package.md): TESTS verifies every Case of a package in one command. TESTS plans it as CHG8 (#4013, REQ18, Case TC59 `53cc4845-aad2-4087-8b09-a36cd367dc88`). Its block Case TC5 reads only the Observer's report and is UNKNOWN until TC59 is on main.

## Case

[TC4](gaps/GAP1-ci-has-no-package-verification.case.test.ts) verifies [GAP1](gaps/GAP1-ci-has-no-package-verification.md). It reads the repository's workflows and expects one that runs `kaal-tests verify` on `pull_request`, whose workflow name and job names all start with `KAAL tests`. RED today: no workflow runs it.

## Out of scope

Extending the legacy lister, retiring `run Cases`, making any check required, the GUARDS and CONTROLS checks, and any Case of another capability. No DO and no WIRE here. Ids follow Core's assignment at DO.
