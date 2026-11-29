# release/C205: the legacy pull_request_target admission of check 3 is retired

## Reason
Check 3 (`Change Isolation (review)`, admission to the merge queue) was swapped by the WIRE #3115: the plain `pull_request` job `change-isolation-admission-plain.yml` carries the required name, and the old job of `merge-group-admission.yml` carries `(legacy pull_request_target)` and is unrequired. The soak of 5 is met (22 runs on distinct revisions, all success, counted from run 482). The Owner gave the go to retire the legacy job. This is that retirement, as its own Change, so the WIRE that follows carries nothing but the removal.

## The contract
- **The source goes.** `05-src/wiring/workflows/merge-group-admission.yml` is removed. After it, the only workflow that reports `Change Isolation (review)` on a pull request is the plain `pull_request` job, and on a merge group `merge-group-review.yml`, which is untouched.
- **The carried Cases lose their subject, nothing else.** release/T1641, T1642 and T1644 (release/C168) name `merge-group-admission.yml` in a list of files. The DO deletes that one element from each list and changes no other line, because a file that no longer exists cannot be asserted about. Their expectations for the other files are unchanged. This is named here so the change is reviewed, not found in the DO.
- **The ledger gets T4.** The trusted-execution proof of check 3 (`evidence/check-3-trusted-execution.md`) holds T4 as "partly produced: before the swap only". The swap is done, so the DO records it as produced: `merge-group-review.yml` is unchanged by the swap (diff of #3115), and its merge-group runs after the swap carry the same verdict as before (runs 46172507246 and 46173942921, both success). The soak counts go into `check-3.md`. This is evidence only; it authorizes nothing.
- **Order.** After this Change is on main, and after release/C204 (the install judge accepts a removal) is on main, a WIRE removes `.github/workflows/merge-group-admission.yml` alone, on the Owner's go that is already given for the retirement. The WIRE touches `.github` only.
- **The ratchet baseline: what is true, what that forces, and the sequencing proposed.** See the next section. This Change does not touch the baseline; it states the treatment and the order, and the DO of this Change stays clear of it.

## The ratchet baseline (CTL20) and the sequencing
`CTL20` ratchets the installed workflows that use `pull_request_target`. Its baseline (`04-controls/CTL20-gate-verify-triggers/baseline.json`) lists five: `change-isolation.yml`, `lineage-synchronization.yml`, `merge-group-admission.yml`, `promotion-source.yml`, `sync-review.yml`. The check `verify Triggers` is required on **every** pull request into the default branch (the `promoting` ruleset, whose branch is the default branch, so a `wire/` pull request included) and on the merge group. I ran the real judge (`verify-triggers.mjs`, `judge({ base, head })`) on main (6d456877 and later) against three heads:

| Head | Verdict |
| --- | --- |
| the installed file removed, baseline unchanged | FAIL: "`merge-group-admission.yml` is in the baseline and no longer uses `pull_request_target`: take it out of the baseline in the same change" |
| the baseline entry removed, the file still installed | FAIL: "`merge-group-admission.yml` uses `pull_request_target` and did not on the base" |
| the file removed and the baseline entry removed, together | PASS (5 to 4) |

So the file and its baseline entry can only leave **together, in one change**. That is deliberate (a stale entry would let the same name be added back unnoticed) and this Change keeps it. But the install judge (release/C204) lets a WIRE touch only declared targets under a wirable delivery location, and `baseline.json` is not one; and Change Isolation (release/CTL23) refuses a change that mixes delivery paths with solution paths. So, as the rules stand, a WIRE that removes the file fails `verify Triggers` and cannot be enqueued, and a change that carries both is refused by the isolation check. I did not find a way around it that weakens nothing, and I will not use an override.

**Proposed sequencing, to be decided in review (no step is started):**
1. **C205 (this Change)**: the source, the carried Cases, T4. No baseline change. The baseline keeps listing the installed file, which is the accurate state while it is installed.
2. **A new small Change, release/C206 (PLAN first): a retirement WIRE may carry the shrink of its own baseline entry.** The install judge accepts, beside a `remove` pair, exactly one companion: the CTL20 baseline file with that one target path taken out and nothing else changed (the judge compares it with the base text), and Change Isolation treats that pair as one delivery. Nothing else of a WIRE widens. It serves this retirement and the four that follow (the other legacy `pull_request_target` workflows), each its own WIRE and its own go.
3. **The WIRE** then removes `.github/workflows/merge-group-admission.yml` and the one baseline entry in one pull request: `verify Triggers` passes (5 to 4), and the baseline names the installed workflows accurately at every moment: five before the WIRE, four after, never a stale or a missing entry. Control coverage never drops: the ratchet still judges the other four, and the count only falls. A history line for 5 to 4 is appended with the baseline.

**Alternative, if the CPO prefers not to widen the WIRE:** Controls changes the ratchet judge so a baseline entry whose file is **absent** from the head is accepted as resolved. That removes the "same change" rule for deleted files and so the protection against the name coming back unnoticed; I do not recommend it.

Until the CPO decides, the DO of this Change stops short of the baseline, and no WIRE is raised.

## Cases (executable drafts, RED today)
`T1807.red.mjs` and `T1808.red.mjs` in this folder; the DO renames them to `.test.mjs` unchanged.
- T1807: the source `merge-group-admission.yml` is absent from the wiring sources, and no workflow source triggers on `pull_request_target` and carries a job named `Change Isolation (review)`. Red: the source is present.
- T1808: the T4 row of the trusted-execution proof reads `produced` (not `partly`) and names at least one merge-group run after the swap by its run id. Red: it reads `partly produced`.

## DO
Remove the one source, delete the one list element in each of T1641, T1642, T1644, record T4 and the soak counts, rename the two Cases. Nothing else.

## Not in this Change
No WIRE and no removal of the installed file. No baseline change. No ruleset, flag or credential change. Retirement of any other legacy job. The widening of the WIRE (C206) is its own Change.

## Design: split and overlap
Split from release/C204 (the judge) on purpose. Overlaps release/C168 only in the three carried Cases named above.
