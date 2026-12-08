---
id: CHG26
guid: 5ff495b3-281f-4ec3-8aba-3ccd2aa9bc18
---

# PLAN - Required checks have fixed names, and the source test of KAAL hosts needs positive evidence

## Why

Kai, 12-08: the first view of the `KAAL hosts` rows in the GitHub UI showed the OS row as `verify OS (${{ matrix.host }})` when skipped. A job skipped before its matrix is expanded keeps the unexpanded name, so a check required by its real name (`verify OS (Linux)`) is never reported on a pull request that skips it and that pull request cannot merge. Separately, the CPO review of CHG25 found that the source test of `verify hosts` first rejected only skipped tests and so accepted an empty run; the DO fixed it, but no Case asserts the rule (retained follow-up of the CHG25 ACT).

## From

1. `kaal-hosts.yml`: one job `verify OS (${{ matrix.host }})` expanded over Linux, Windows and macOS. The same pattern is in `kaal-engineering.yml` (CHG22): `check code (${{ matrix.name }})`.
2. TC44 asserts that matrix name and the skipped test only; nothing asserts the positive-evidence rule of `verify hosts`.

## To

1. Every row that may be required has a fixed name written in the workflow: `kaal-hosts.yml` gets three jobs `verify OS (Linux)`, `verify OS (Windows)`, `verify OS (macOS)` (same steps, same digest check, same `needs`), and `kaal-engineering.yml` gets `check code (GitHub Actions)` and `check code (JS/TS)` the same way. No row that may be required takes its name from a matrix. The names do not change, so HOSTS' TC23 and the ruleset step of CHG22 are unaffected.
2. A matrix whose members are not known beforehand (the guides skill matrix of CHG23, the shares consumers of CHG24) keeps its dynamic names and is never required; the aggregator or identify row is what a ruleset may require. The DOs of CHG23 and CHG24 state it.
3. `verify hosts` is asserted to require positive and complete evidence: the TAP summary lines must be present, at least one test must have run, and every test must have passed, none failed, cancelled, skipped or TODO.
4. TC45 asserts items 1, 3, 5 and 6 and replaces TC44's single-job assertions and retires TC44 with CHG25's records, as CHG21's TC40 died with CHG21.
5. Every identify job (hosts, guides, shares, engineering) says what it decided, for a person and for an agent (Kai, 12-08). **For a person**, its job summary states in words whether the package changed and why, lists the matched files (or, when nothing matched, the paths it watches), and shows a table of every row with `runs` or `skipped` and the reason (for example `no HOSTS change`). **For an agent**, the same facts are a job output, `decision`, holding JSON of the form `{"changed": bool, "files": [..], "rows": [{"name", "runs", "reason"}]}`, with the row names exactly as the jobs are named. The summary and the output are written from the same data, so they cannot disagree. The wording is not specified; the facts are.
6. Every `prepare` and `verify` row does the same (Kai, 12-08: the same idea for the other rows), from one data source for both readers. **`prepare`** states what it packed: the package, its version, the tarball digest and its file list. **`verify`** states its outcome in words as PASS, FAIL, UNKNOWN or ERROR, with the Case counts, the Cases that did not pass and why, the operating system, and the digest of the artifact it ran against (for the source test, the head commit). The same facts are a job output `result` holding JSON, `{"row", "outcome", "counts", "failed": [..], "os", "artifact"}`. The outcome in the output and in the summary are one value. A row that cannot state its outcome fails. The wording is not specified; the facts are.
7. The DO of the engineering part waits until `kaal-engineering.yml` is on main (CHG22 promotion). Installing either file is a WIRE and needs the Owner's go on the exact pull request; the order is: this Change, then the WIRE, then any ruleset step that requires a row.

## Because

A required check must be reportable under its own name whether the row ran or not, and green must mean positive evidence, never the absence of a failure.

## Cases

[TC45](gaps/GAP1-required-rows-have-fixed-names-and-positive-evidence.case.test.ts) verifies [GAP1](gaps/GAP1-required-rows-have-fixed-names-and-positive-evidence.md). RED today.
