# release/C205: the legacy pull_request_target admission of check 3 is retired

## Reason
Check 3 (`Change Isolation (review)`, admission to the merge queue) was swapped by the WIRE #3115: the plain `pull_request` job `change-isolation-admission-plain.yml` carries the required name, and the old job of `merge-group-admission.yml` carries `(legacy pull_request_target)` and is unrequired. The soak of 5 is met (22 runs on distinct revisions, all success, counted from run 482). The Owner gave the go to retire the legacy job. This is that retirement, as its own Change, so the WIRE that follows carries nothing but the removal.

## The contract
- **The source goes.** `05-src/wiring/workflows/merge-group-admission.yml` is removed. After it, the only workflow that reports `Change Isolation (review)` on a pull request is the plain `pull_request` job, and on a merge group `merge-group-review.yml`, which is untouched.
- **The carried Cases lose their subject, nothing else.** release/T1641, T1642 and T1644 (release/C168) name `merge-group-admission.yml` in a list of files. The DO deletes that one element from each list and changes no other line, because a file that no longer exists cannot be asserted about. Their expectations for the other files are unchanged. This is named here so the change is reviewed, not found in the DO.
- **The ledger gets T4.** The trusted-execution proof of check 3 (`evidence/check-3-trusted-execution.md`) holds T4 as "partly produced: before the swap only". The swap is done, so the DO records it as produced: `merge-group-review.yml` is unchanged by the swap (diff of #3115), and its merge-group runs after the swap carry the same verdict as before (runs 46172507246 and 46173942921, both success). The soak counts go into `check-3.md`. This is evidence only; it authorizes nothing.
- **Order.** After this Change is on main, and after release/C204 (the install judge accepts a removal) is on main, a WIRE removes `.github/workflows/merge-group-admission.yml` alone, on the Owner's go that is already given for the retirement. The WIRE touches `.github` only.
- **The ratchet.** The baseline of verify-triggers (`CTL20`, `baseline.json`) lists the installed workflows on `pull_request_target`. It shrinks only; whether the entry leaves with this Change or after the WIRE is asked of the CPO in review, and the DO does neither before the answer.

## Cases (executable drafts, RED today)
`T1807.red.mjs` and `T1808.red.mjs` in this folder; the DO renames them to `.test.mjs` unchanged.
- T1807: the source `merge-group-admission.yml` is absent from the wiring sources, and no workflow source triggers on `pull_request_target` and carries a job named `Change Isolation (review)`. Red: the source is present.
- T1808: the T4 row of the trusted-execution proof reads `produced` (not `partly`) and names at least one merge-group run after the swap by its run id. Red: it reads `partly produced`.

## DO
Remove the one source, delete the one list element in each of T1641, T1642, T1644, record T4 and the soak counts, rename the two Cases. Nothing else.

## Not in this Change
No WIRE and no removal of the installed file. No ruleset, flag or credential change. Retirement of any other legacy job.

## Design: split and overlap
Split from release/C204 (the judge) on purpose. Overlaps release/C168 only in the three carried Cases named above.
