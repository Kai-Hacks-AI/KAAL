# CHG68 witnesses

What is tried on the REAL protected branches, the expected block, and honestly whether it is demonstrated. Nothing is demonstrated until a run is done with the Owner's go; throwaway branches never demonstrate a real branch. The new CodeQL contexts are tied to the old ones in `states/equivalence.json` (equivalence `demonstrated: false` until these rows show it); the cut-over stops on UNKNOWN or an undemonstrated equivalence.

| Protection | Branch | Tried | Expected | Kind | Evidence |
|---|---|---|---|---|---|
| a pull request needs an approval | main | push directly / merge a PR without approval on main | refused | not demonstrated | pending (Owner go) |
| a pull request needs an approval | collector | push directly / merge a PR without approval on collector | refused | not demonstrated | pending (Owner go) |
| a pull request needs an approval | wiring | push directly / merge a PR without approval on wiring | refused | not demonstrated | pending (Owner go) |
| a pull request needs an approval | hotfixing | push directly / merge a PR without approval on hotfixing | refused | not demonstrated | pending (Owner go) |
| a code owner must review | main | PR without the code owner review on main | blocked (main only) | not demonstrated | pending (Owner go) |
| a code owner must review | collector | PR without the code owner review on collector | blocked (main only) | not demonstrated | pending (Owner go) |
| an unresolved thread blocks | main | merge with an open thread on main | blocked | not demonstrated | pending (Owner go) |
| an unresolved thread blocks | collector | merge with an open thread on collector | blocked | not demonstrated | pending (Owner go) |
| a red required check blocks | main | merge with a red required check (incl. the new CodeQL contexts, equivalence) on main | blocked | demonstrated | PR level only; queue witness pending; #5207 (collector) and #5208 (main) 12-15: new `check code (...) / analyze` failed alone, old `CodeQL (...)` green, required only by 20 (29571352) / 50 (29571290); old set still active; repeated after the old is disabled as a subsequent gate |
| a red required check blocks | collector | merge with a red required check (incl. the new CodeQL contexts, equivalence) on collector | blocked | demonstrated | PR level only; queue witness pending; #5207 (collector) and #5208 (main) 12-15: new `check code (...) / analyze` failed alone, old `CodeQL (...)` green, required only by 20 (29571352) / 50 (29571290); old set still active; repeated after the old is disabled as a subsequent gate |
| a branch behind its base is blocked | main | merge a PR behind its base on main | blocked until updated | not demonstrated | pending (Owner go) |
| a branch behind its base is blocked | collector | merge a PR behind its base on collector | blocked until updated | not demonstrated | pending (Owner go) |
| a force-push is refused | main | force-push to the branch on main | refused | not demonstrated | pending (Owner go) |
| a force-push is refused | collector | force-push to the branch on collector | refused | not demonstrated | pending (Owner go) |
| a force-push is refused | wiring | force-push to the branch on wiring | refused | not demonstrated | pending (Owner go) |
| a force-push is refused | hotfixing | force-push to the branch on hotfixing | refused | not demonstrated | pending (Owner go) |
| a deletion is refused | main | delete the branch on main | refused | not demonstrated | pending (Owner go) |
| a deletion is refused | collector | delete the branch on collector | refused | not demonstrated | pending (Owner go) |
| a deletion is refused | wiring | delete the branch on wiring | refused | not demonstrated | pending (Owner go) |
| a deletion is refused | hotfixing | delete the branch on hotfixing | refused | not demonstrated | pending (Owner go) |
| code scanning blocks a deliberate alert | main | PR with a deliberate high alert on main | blocked by code scanning (not claimed in a merge queue group) | not demonstrated | pending (Owner go) |
| code scanning blocks a deliberate alert | collector | PR with a deliberate high alert on collector | blocked by code scanning (not claimed in a merge queue group) | not demonstrated | pending (Owner go) |
| a merge queue group runs the required checks | main | enqueue a PR and read the checks of the group on main | checks run on the group (main only) | demonstrated | Real queue groups on main under 50 - promoting (29571290, created 12-15 10:34:47Z): #5213 (merged 15:19:08Z, group branch gh-readonly-queue/main/pr-5213-a59b2d7d..., merge commit 8b6d051e) and #5214 (merged 16:49:42Z, group pr-5214-8b6d051e..., merge commit 4224dd21). Both groups ran KAAL Engineering, KAAL hosts, KAAL releases, CodeQL and GitHub on merge_group, all success, and both merge commits show route, prepare hosts, check code (Actions) / analyze, check code (JS/TS) / analyze AND the old CodeQL (actions) / CodeQL (javascript-typescript) as success. Runs: 49573755025, 49573755759, 49573755198, 49573755194, 49573755301 (#5213); 49593813894, 49593814002, 49593813970, 49593813895, 49593814149 (#5214) |
| a merge queue group runs the required checks | collector | enqueue a PR and read the checks of the group on collector | checks run on the group (main only) | not demonstrated | pending (Owner go) |
| no bypass actor | main | read the ruleset: no bypass actors on main | none | not demonstrated | pending (Owner go) |
| no bypass actor | collector | read the ruleset: no bypass actors on collector | none | not demonstrated | pending (Owner go) |
| no bypass actor | wiring | read the ruleset: no bypass actors on wiring | none | not demonstrated | pending (Owner go) |
| no bypass actor | hotfixing | read the ruleset: no bypass actors on hotfixing | none | not demonstrated | pending (Owner go) |
