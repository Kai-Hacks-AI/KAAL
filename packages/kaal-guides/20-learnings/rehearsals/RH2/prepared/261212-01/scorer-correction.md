# Scorer correction for run 261212-01 (proposed, to be reviewed separately)

## The defect

The pilot's Task 3 reference earned 4 of 5 on Node v24.24.0: `pilot/score.ts` runs the agent's tests with `node --test` and counts them from the TAP line `# tests N`, but Node 24 prints the spec reporter's `ℹ tests N` by default, even when piped, so the count read 0 and the "tests pass" assertion failed for every Task 3 cell, whatever the agent wrote. It is a defect of the scorer, not of any agent's work. The evaluator's pilot check reported it (`prechecks.pilot_ok: false`) and, as the rules require, kept the scorer unchanged.

## The correction (one line, nothing else)

`pilot/score.ts` line 156: `node --test` becomes `node --test --test-reporter=tap`, so the reporter no longer depends on the Node version. No criterion, assertion, anchor, task, definition digest or pin changes (`evals.json` and `manifest.json` are untouched).

## Validated by the author, to be validated independently

The pilot passes (`ok: true`; references, poor solutions and negatives as before) on Node v24.24.0 (the evaluator's version, from the npm package `node@24.24.0`) and on v22.23.5; before the change it fails on v24.24.0 with Task 3's reference at 4 of 5. This is the author's replay only.

## What the evaluator is asked to do (nothing is rerun)

1. Replay the pilot independently with the corrected scorer on its own runtime and record the result in `run.json` `prechecks`.
2. If it passes, rescore **all 36 cells** from their retained `work/` with the corrected scorer, the same way for every arm (not Task 3 only), without running any agent again.
3. Keep every original `grading.json` byte for byte. Write the rescored results beside them (for example `grading.rescored.json`) and record the provenance in `run.json`: the corrected scorer's commit, the runtime, the date, the reason, and that the original grades were preserved.
4. Report both sets of scores. The run stays provisional until the CPO has reviewed them.
