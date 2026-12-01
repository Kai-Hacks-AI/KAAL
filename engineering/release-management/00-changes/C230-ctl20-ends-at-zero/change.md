# release/C230: CTL20 ends at zero and becomes a plain preventive control, history kept

## Reason
The check 2 WIRE (#3530) has merged: `lineage-synchronization.yml`, the last workflow on `pull_request_target`, is gone and the CTL20 baseline is `[]`, spent (release/C229, release/C259). Owner direction (30 Nov): a ratchet at zero is the cue to turn it into a pure preventive control. CPO review of #3530: "CTL20 retirement follows separately, preserving history." Controls' library already judges this step: `judgeRetirement` accepts a retirement when the baseline file is gone, the history is kept, sound and ends at 0 (it fails with `retired-early`, `history-removed`, `history-incomplete`, `history-invalid`).

This PLAN is narrowed to CTL20 alone. The earlier draft of C230 (never raised) also carried CTL36, twelve parked Cases, T583, T85 and T86. Those are not part of this Change: each becomes its own small Change later (CTL36 needs a workflow rename, which is a WIRE and needs the Owner's own go).

## The contract
- `04-controls/CTL20-gate-verify-triggers/baseline.json` is removed. `history.jsonl` stays as the record and is not edited: it ends with the C229 line `from 1 to 0`.
- The CTL20 record (`CTL20.md`) drops `strategy: ratchet`, `baseline-source` and `exit:`, and says it is a preventive control that fails on any use of `pull_request_target`.
- `05-src/triggers/verify-triggers.mjs` (release/CTL19's report) learns the plain mode: when the base holds no baseline file and its CTL20 history is sound and ends at 0, any workflow using `pull_request_target` on the head FAILs, with no allowance. A baseline file that is present is judged as today. An unreadable history, or a base with neither a baseline nor a history ending at 0, stays UNKNOWN, never PASS and never zero.
- The retirement itself is judged by `judgeRetirement` from kaal-controls, not by new code here.
- `T1522` and `T1523` (C134) stop looping over CTL20 and keep judging CTL36; a short comment names this Change. CTL20's history is judged by the retirement judge.

## Equivalent protection
Nothing is weakened. Today a new use is held by the ratchet (growth fails); after this Change any use fails, which is stricter. History is kept, so the record of every shrink survives. The report of CTL19 and the `promoting` ruleset requirement of CTL20 are unchanged.

## Cases
- release/T1925: CTL20 is a plain control: no `baseline.json`, no `strategy: ratchet` in its record, `history.jsonl` present and judged a sound retirement by `judgeRetirement`. Red today: it is a ratchet with an empty baseline.
- release/T1926: `verify Triggers` with no baseline on the base and a history ending at 0 FAILs on a head that adds a `pull_request_target` workflow, PASSes on one that adds none, and answers UNKNOWN when the history cannot be read; with a baseline present it behaves as today. Red today: it answers UNKNOWN for a base without a baseline.

## Carried Cases
release/T1129, T1132, T1133, T1134 (CTL20), T1126 (CTL19), T1522 and T1523 (C134, the loop narrows to CTL36), and the C206 and C215 retirement Cases (fixtures with their own baselines, unchanged). All Cases of release-management, change-isolation and github run before and after; all must pass.

## Order
PLAN, DO and ACT into the collector `kaal/release/ctl20-ends-at-zero`, then SYNC and promotion at the CPO's timing. No WIRE, no workflow change, no ruleset change.

## Not in this Change
No other ratchet, no parked Case, no CTL36 change, no rename of any workflow, no ruleset, flag or permission.
