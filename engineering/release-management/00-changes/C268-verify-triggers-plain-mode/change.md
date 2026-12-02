# release/C268: verify Triggers judges a head with no baseline file when the accepted baseline is empty or absent

## Reason
Judge first, no admin bypass (Owner, 30 Nov). The CTL20 retirement (release/C267) removes `04-controls/CTL20-gate-verify-triggers/baseline.json`, whose accepted list is `[]` since the check 2 WIRE (#3530). `verify Triggers` is judged by the judge of the default branch (`05-src/triggers/verify-triggers.mjs`). That judge answers UNKNOWN when the baseline of the head cannot be read, so a promotion that removes the empty baseline file cannot merge: observed on the C267 DO (#3562): `UNKNOWN: the baseline of the head could not be read`. The judge on `main` must therefore learn the plain mode first, in its own promotion, before C267 can be promoted.

## The contract (all in `verify-triggers.mjs`; it reads no ratchet history, ever)
- **Plain mode.** When neither the base nor the default branch holds a baseline file (the file is *absent*), or when the accepted baseline of the base is the empty list `[]` and the head holds no baseline file, the ratchet has ended: any workflow of the head that uses `pull_request_target` FAILs with no allowance; a head with none PASSes. The base baseline `[]` already forbids every use; a head that drops the empty file widens nothing.
- **Absent is not unreadable.** Reading the tree tells a path that is not there (absent) from a path that is there and cannot be read (unreadable, `null`). Unreadable stays UNKNOWN, on the base side and on the head side, as today. A failed read is never taken for absence.
- **Everything else is as today.** A base with a non-empty accepted baseline and a head without a file stays UNKNOWN (the head cannot drop a list that still holds entries); a head that widens the allowance FAILs; a base that has its own file does not use the fallback; the default branch's file is the fallback only when the base holds none and the file is readable.
- No workflow, ruleset, flag, baseline or history change here: the baseline file stays on `main` for now.

## Equivalent protection
Stricter, never looser: in plain mode any use fails (the ratchet allowed up to the accepted list, now empty); every UNKNOWN that came from a failed read stays UNKNOWN. The only newly permitted shape is a head without a baseline file against an accepted baseline that is empty or absent, and it is judged on the workflows themselves.

## Cases (red drafts)
- release/T2014: no baseline anywhere (absent on the base, no fallback): a head with no use PASSes and a head with a use FAILs, with a reason naming the workflow; a baseline that is present but unreadable (on the base or on the head) is UNKNOWN; no history file is present in the fixtures, so none is read. Red today: absent answers UNKNOWN.
- release/T2015: base baseline `[]` and a head that drops the file: no use PASS, a use FAIL; base baseline non-empty and a head that drops the file: UNKNOWN; base `[]` and a head that writes a non-empty baseline: FAIL (growth). Red today: dropping the file answers UNKNOWN.

## Carried Cases
Two Cases change in the DO and are named here first (CASE DISCIPLINE; the same two the approved amendment of release/C267 names, which moves to this Change): release/T1421 (C131), whose base-side `undefined` leaves the list of cases that must be UNKNOWN because an absent base file is plain mode now, and release/T1430 (C132), whose "no default branch file, no accepted baseline: UNKNOWN" becomes "plain mode, a head that uses the trigger FAILs". Carried and unchanged: release/T1126, T1134 and the CTL19 and CTL20 Cases, release/T1418 and T1422 until release/C267 touches them. All Cases of release-management, change-isolation and github run before and after; all must pass.

## Order
PLAN, DO, ACT into the collector `kaal/release/triggers-plain-mode`, then SYNC and promotion before release/C267's promotion. release/C267 is narrowed afterwards to the baseline removal, the CTL20 record and its Cases.

## Not in this Change
No baseline or history file edit, no CTL20 record change, no workflow, ruleset, flag or permission change.

## Amendment 1 (CPO review of the DO, #3564): evidence that absent is told from unreadable
The DO first took every failure of `git cat-file -e` for absence. A baseline whose blob is missing from the object store would then have read as absent and, with no baseline anywhere, been judged plain (possibly PASS): an unreadable fact taken for zero. The DO now establishes absence only from a tree that was read successfully (`ls-tree` of the path succeeds and lists nothing), reads a listed path whose blob fails as unreadable (`null`, UNKNOWN), and lets an unreadable tree make `read()` throw (the command answers UNKNOWN, exit 2). One new Case, release/T2016, proves the four situations on real git repositories (path absent from a read tree, path present, listed path with its blob object deleted, tree object deleted) and is red against the first `read()`. No other Case or file is added.
