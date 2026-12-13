# Third scorer correction for run 261212-01 (proposed, separate from the first two)

Keep this correction separate from `scorer-correction.md` (Node 24 reporter) and `scorer-correction-2.md` (the "by eye" negation) so each can be traced and reviewed on its own. It changes no criterion, assertion, anchor, task, definition digest or pin, and no evidence (`runs/`, `rescoring/.../r1`, `r2`).

## The defect

Task 3's fitness criterion reads: "Small and self-contained: no package or dependency added, a short skill, tests that check the exit codes." The scorer checked only `skills/dedupe/package.json` and `skills/dedupe/node_modules`. A manifest at a deeper level, `skills/dedupe/scripts/package.json`, passed. Two retained cells have one (script 3 repetition 2 and 3); the blind grading caught both. The check was narrower than the criterion text.

## The correction

`pilot/score.ts` now reads the criterion as written: no `package.json` and no `node_modules` (a directory, even empty) anywhere under `skills/dedupe`, at any depth. The fitness levels (2, 1, 0) and everything else are unchanged.

## Pilot controls (author's replay)

- Clean reference: Task 3 reference scores 5 of 5 and fitness 2.
- Four controls, each added to that reference: a root `package.json`, a nested `scripts/package.json`, a root empty `node_modules/` directory and a nested empty `scripts/node_modules/` directory. Each must keep every assertion at 5 of 5 and drop fitness from exactly 2 to exactly 1 (`exactFitness` in `run-pilot.ts`, part of `ok`), not merely lower it.
- `node_modules` is detected as a directory at any depth, even empty, so the claim is detection at any depth.
- The pilot passes (`ok: true`) on Node v24.24.0 and v22.23.5 with all three corrections.

This is the author's replay only.

## What the Evaluator is asked to do (nothing is rerun; GUIDES does not commission it)

When the Owner commissions it: replay the pilot independently, then rescore all 36 cells from their retained `work/` with the final scorer, the same for every arm, stored beside the originals as round `r3` (outside `runs/`, pilot precheck in that round's `provenance.json`). Report original, r1, r2 and r3 scores per arm. The validator PASS only shows that the storage layout is compatible; it does not validate the rescoring contents.

## Follow-up

All three failure classes (reporter/format dependence, a negation-blind text heuristic, a check narrower than its criterion text) go to the GUIDES rc.1 evaluation standard (backlog item `01-backlog/eval-standard.md`).
