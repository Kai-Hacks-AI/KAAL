# DO - Conform PACKAGES to the Case standard

Implements the [capability PLAN](../../../../../../../packages/kaal-packages/02-changes/C4/plan.md). Requirement Cases and their fixtures now sit beside their requirement files with ids and guids unchanged. The markdown duplicates of executed Cases are removed. No requirement or gap stores a Case reference. The C3 gap carries an id and guid. The unit test of the `./publishing-config` export is marked as not a Case. T4, T5, T9 and the change Cases stay as declared and are observed UNKNOWN until Ship, Confirm and the TESTS report exist.

## Update after the TESTS promotion

- B1 is resolved with Observer evidence: `kaal-tests observe f17b2300-d84b-4e31-8571-d8d4a66bf356` on main reports TC47 GREEN, execution succeeded, complete. The change Case TC18 holds on that report.
- The touched Cases carry TC ids with their GUIDs unchanged: TC1 to TC10 for the requirement Cases, TC14 to TC17 for the gap Cases and TC18 for the block Case. TC11 to TC13 belong to C7. The markdown duplicate of the executed C6 Case is removed and its Case is TC19.
- `check-test-cases` on this package reports only `unverified-target`: REQ4, REQ5 and REQ8 (their Cases TC4, TC5 and TC9 are described and read UNKNOWN until Ship, Confirm and the report supply a body), and the gaps and blocks of closed Changes whose change Cases have been retired. No `stored-reverse-link`, `runs-another-case` or `case-not-beside-target` remains.
- T6 and T8 no longer reach into installed or tarball internals. Since C5 their negative paths supply a deliberately invalid toolchain directory through `pick --compiler`. TC6 only reads the installed layout of its own install check.

## Change Cases are executable

TC14 to TC17 are now executable change Cases beside their gaps, each testing only its own gap's delta in this package tree: targets carry an id and a guid (TC14), no target or index stores a Case (TC15), no Case runs or imports another Case (TC16), and every test file is a Case or says it is not (TC17). TC18 reads the TESTS Observer report given in `KAAL_TESTS_OBSERVER_REPORT` and holds only when the supplier Case TC47 is GREEN, succeeded and complete in it. Without a report it is skipped, which reads UNKNOWN, never GREEN. The Markdown descriptions of these Cases are removed. TC18 was observed GREEN with the report of `kaal-tests observe f17b2300-d84b-4e31-8571-d8d4a66bf356` taken on this branch's main, and UNKNOWN without one.
