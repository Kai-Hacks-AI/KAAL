# DO release/C227

## What was done
- T1908 to T1915 renamed from `.red.mjs` to `.test.mjs`; only the "Executable draft" comment line was removed. Expectations unchanged.
- `05-src/promotion-raise/next.mjs`: pure `decideNext(facts)` returning wait, sync, verify, hold (with reason) or advance. Unreadable facts hold; the candidate is the first by `order`; an open pull request into main means wait; an open SYNC holds (conflict, awaiting approval) or waits (merging); a candidate behind main gives sync; stale or missing evidence gives verify; PASS advances; FAIL or REPORT holds.
- `05-src/promotion-raise/sync-body.mjs`: the SYNC body and its marker.
- Intent `release/I71`, control `release/CTL46 verify Integration checkpoint` (designed, advisory; it is not an enforced gate and does not run without a flags row).
- Cases T1916 (records) and T1917 (SYNC body).

## Not done
No workflow, no WIRE, no flag row, no SYNC raising, no App permission. Stage 2 (the Dispatcher raising SYNCs, contents write on `kaal/**`, a trigger on merges into main) needs its own Owner go.

## Evidence
T1908 to T1917 pass; the full Case sweep is green.

## Correction
The first DO PR (#3404) edited the comments of T1908 to T1915 but left them as `.red.mjs`, which the test globs exclude, so the eight Cases were not run by any lane. This second DO PR renames them to `.test.mjs`, content unchanged. They were run by hand before (pass) and now run in the lanes: all Case files of release-management, change-isolation and github pass.
