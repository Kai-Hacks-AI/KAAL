# release/C230: Release's two ratchets end at zero, and its parked Cases run or leave

## Reason
The Owner's design (30 Nov): every accepted red goes through one generic ratchet owned by Controls (`judgeRedRatchet`, controls/C239, in the collector `kaal/controls/ratchet-red`, not on main). Controls knows no kind and no reason. This is Release's adoption PLAN for the two ratchets it owns and for its 16 parked `.red.mjs` Cases (ratchet census, 30 Nov). PLAN only: no DO before C239 is on `main`, no WIRE, no promotion before 2 December.

## CTL20 verify Triggers (baseline 1): nothing to adopt, it ends
Its baseline is the single entry `.github/workflows/lineage-synchronization.yml`, the last workflow on `pull_request_target`. The check 2 retirement (release/C229, then its WIRE) removes that workflow and its entry. The baseline is then empty and CTL20's own `exit:` applies: the filter and the baseline file are removed and the control is a plain preventive control that fails on any use. A ratchet that ends at zero has nothing to list, so it does not move to the red-Case shape. This Change does that exit after the WIRE has landed: remove `baseline.json` and `history.jsonl` and the filter, and keep the control's Cases (T1129 and the others) green.

## CTL36 verify Workflow names (baseline 3): stays a findings ratchet, then ends
It already runs on Controls' generic ratchet over findings (`judge-run --mode ratchet`). Its three entries are `generic-name` findings of three workflows; the check 2 WIRE removes one (`lineage-synchronization.yml`), the two that remain are `branching-audit.yml` and `ci.yml`. A finding is not a Case, and making each a red Case would add a Case whose only job is to be red. So this PLAN decides: CTL36 does **not** move to the red-Case shape. It ends the same way as CTL20, when the two workflows get a specific display name; renaming an installed workflow is a WIRE and needs the Owner's own go, which this PLAN does not ask for. Until then the control is unchanged.

## The 16 parked `.red.mjs` Cases (never run, so never observed)
Run by hand against `main` on 30 Nov, each Case answers by itself; the decision follows the answer.
- **12 pass today.** They are delivered and only parked: release/T283 (C27), T81 and T84 (C5), T72 (I4), T73, T74, T75 (F7 to F9), T76, T77, T78, T79, T80 (the A24 tree). They are not red, so they need no ratchet and no kind. The DO renames them to `.test.mjs`, content unchanged, so a lane runs them; any that fails when run in the lanes is held back and named in a PLAN amendment, never edited.
- **T1123 (CTL19, release/I50: no workflow uses `pull_request_target`)** is red until the check 2 WIRE lands, then green. It stays parked until then and is renamed in the DO that follows the WIRE. It never needs a red entry.
- **T85, T86 (C5 gaps G25, G26) and T583 (C48 gap G71)** are red today and are not about the 2 December delivery:
  - T583 (a real merge-queue run recorded in `acceptance.md`): closed by recording the run, a record only. Release does it in the DO; a promotion has gone through the merge queue with the check.
  - T85 (the old workflow `dependency-review.yml` still present): a pending removal WIRE of that installed file, under its own go, after the check 2 and check 5 work. Until then it stays a parked, known, unlisted red; it becomes an observed red Case under the "known" control of its owner only when that control exists, and is renamed green by the removal WIRE's source Change.
  - T86 (a replay of `transition.md` is absent): the replay was meant as the equivalence evidence of the swap; the soak ledgers (`evidence/check-*.md`) now hold it from the run history. The Case is **dropped** with a line in this Change's retro naming where its claim is met. This is the one weakening this PLAN proposes; it is the Owner's to refuse.
Net after the DO: 12 Cases run green, T583 runs green, T1123 and T85 are the only parked ones, T86 is dropped.

## Cases (executable drafts, RED today)
- T1925: CTL20 is a plain control: no `baseline.json` or filter, its record has no `strategy: ratchet`. Red: it is a ratchet with one entry. Green only after the check 2 WIRE; the DO waits for it.
- T1926: CTL36's record states it stays a findings ratchet over `judge-run` and ends when the last workflow is renamed (no red-Case shape). Red: the record says nothing of the move.
- T1927: no `.red.mjs` Case remains in release-management except T85 and T1123 (named). Red: 16 parked.

## DO
After C239 is on `main` (for the record of the decision) and the check 2 WIRE has landed: the CTL20 exit; the 12 renames; the T583 record; the retro line for T86; the CTL36 record text. Run the Cases before and after.

## Not in this Change
No WIRE, no promotion, no rename of any workflow, no removal of `dependency-review.yml`, no flag, ruleset or variable. No change to Controls' ratchet or to any other owner's parked Cases (Engineering, Hosting, Testing own theirs).
