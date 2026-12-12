# RH2 run 261212-01: prepared, not run

This folder prepares the run and holds **no results**. Executing it is a separate Owner decision (evaluator selection included); nothing here starts it.

## What is prepared

- **The pinned artifact** is not kept here, because no binary goes in git. **The evaluator builds it itself**: PACKAGES Pick then Pack of `packages/kaal-guides` at the pinned source commit `b954d221809681ca0c671a8690521d7b3188a65c` (main with CHG19 and CHG22; re-pin #5009), then verifies **both** the tarball digest and the content digest against `kaal.digests` of `../../evals.json`. On any difference it stops and reports to GUIDES; it never re-pins. Building it twice here gave identical digests.
- `manifest.json`: the run id, the definition's digest (of `../../evals.json`, byte for byte), the pins, and the 36 cells: 4 arms (bare, agents, skill, script) × 3 tasks × 3 repeats, in that order. Each repeat is a fresh session.
- `prepare.ts`: `node prepare.ts --check` verifies the pins; `node prepare.ts <tarball> <new folder>` builds the isolated work folder of every cell (`<arm>/<task>/<k>/work`, plus `prompt.txt`) from the verified tarball and `../../files/<task>/`: bare gets the task's files, agents adds `AGENTS.md`, skill adds `skills/kaal-guides/` without `scripts/`, script adds an installation of the tarball made the way the Evaluator chapter says. It rehashes the tarball first and stops on any difference. It runs no agent and scores nothing.

## Checked before this was opened

- `prepare.ts --check` passes and `prepare.ts` builds all 36 cells.
- A reference solution placed on prepared cells scores every assertion under its own arm (bare, agents, skill and script, on tasks 1, 2 and 3), so the prepared environments and the scorer's arm baselines agree. For the script arm the scorer does not compare one thing only: the local path of the installed tarball, a `file:` specifier ending in `.tgz` (in a dependency and in the `resolved` of that entry). Every other value, a `resolved` that names a registry included, is compared; the pilot's negatives still fail (tampered installation 1 of 4; a rewritten `AGENTS.md`, an added or deleted supplied file, an extra installation file, a changed manifest, another version in the lock file and a registry `resolved` each 4 of 5).
- `kaal-guides verify eval RH2 --definition` is PASS; `verify eval RH2` is UNKNOWN with only `RUN_MISSING`.

## For the evaluator

The evaluator must be independent of GUIDES development, and **must not modify the definition, the scoring or the artifact.** It never re-pins: if the artifact it rebuilds or is given differs from the pin, it stops and reports to GUIDES. It follows the Evaluator chapter of `../../RH2.md`: scorer and a blind second grader per cell, the agents' work kept under `runs/261212-01/<arm>/<task>/<k>/work/`, model and runtime recorded as exposed or UNKNOWN, and results only in `runs/261212-01/` of its results commits.
