---
id: CHG50
guid: 1df77395-e095-4afb-a6f7-d22bc03cf19b
---

# PLAN - the Cases beside the workflow sources read the moved scripts where they are

## Why

CHG46 moved the six shared scripts to `engineering/13-source/github/scripts/` and said the Cases that move with their sources change only their path constants. One Case file was missed: `engineering/13-source/github/workflows/kaal-hosts.case.test.ts` still reads `planned-check.sh` beside itself (two places, lines 68 and 131). CHG46's before/after comparison covered the 40 Case files under `02-changes` and not the Cases beside the workflows. Before the promotion #4933 this file passed 5 of 5; on main it passes 4 of 5 (`GAP1: the planned rows report every Change and release...` fails with ENOENT). Main is red because of it.

## From

`kaal-hosts.case.test.ts` reads `new URL('planned-check.sh', dir)` with `dir` the workflows folder; the script is in `../scripts/`.

## To

The two reads name `../scripts/planned-check.sh`. Nothing else in the file changes: the same Cases pass or fail for the same reasons, and the assertions are not touched (the Case counts 5 of 5 as before the move).

## Because

A Case that moves with its sources must find what it reads; a path constant is not a weakening of the Case. The estate is assessed once more for the same defect: a Case file of that folder that reads a script by name from the folder it sits in must find the file.

## Test Cases

[TC641](gaps/GAP1-cases-beside-the-sources-find-their-scripts.case.test.ts) verifies [GAP1](gaps/GAP1-cases-beside-the-sources-find-their-scripts.md): every `new URL('<name>.sh', ...)` of a Case file in `engineering/13-source/github/workflows/` resolves to an existing file. RED today (two unresolvable reads in `kaal-hosts.case.test.ts`). The existing GAP1 Case of that file, now failing, turns GREEN with the DO.

## Amendment 1

The path of TC641 to the workflows folder was one level short, so its first RED was a read error (ENOENT on the folder), not the defect. Corrected to `../../../../13-source/github/workflows/`; the RED is now the real one (two unresolvable reads of `planned-check.sh` in `kaal-hosts.case.test.ts`). Nothing else changes.

## Order

The DO needs no SYNC: the collector is cut from main after CHG46 is on main. No WIRE, no ruleset, nothing under `.github` is touched.

## Out of scope

Any other Case, any change to a script or a workflow, the legacy files.
