---
id: CHG48
guid: f283859e-23a8-476c-aca7-1685c8750fdd
---

# PLAN - the packages tool script prints Pick and Pack in one shape, whichever shape PACKAGES emits

## Why

PACKAGES CHG26 (DO #4904) moves the output of Pick and Pack into the common result: the bare report becomes `.detail.report` of a `kaal-shares/result@1` result. Every KAAL workflow reaches PACKAGES through one script, `packages-tool.sh` (CHG29), and reads `.handoff` (and the tool tarball step reads `.dist`) from what it prints. Without a change here, the four installed workflows (`kaal-hosts`, `kaal-releases`, `kaal-guides`, `kaal-publishing`) break the moment PACKAGES CHG25/CHG26 reach main. The script is under `engineering/` and travels by DO, ACT and promotion: this Change needs no WIRE.

## From

`packages-tool.sh pick|pack` passes PACKAGES' stdout through unchanged, and its `tool-tarball` step reads `.dist` from the Pick output of the PACKAGES tool itself. Both assume the bare report.

## To

1. `packages-tool.sh pick` and `pack` print the bare report whichever shape PACKAGES emits: a conforming result (`schema` `kaal-shares/result@1`) with an object at `detail.report` prints that object; anything else (the bare report of today, or text that is not JSON) is printed byte for byte as before. The exit status is always PACKAGES' own, so a FAIL stays a FAIL and a missing report is never turned into a pass.
2. The `tool-tarball` step reads the Pick output through the same unwrapping, so it finds `.dist` in either shape.
3. The workflows, `pick-line.sh` and every reader of `.handoff` are not touched. It works before and after PACKAGES CHG26 reaches main: no flag day.

## Because

One place reaches PACKAGES (CHG29); that place absorbs the change of the supplier's output, so four installed workflows need no WIRE. PACKAGES' result shape is its contract; this script does not judge it, it only unwraps what is conforming.

## Test Cases

[TC637](gaps/GAP1-pick-and-pack-print-one-shape.case.test.ts) verifies [GAP1](gaps/GAP1-pick-and-pack-print-one-shape.md). RED today for the new shape. A stub PACKAGES tool in a temporary checkout emits the old or the new shape (the new shape is the one of PACKAGES CHG26's DO, branch `claude/packages-chg26-do`, where PASS and FAIL both carry `detail.report`), and the Case runs the real script.

## Out of scope

Any WIRE; PACKAGES' own change; `ship` and `confirm` (PACKAGES reads a Pack result as printed there); retiring the unwrapping later; the move to `engineering/13-source/github/scripts/` (CHG46 carries this file and the Case's path there).
