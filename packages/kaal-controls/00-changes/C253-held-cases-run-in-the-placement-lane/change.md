# C253 change

## Reason

`test/cases.test.mjs` skips a Case that a Change lists in its `planned-red.json`, "because the placement lane runs it". The placement lane runs this same file, so it sees only the skip, and the runner of Testing reads a skip as UNKNOWN: the lane fails with `error:<Case>`. Engineering reproduced it on #3497 and sets the marker `KAAL_PLACEMENT_LANE=1` for the lane (engineering C57). This Change makes the file honour the marker. It is the Controls side of that agreement and nothing more.

## PLAN

1. Record the intent I65, the Requirement F261 and the Case T2004 (plain `.test.mjs`), enduring and RED now.
   - T2004 builds a fixture package in a temporary directory (a copy of `test/cases.test.mjs`, one Case that throws and that a `planned-red.json` lists, one Case that passes and that none lists) and runs it with `node --test`. With `KAAL_PLACEMENT_LANE=1` the run fails, the held Case is reported `not ok`, no Case is skipped and the free Case passes. With the variable unset, empty, `0`, `true` or `yes` the run passes and the held Case is skipped.
   - It runs GREEN against a scratch copy that holds the DO text, and each of four mutations is caught: the marker ignored, any value counted, the skip removed, and the test inverted.
2. `00-changes/C253-.../planned-red.json` (schema `kaal-change/planned-red@1`, `{ id, reference }`, `reference: controls/C253`) lists T2004. `main` holds no `test/plan-register.json` mirror, so there is none to update. No script, workflow, flag or ruleset change in the PLAN.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/held-cases-lane`, one test file: in `test/cases.test.mjs` the skip applies only when `process.env.KAAL_PLACEMENT_LANE !== '1'`, and the header comment says so. The entry of T2004 leaves `planned-red.json`. Evidence in `change.md`: the package test passes and the diff touches `test/cases.test.mjs` and the Change files only.

## Not here

- The lane that sets the marker and judges the observed RED (Engineering C57), and how it reads the lists.
- A change to F248 or T1890: no amendment is needed, because the new Case is separate.
- Any WIRE, flag, ruleset, promotion or publish.
