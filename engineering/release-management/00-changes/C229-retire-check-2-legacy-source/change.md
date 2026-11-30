# release/C229: the legacy pull_request_target judge of check 2 is retired

## Reason
Check 2 (`Branching`) was swapped by the WIRE #3231. The plain `pull_request` workflow `branching-plain.yml` carries the required name, and the old job of `lineage-synchronization.yml` carries `(legacy pull_request_target)` and is unrequired. The corrected plain workflow was installed by #3337 (release/C223: newest event decides, auto-merge read at run time). The Owner gave the go to retire the legacy job (30 Nov). This is that retirement as its own Change, in the pattern of release/C216 and release/C224, so the WIRE that follows carries nothing but the removal and its companions.

## Equivalent protection
- **What the legacy job gated.** Three entries: freshness, synchronization and auto-merge method (`engineering/github/branching.sh`, controls release/CTL37, CTL38, CTL39).
- **What the plain job gates.** The same three entries from the same checker, preventive. It adds what the legacy job never had: the group `branching-plain-<n>` with cancel-in-progress, so the newest event decides (release/CTL45), and the auto-merge method read at run time, never from the event copy (release/D12). release/T1320 guards both properties and moves its subject to the plain source below.
- **Soak.** The Owner's rule: 5 successful preventive runs of the corrected plain workflow on distinct revisions of pull requests into `main`, and 2 real runs cancelled by a newer event. It is counted from the GitHub run history after the corrected install (13:30:39Z, 30 Nov), never from earlier reports. The DO writes the count with run ids and revisions into the ledger.

## The contract
- **The source goes.** `05-src/wiring/workflows/lineage-synchronization.yml` is removed. After it, the only workflow source that reports `Branching` on a pull request is the plain `pull_request` one.
- **Carried Cases lose their subject, and nothing else changes in them.**
  - release/T1320 (release/D12) reads the legacy source. It is re-pointed to `05-src/wiring/workflows/branching-plain.yml`. The three functions it exports and every expectation stay (the newest event decides, the auto-merge method read at run time, the verdict of a branching run with and without auto-merge). The protection moves; it is not redefined.
  - release/T1641 and T1644 (release/C168) name `lineage-synchronization.yml` in a list of legacy files and read the installed file. The DO deletes that one element from each list. Each Case then asserts, for every installed job whose name carries `(legacy`, that it is no required context. Before the WIRE that holds for the installed legacy job and after it for none, so the Case is green on both sides of the WIRE and can still fail.
  - release/T1866 (release/C216) asserts that those two lists still name `lineage-synchronization.yml`. It keeps its title and drops that one assertion, because the Case it guards loses the element here.
  Found by applying the whole WIRE to a scratch tree and running the Case files of release-management, change-isolation and github: only T1320, T1641 and T1644 fail for the source, plus T1522 and T1523, which only follow the baseline and history of the WIRE itself. T1866 follows once T1641 and T1644 are edited. Named here so the change is reviewed, not found in the DO.
- **The ledger.** `evidence/check-2.md` of release/C153 gains "Soak after the corrected install" (the successful revisions with run ids; failures apart; the two cancelled runs with their cancel reason) and "Coverage of the replaced check" (the points above). Evidence only; it authorizes nothing.
- **Order.** This Change is promoted to `main`. Then one WIRE removes `.github/workflows/lineage-synchronization.yml` alone, under the Owner's go already given (30 Nov), from fresh `main`, with auto-merge on. It carries the CTL20 shrink (`.github/workflows/lineage-synchronization.yml`) and the CTL36 shrink (`.github/workflows/lineage-synchronization.yml:generic-name`), each with one history line, the blob-SHA table, and `kaal-guard verify --github`.
- **After the WIRE.** Required checks do not change; the required `Branching` is reported by the plain workflow. A collector behind main needs a SYNC (Promoting).

## Amendment 1
The first text said the two Cases assert that no installed workflow carries a `(legacy` job. That is red until the WIRE removes the installed file, and the Case would fail on the DO's own tree. The assertion is instead that no installed `(legacy` job is a required context, green before and after the WIRE. T1923 is unchanged.

## Amendment 2
Applying the whole DO and running the Case files found one more carried Case: release/T1904 (release/C224) asserts that T1641, T1644 and T1866 still name `lineage-synchronization.yml`. That was true only until this Change. T1904 loses those two assertions (one for T1641 and T1644, one for T1866) and keeps all others (the `change-isolation.yml` ones, the T1571 ones). Named here so the DO does not find it.

## Cases (executable drafts, RED today)
`T1922`, `T1923`, `T1924` in this folder; the DO renames them to `.test.mjs` unchanged.
- T1922: the source `lineage-synchronization.yml` is absent from the wiring sources, no source on `pull_request_target` reports `Branching`, and the plain source remains. Red: the source is present.
- T1923: T1320 reads `branching-plain.yml` and no legacy file; T1641, T1644 and T1866 no longer name `lineage-synchronization.yml`; T1641 and T1644 assert that no installed `(legacy` job is a required context. Red: they name it, read it, or lack the assertion.
- T1924: `evidence/check-2.md` holds the soak after the corrected install with at least five distinct 40-hex revisions with run ids, at least two cancelled runs with their reason, the failures apart, and the coverage section naming CTL37, CTL38, CTL39 and CTL45. Red: the ledger holds the older counts only.

## DO
Remove the one source, make the Case edits above, add the two sections to the ledger, rename the three Cases. Run the Cases before and after. Nothing else.

## Not in this Change
No WIRE and no removal of the installed file. No baseline or companion change. No ruleset, flag, variable or credential change. No other retirement; check 5 and check 3 stay as they are.

## Design: split and overlap
Split from release/C223 and from the WIRE on purpose. Overlaps release/C168, release/C153, release/C216 and release/D12 only in the four carried Cases named above.
