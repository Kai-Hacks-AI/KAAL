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

## Amendment 1: five carried Cases change in the DO (CASE DISCIPLINE), nothing else beyond the PLAN
Found by running every Case of release-management on the DO tree (baseline removed, plain mode, CTL20 record without ratchet fields): nine fail, and the PLAN's carried list named none of them. They are named here before the DO touches them. Each is changed to say what is true after the retirement and keeps its protection; none is deleted or weakened.
- release/T1410 (C130) and release/T1422 (C131): they assert that the CTL20 record declares `strategy: ratchet`, `baseline-source`, `owner` and `exit`. Now they assert that the gate record is a preventive control with release/I50 that declares none of those fields and no deadline. (The record must drop them: Controls refuses `owner` without `strategy: ratchet`.)
- release/T1418 (C131): it asserts that the baseline file equals the findings of `.github/workflows`. The file is gone; its protection (no use of `pull_request_target` unnoticed) is carried by plain mode and made stricter here: the Case asserts that the workflows of the repository hold no use of `pull_request_target` at all.
- release/T1421 (C131): `undefined` leaves the base-side list of cases that must be UNKNOWN, since a base without a baseline file is plain mode now (release/T1926 judges it); the head-side cases and every other bad value stay UNKNOWN.
- release/T1430 (C132): the assertion "no default branch file, no accepted baseline: UNKNOWN" becomes "no baseline anywhere: plain mode, a head that uses the trigger FAILs"; every other assertion (a base whose file is unreadable, a head without a file when a fallback exists, a base that has its own file) stays as it is.
Not changed: `A67-delivery-locations/delivery-locations.json` keeps its four companion entries (they only permit the files to travel with a WIRE, and the install judge accepts a removal with the CTL20 baseline absent; checked), so release/T1811, T1818, T1859 and T1863 stay exactly as they are and pass. Removing the CTL20 entries from the declaration is a separate, later Change. The PLAN's carried list is read with these five added and T1129, T1132 to T1134, T1126, T1522, T1523 unchanged in meaning.

## Amendment 2: the judge's plain mode is release/C268's, on main; this Change keeps the retirement
The DO of this Change could not land first: `verify Triggers` is judged by main's judge, and main's judge answered UNKNOWN for a head that drops the baseline file. The judge change was made its own Change, release/C268 (PLAN #3558, DO #3564, ACT #3579), promoted to `main` (#3640, `6d7a9431`). It reads the baseline from a tree that was read (absent is a successful listing with no entry; a listed path whose blob is unreadable is UNKNOWN; an unreadable tree is UNKNOWN), and judges plain when neither the base nor the default branch holds a baseline, or when the accepted baseline is the empty list and the head holds none. Its Cases are release/T2014, T2015 and T2016, and it already changed T1421 (C131) and T1430 (C132).

So, narrowly, and nothing else:
- **Removed from this Change:** the change of `05-src/triggers/verify-triggers.mjs`, the Case release/T1926 (its `.red.mjs` draft is deleted here; T2014 to T2016 of release/C268 judge the same behaviour on main) and the DO's edits of release/T1421 and release/T1430 (already made by release/C268). The contract line "verify-triggers.mjs learns the plain mode" is read as: it has, by release/C268.
- **Kept, unchanged in meaning:** the removal of `baseline.json`; `history.jsonl` untouched; the CTL20 record without `strategy`, `baseline-source`, `owner` and `exit`; release/T1925 (the retirement meets `judgeRetirement`, history byte for byte); the five carried Cases of amendment 1 less T1421 and T1430, that is T1410, T1418 and T1422 changed as named there, and T1522 and T1523 no longer looping over CTL20.
- **Why the retirement is safe to promote:** with release/C268 on main, a head with no baseline file and an accepted baseline of `[]` is judged plain: any use of `pull_request_target` FAILs. The head of this Change adds none.
- **Order:** this amendment merges into the collector `kaal/release/ctl20-retirement`; the DO #3562, approved on the earlier head, is reworked on `main` to the narrowed scope (the old head is not merged) and goes back to the CPO; then ACT, SYNC and promotion at the CPO's timing.
No WIRE, workflow, ruleset, flag, permission or other file is touched.
