# ACT - Engineering CHG66: the workflow judge runs in CI as a detective, non-blocking row

This retrospective covers [CHG66](../../../../../../../engineering/.kaal/02-changes/CHG66/plan.md): PLAN [#5176](https://github.com/Kai-Hacks-AI/KAAL/pull/5176), amendment 1 [#5178](https://github.com/Kai-Hacks-AI/KAAL/pull/5178), the SYNC [#5177](https://github.com/Kai-Hacks-AI/KAAL/pull/5177) that brought CHG65 onto the collector, and DO [#5180](https://github.com/Kai-Hacks-AI/KAAL/pull/5180), all merged on the collector `kaal/engineering/workflow-baseline`.

## Test results

- Reproduced on the collector tip after the DO merged: the CHG66 Change Cases (TC729-733, TC735) plus every Case of `engineering/13-source/github/workflows/`, which includes the standing TC734 (25 tests): 118 of 119 tests GREEN.
- TC725 (the judge on this repository requires PASS) is RED. It is declared debt from CHG65, unchanged: the baseline is FAIL with 38 findings. Nothing is tolerated or listed as accepted.
- Stale count in the PR description of #5180: it says TC734 20 of 20 and 113 of 114 overall. That was the count before the reporting-integrity correction. The final counts are TC734 25 of 25 and 118 of 119. The correction added five negative tests; three of them were RED against the previous row.
- The row was never run in CI: no WIRE, no required check, no ratchet, no enforcement.

## Liked

- The CPO's review before approval found a real gap (a judge printing only an outcome, or a failed write of the result, still gave a successful step). Each failure form became an isolated negative test in TC734.
- The judge and the standard both come from `main` while the delivery is only data, so a delivery cannot change its own verdict (TC735).

## Learned

- A reporting row has three failure sources besides the judge: a verdict of the wrong shape, a result that cannot be built, and an output or summary that cannot be written. Each needs its own negative test, and a valid PASS, FAIL or UNKNOWN must stay non-blocking.
- A Test Case may not compare values that differ between two separate fixtures (the judge commit hash): the PLAN was amended first (#5178) and TC735 compares only what the delivery can influence.
- A trigger needs its inventory case: a folder added or removed under `packages/` runs the judge, an ordinary package change does not.

## Lacked

- A real CI run: all verdicts are from isolated trees. The first baseline needs the WIREs.

## Longed For

Two WIREs, each needing the Owner's own go on its PR: first `.github/scripts/judge-workflows.sh` with `.github/.kaal/config/engineering.conf`, then `.github/workflows/kaal-engineering.yml`. After them the first real baseline, tied to a repository revision. Ratchet (step 3) stays a separate Owner decision.

## Closed

The Change is closed on its collector `kaal/engineering/workflow-baseline`. Nothing is claimed about `main` before the promotion.
