# release/C216: the legacy pull_request_target judge of check 4 is retired

## Reason
Check 4 (`Promotion Source`) was swapped by the WIRE #3153: the plain `pull_request` workflow `promotion-source-plain.yml` carries the required name, and the old job of `promotion-source.yml` carries `(legacy pull_request_target)` and is unrequired. The soak of 5 is met: 13 successful preventive runs on distinct revisions, counted from the swap (`/mnt/project-files/release/check-4-soak-evidence.md`), with 9 failures reported apart (each a correct refusal: the head was not green). The Owner gave the go to retire the legacy job (11-29 12:34). This is that retirement as its own Change, so the WIRE that follows carries nothing but the removal and its companions. Guard's side is on main (guard/C213, hotfix #3244): guard/T32, T34 and T35 read a retired legacy workflow through its declared successor.

## The contract
- **The source goes.** `05-src/wiring/workflows/promotion-source.yml` is removed. After it, the only workflow that reports `Promotion Source` on a pull request is the plain `pull_request` workflow.
- **The carried Cases lose their subject, nothing else.** release/T1641 and T1644 (release/C168) name `promotion-source.yml` in a list of files. The DO deletes that one element from each list and changes no other line, because a file that no longer exists cannot be asserted about. Their expectations for the other files are unchanged. Named here so the change is reviewed, not found in the DO. T1642 names only the plain file and stays.
- **The soak goes into the ledger.** `evidence/check-4.md` of release/C153 gains a section for the soak after the swap: the 13 successful revisions with their first run ids, the failures kept apart, and the count method. Evidence only; it authorizes nothing.
- **Order.** After release/C215 (the second ratchet pair) and this Change are on main, a WIRE removes `.github/workflows/promotion-source.yml` alone, on the Owner's go already given. It carries the CTL20 shrink (4 to 3) and the CTL36 shrink (`.github/workflows/promotion-source.yml:generic-name`, 5 to 4), each with one history line. The WIRE body states both exact shrinks and both history lines for the CPO's companion review, with the source and installed blob SHAs.
- **After the WIRE.** Required checks do not change: `Promotion Source` is already reported by the plain workflow. A collector behind main needs a SYNC (Promoting) once the WIRE lands, as after the swaps.

## Cases (executable drafts, RED today)
`T1865`, `T1866`, `T1867` in this folder; the DO renames them to `.test.mjs` unchanged. T1868 is left spare.
- T1865: the source `promotion-source.yml` is absent from the wiring sources, no source triggers on `pull_request_target` and carries a job named `Promotion Source`, and the plain source remains. Red: the source is present.
- T1866: the file lists in T1641 and T1644 no longer name `promotion-source.yml`, and still name `change-isolation.yml` and `lineage-synchronization.yml`. Red: they name it.
- T1867: `evidence/check-4.md` holds the post-swap soak: at least five distinct 40-hex revisions with run ids, and a separate failures section. Red: it holds the pre-swap evidence only.

## DO
Remove the one source, delete the one list element in each of T1641 and T1644, add the soak section, rename the three Cases. Nothing else.

## Not in this Change
No WIRE and no removal of the installed file. No baseline or companion change (release/C215). No ruleset, flag or credential change. Retirement of any other legacy job.

## Design: split and overlap
Split from release/C215 on purpose. Overlaps release/C168 only in the two carried Cases named above. Follows the pattern of release/C205.
