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

A workflow source, `engineering/.kaal/wiring/workflows/kaal-tests.yml`, named with the prefix **KAAL tests** (workflow name and every job name, so the GitHub UI shows `KAAL tests: <capability>`), on `pull_request`, that:

- selects the affected packages with one small script, `engineering/.kaal/ci/affected-packages.mjs <changed-paths-file> <root>`: from the pull request's changed paths it prints, once each and sorted, the name of every `packages/<name>` whose folder exists in the merge result under `<root>`. A path outside `packages/<name>/`, a file directly in `packages/`, and a package that the pull request deleted select nothing. It has no Case discovery of its own;
- runs `kaal-tests verify <package-dir>` of each, on the merge result, with `contents: read` and no secret, and keeps the observer@1 report as an artifact;
- gates on the reports with one small script, `engineering/.kaal/ci/tests-gate.mjs`, which reads the affected package list and one report per package and exits 0 only when every affected package has a report that is non-empty and complete, whose every `execution` is `succeeded` and whose every outcome is `GREEN`. A missing report, an empty `cases`, `complete: false`, a failed or not-run execution, a RED or UNKNOWN outcome, or an affected package with no report each give a non-zero exit and say which. The gate holds no verdict of its own about Cases beyond that rule.

The workflow travels as a source, because `.github` travels alone (release/CTL42): the Change carries it outside `.github` and is promoted without it. A separate WIRE pull request installs it byte for byte into `.github/workflows/kaal-tests.yml`, with the Owner's go. Amended after the DO: the DO first placed it in `.github` on the collector, which is removed again before promotion.

Check names use exactly the four families `KAAL Engineering`, `KAAL tests`, `KAAL controls` and `KAAL guards`, followed by a specific name. The new check starts non-required and sits beside the legacy `run Cases`, which stays until the new one covers what it did. Making it required is a ruleset change and a WIRE for the Owner's own go. `verify Workflow names` (release/CTL36) judges workflow names today, so the DO must show it accepts the new names or state what it needs.

## Needs

[BLK1](blocks/BLK1-tests-verifies-a-package.md): TESTS verifies every Case of a package in one command. TESTS plans it as CHG8 (#4013, REQ18, Case TC59 `53cc4845-aad2-4087-8b09-a36cd367dc88`). Its block Case TC5 reads only the Observer's report and is UNKNOWN until TC59 is on main.

## Case

[TC4](gaps/GAP1-ci-has-no-package-verification.case.test.ts), [TC6](gaps/GAP1-gate-behaviour.case.test.ts) and [TC7](gaps/GAP1-affected-selection.case.test.ts) verify [GAP1](gaps/GAP1-ci-has-no-package-verification.md). TC4 reads the workflow sources under `engineering/.kaal/wiring/workflows/` and expects one that runs `kaal-tests verify` on `pull_request`, whose workflow name and job names all start with `KAAL tests`. TC6 tests the gate's behaviour, not the workflow text: it runs `tests-gate.mjs` on fixtures and expects exit 0 for a complete, non-empty, all-GREEN, all-succeeded report for every affected package, and a non-zero exit for a RED outcome, an UNKNOWN outcome, an empty report, an incomplete report, a failed execution, and an affected package with no report. TC7 tests the selection: it runs `affected-packages.mjs` on a fixture of changed paths and a fixture root, and expects exactly the existing packages the paths touch, once each, and nothing for paths outside a package, a file in `packages/` itself or a deleted package. All three are RED today: no workflow runs `verify` and neither script exists.

## Out of scope

Extending the legacy lister, retiring `run Cases`, making any check required, the GUARDS and CONTROLS checks, and any Case of another capability. No DO and no WIRE here. Ids follow Core's assignment at DO.
