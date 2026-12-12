# RH2 run 261212-01: prepared, not run

This folder prepares the run and holds **no results**. Executing it is a separate Owner decision (evaluator selection included); nothing here starts it.

## What is prepared

- **The pinned artifact** is not kept here, because no binary goes in git (the definition gate would FAIL `BINARY_IN_DEFINITION`). It is `@kaihacksai/kaal-guides@0.0.1-rc.0`, packed by PACKAGES (Pick then Pack of `packages/kaal-guides`) from main `b954d221` with CHG19 and CHG22; its tarball integrity is `kaal.digests.tarball` and the pack's content integrity is `kaal.digests.content` of `../../evals.json` (re-pin #5009). Rebuilding it twice gave identical digests. The evaluator rebuilds it or is handed it, and `prepare.ts` rehashes it against the pin first.
- `manifest.json`: the run id, the definition's digest (of `../../evals.json`, byte for byte), the pins, and the 36 cells: 4 arms (bare, agents, skill, script) × 3 tasks × 3 repeats, in that order. Each repeat is a fresh session.
- `prepare.ts`: `node prepare.ts --check` verifies the pins; `node prepare.ts <tarball> <new folder>` builds the isolated work folder of every cell (`<arm>/<task>/<k>/work`, plus `prompt.txt`) from the rehashed tarball and `../../files/<task>/`: bare gets the task's files, agents adds `AGENTS.md`, skill adds `skills/kaal-guides/` without `scripts/`, script adds an installation of the tarball made the way the Evaluator chapter says. It rehashes the tarball first and stops on any difference. It runs no agent and scores nothing.

## Checked before this was opened

- `prepare.ts --check` passes and `prepare.ts` builds all 36 cells.
- A reference solution placed on a prepared cell scores every assertion under its own arm (bare, agents, skill and script, checked on tasks 1, 2 and 3), so the prepared environments and the scorer's arm baselines agree. To make that hold for the script arm the scorer now ignores the one thing that cannot agree between two folders, the `file:` path that names where the tarball lay (in `package.json` and the lock file); the assertions, the criteria and `evals.json` are unchanged, and the pilot's negatives still fail (tampered installation 1 of 4; a rewritten `AGENTS.md`, an added or deleted supplied file, an extra installation file and a changed manifest each 4 of 5).
- `kaal-guides verify eval RH2 --definition` is PASS; `verify eval RH2` is UNKNOWN with only `RUN_MISSING`.

## For the evaluator

The evaluator must be independent of GUIDES development, and **must not modify the definition, the scoring or the artifact.** It never re-pins: if the artifact it rebuilds or is given differs from the pin, it stops and reports to GUIDES. It follows the Evaluator chapter of `../../RH2.md`: scorer and a blind second grader per cell, the agents' work kept under `runs/261212-01/<arm>/<task>/<k>/work/`, model and runtime recorded as exposed or UNKNOWN, and results only in `runs/261212-01/` of its results commits.
