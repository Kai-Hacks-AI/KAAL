# Backlog

Held items. None is a Change until the Owner says so.

## rc.1 scope (Owner, 8 Dec)

- **F1 of the RH3 evaluation (run 261208-01, non-blocking):** the shipped `skills/kaal-shares/references/external-eval.json` (line 38) still says a command's result "passes `kaal-shares check`", the verb CHG4 retired for `verify result`. rc.0 ships as evaluated, with this wording. Fixing it changes the shipped Skill, so it needs a new artifact, a new pin, a re-recorded RH1 (TC310 binds to the Skill digest) and a new evaluation. The Owner added it to the rc.1 scope on 8 Dec; it does not change the rc.0 evidence.
- **A Case that no shipped file names a retired verb.** TC315 scans only `libs/` and `scripts/`, which is why the line above was not found. The Case reads the whole shipped Skill (`SKILL.md`, `references/`, `evals/`) and fails on any retired verb (`check`), so the next verb change is found by a Case and not by an evaluator. To be planned as a Change with its own PLAN first.

## Informational findings of the RH3 run (no action decided)

- F2: arm A found the Skill in `node_modules` at N=1, with no A/B score difference.
- F3: ten targets have no agent task and read UNKNOWN for arms A and B (only arm P observes them).
- F4: environment notes (Node 24 needed for Pick, arm P `dist/` resolution).

- CHG8 PLAN (12-10): target-agnostic standard test of the command contract (REQ20, `judgeCommand`, `verify command`). Ships in a later release, after the Owner's go; not part of rc.0.
- CHG9 PLAN (12-10): no retired verb in a shipped file (F1 and the Case, REQ21). Content of rc.1; the rc.1 release PLAN is separate.
