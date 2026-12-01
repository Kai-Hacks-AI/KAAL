# release/C267: CTL20 ends at zero and becomes a plain preventive control, history kept

## Reason
The check 2 WIRE (#3530) has merged: `lineage-synchronization.yml`, the last workflow on `pull_request_target`, is gone and the CTL20 baseline is `[]`, spent (release/C229, release/C259). Owner direction (30 Nov): a ratchet at zero is the cue to turn it into a pure preventive control. CPO review of #3530: "CTL20 retirement follows separately, preserving history." Controls' library already judges this step: `judgeRetirement` accepts a retirement when the baseline file is gone, the history is kept, sound and ends at 0 (it fails with `retired-early`, `history-removed`, `history-incomplete`, `history-invalid`).

This PLAN is narrowed to CTL20 alone. The earlier draft of this Change (never raised, first numbered C230, which is Guard's) also carried CTL36, twelve parked Cases, T583, T85 and T86. Those are not part of this Change: each becomes its own small Change later (CTL36 needs a workflow rename, which is a WIRE and needs the Owner's own go).

## The contract
- `04-controls/CTL20-gate-verify-triggers/baseline.json` is removed. `history.jsonl` stays as the record and is not edited: it ends with the C229 line `from 1 to 0`.
- The CTL20 record (`CTL20.md`) drops `strategy: ratchet`, `baseline-source` and `exit:`, and says it is a preventive control that fails on any use of `pull_request_target`.
- `05-src/triggers/verify-triggers.mjs` (release/CTL19's report) learns the plain mode, and it **does not read the ratchet history and does not depend on it**. The mode follows the baseline file of the base alone: a baseline file on the base is judged by the ratchet as today (a collector not yet synced still has one); **no baseline file on the base** means any workflow using `pull_request_target` on the head FAILs, with no allowance, and a head that adds none PASSes. A baseline file that is present but unreadable stays UNKNOWN, and so does a base that cannot be read: UNKNOWN never passes, and an absent file is told from an unreadable one (absent is a successful read of the tree that has no such path, not a failed read). Ordinary preventive operation reads no history and holds no `history.jsonl` fixture.
- The retirement itself is judged by `judgeRetirement` of kaal-controls, never by new code here and never at ordinary run time. It is checked once, by a Case (T1925), against the stated acceptance criterion of that judge.
- `T1522` and `T1523` (C134) stop looping over CTL20 and keep judging CTL36; a short comment names this Change. CTL20's history is judged by the retirement judge.

## Equivalent protection
Nothing is weakened. Today a new use is held by the ratchet (growth fails); after this Change any use fails, which is stricter. History is kept, so the record of every shrink survives. The report of CTL19 and the `promoting` ruleset requirement of CTL20 are unchanged.

## Cases
- release/T1925: the retirement meets `judgeRetirement`'s acceptance criterion, shown with the library itself. The Case reads `kaal-controls` `judgeRetirement({ base: { baseline: [], history }, head: { history } })` and requires PASS for the real `history.jsonl` against the frozen history as it stood at the C229 line (six lines, the last `{"change":"release/C229","from":1,"to":0}`), so the history is kept byte for byte; it then shows that the judge refuses what it must: `retired-early` for a non-empty baseline, `history-removed` for a head history missing or shortened, `history-incomplete` for a history not ending at 0, `history-invalid` for a broken chain. It also requires that `baseline.json` is gone and that the CTL20 record no longer declares `strategy: ratchet`. Red today: the baseline file is still there.
- release/T1926: `verify Triggers` with **no baseline file on the base** FAILs a head that adds a `pull_request_target` workflow and PASSes one that adds none; a present baseline is judged as today; a present but unreadable baseline is UNKNOWN. The fixtures hold no history file at all, which shows ordinary operation does not read it. Red today: with no baseline on the base it answers UNKNOWN.

## Carried Cases
release/T1129, T1132, T1133, T1134 (CTL20), T1126 (CTL19), T1522 and T1523 (C134, the loop narrows to CTL36), and the C206 and C215 retirement Cases (fixtures with their own baselines, unchanged). All Cases of release-management, change-isolation and github run before and after; all must pass.

## Order
PLAN, DO and ACT into the collector `kaal/release/ctl20-ends-at-zero`, then SYNC and promotion at the CPO's timing. No WIRE, no workflow change, no ruleset change.

## Not in this Change
No other ratchet, no parked Case, no CTL36 change, no rename of any workflow, no ruleset, flag or permission.
