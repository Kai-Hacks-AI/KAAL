# C253 change

## Reason

`test/cases.test.mjs` skips a Case that a Change lists in its `planned-red.json`, "because the placement lane runs it". The placement lane runs this same file, so it sees only the skip, and the runner of Testing reads a skip as UNKNOWN: the lane fails with `error:<Case>`. Engineering reproduced it on #3497 and sets the marker `KAAL_PLACEMENT_LANE=1` for the lane (engineering C57). This Change makes the file honour the marker. It is the Controls side of that agreement and nothing more.

## PLAN

1. Record the intent I65 and the Requirement F261. There is no Case in this package: the red-first proof is Engineering's `engineering/T1999` (#3501, collector `kaal/engineering/placement-lane-real`). It builds a controls package with the real `test/cases.test.mjs` and one Case that a `planned-red.json` registers, and shows both sides: with `KAAL_PLACEMENT_LANE=1` the lane runs the Case, observes it RED, names it with its Change and passes; the suite alone, without the marker, still skips it and passes. T1999 is RED on main today and goes GREEN once Engineering's lane DO (which sets the marker) and this DO are both on main. The Owner chose this route (30 Nov) in place of a held Case in this package, because a held Case here cannot pass the Engineering lane until this very line exists.
2. `00-changes/C253-.../planned-red.json` lists nothing. No script, workflow, flag or ruleset change in the PLAN.

## DO

Authorized by this PLAN once approved, in the collector `kaal/controls/held-cases-lane`, one test file: in `test/cases.test.mjs` the skip applies only when `process.env.KAAL_PLACEMENT_LANE !== '1'`, and the header comment says so. Evidence in `change.md`: the package test passes, `engineering/T1999` is GREEN once Engineering's lane DO is also on main, and the diff touches `test/cases.test.mjs` and the Change files only.

## Not here

- The lane that sets the marker and judges the observed RED (Engineering C57), and how it reads the lists.
- A Case in this package, and a change to F248 or T1890.
- Any WIRE, flag, ruleset, promotion or publish.

## DO evidence

The DO changes `test/cases.test.mjs` only: a Case that a register lists is skipped unless `KAAL_PLACEMENT_LANE` is exactly `1`, and the header comment says so. The package test passes with and without the marker. The red-first proof is `engineering/T1999` (Engineering, #3501), which is GREEN only once Engineering's lane DO, which sets the marker, is also on main. The diff touches `test/cases.test.mjs` and this file only.
