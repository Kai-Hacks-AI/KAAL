# Scorer correction for run 261212-01 (proposed, to be reviewed separately)

## The defect

The pilot's Task 3 reference earned 4 of 5 on Node v24.24.0: `pilot/score.ts` runs the agent's tests with `node --test` and counts them from the TAP line `# tests N`, but Node 24 prints the spec reporter's `ℹ tests N` by default, even when piped, so the count read 0 and the "tests pass" assertion failed for every Task 3 cell, whatever the agent wrote. It is a defect of the scorer, not of any agent's work. The evaluator's pilot check reported it (`prechecks.pilot_ok: false`) and, as the rules require, kept the scorer unchanged.

## The correction (one line, nothing else)

`pilot/score.ts` line 156: `node --test` becomes `node --test --test-reporter=tap`, so the reporter no longer depends on the Node version. No criterion, assertion, anchor, task, definition digest or pin changes (`evals.json` and `manifest.json` are untouched).

## Validated by the author, to be validated independently

The pilot passes (`ok: true`; references, poor solutions and negatives as before) on Node v24.24.0 (the evaluator's version, from the npm package `node@24.24.0`) and on v22.23.5; before the change it fails on v24.24.0 with Task 3's reference at 4 of 5. This is the author's replay only.

## What the evaluator is asked to do (nothing is rerun)

1. Replay the pilot independently with the corrected scorer on its own runtime and record the result in the round's `provenance.json` (see below), never in the original `run.json`.
2. If it passes, rescore **all 36 cells** from their retained `work/` with the corrected scorer, the same way for every arm (not Task 3 only), without running any agent again.
3. Keep every original file under `runs/261212-01/` byte for byte, `run.json` included.
4. Report both sets of scores. The run stays provisional until the CPO has reviewed them.

## Where the corrected grades are stored

Not under `runs/`. The run validator reads every `*.json` in a run folder outside `work/` and fails any that is not named `run.json`, `benchmark.json`, `grading.json`, `timing.json` or `evals.json` (`RUN_FILE_NAME`); I checked it on this branch: a `grading.rescored.json` inside a cell makes `verify eval RH2` FAIL `RUN_FILE_NAME`, while the same grading under a sibling folder keeps it PASS, as does `--definition`. A second `grading.json` per cell cannot sit beside the first, and a second run folder would be a run that did not happen.

So the corrected grades live beside the run, never in it:

```
20-learnings/rehearsals/RH2/rescoring/261212-01/
  r1/                      the first correction (Node 24 reporter)
    provenance.json
    <arm>/<task>/<k>/grading.json     one per cell, the same shape as the original
    summary.json                      the per-arm totals, original beside corrected
  r2/                      the second correction (by eye), made with the scorer of both corrections
```

`provenance.json` records, for the round: the corrected scorer's commit (the PR head), the runtime and versions, the date, the reason, the reference to `scorer-correction.md` or `scorer-correction-2.md`, the digests it ran under (unchanged), and that the original grades under `runs/261212-01/` were preserved byte for byte. The originals, `run.json` and `benchmark.json` are never edited, so their `prechecks.pilot_ok: false` stands as recorded; the provenance explains it. `rescoring/` is outside `runs/`, so `verify eval RH2` and `--definition` read it as nothing.
