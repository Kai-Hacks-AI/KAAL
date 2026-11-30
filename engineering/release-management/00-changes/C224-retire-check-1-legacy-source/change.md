# release/C224: the legacy pull_request_target judge of check 1 is retired

## Reason
Check 1 (`Change Isolation`) was swapped by the WIRE #3233: the plain `pull_request` workflow `change-isolation-plain.yml` carries the required name, and the old job of `change-isolation.yml` carries `(legacy pull_request_target)` and is unrequired. The Owner gave the go to retire the legacy job (30 Nov). This is that retirement as its own Change, in the pattern of release/C205 and release/C216, so the WIRE that follows carries nothing but the removal and its companions. Guard's side is on main (guard/C213, guard/D20): guard/T32, T34 and T35 read a retired legacy workflow through its declared successor.

## Equivalent protection, established before the soak is counted
The CPO asks that retirement rests on equivalent protection, not on soaking alone. Read from the sources:
- **What the legacy job gated.** `engineering/change-isolation/check.mjs` has two rules: rule 1, `.github` travels alone, and rule 2, a transition ledger that can admit one exact multi-owner change. The delivery rule (`deliveryMixed`, release/CTL23) is printed as `detective (not gating)` and the checker exits 0 for it, in the legacy job as in the plain one. So the legacy job gated rule 1 and rule 2 only.
- **What the plain job gates.** The entry release/CTL42 (`judge-github-alone.mjs`) runs rule 1 through the controls adapter and is preventive, flag `on` at the four stations. It carries no ledger by design (its header: a ledger entry admits nothing there), so it admits nothing the legacy job refused. The one ledger entry on `main`, `flat-packages-2026-11-03`, is a past change.
- **CTL23.** The entry `delivery` is detective in both jobs and gates nothing; `flags.json` lists its flag as `advisory` and its runs report mode off and not applied. It is no protection the legacy job gave, so retiring the legacy job removes none. Making it preventive would be a new gate and is a separate Owner decision (its record says so); it is not part of this retirement.
- **Soak.** Counted from the swap (14:25:32Z, 29 Nov) on the plain workflow, on PRs into `main`, one run per distinct head revision, with CTL42 preventive and applied: the DO writes the count with run ids and revisions into the ledger, and no run is counted that is not read from the API.

## The contract
- **The source goes.** `05-src/wiring/workflows/change-isolation.yml` is removed. After it, the only workflow that reports `Change Isolation` on a pull request is the plain `pull_request` workflow.
- **Four carried Cases lose their subject, and nothing else changes in them.**
  - release/T1641 and T1644 (release/C168) name `change-isolation.yml` in a list of legacy files and read the installed file. The DO deletes that one element from each list; their expectations for `lineage-synchronization.yml` stay.
  - release/T1866 (release/C216) asserts that those two lists still name `change-isolation.yml` and `lineage-synchronization.yml`. It keeps its title and its assertions for `lineage-synchronization.yml`, and drops the one for `change-isolation.yml`, because the Case it guards loses that element here.
  - release/T1571 (release/C153, check 1) compares the plain source with the installed `.github/workflows/change-isolation.yml` and throws `ENOENT` once the WIRE removes it. The expectations are kept as the literals the legacy workflow gave: the facts HEAD, BASE, BASE_REF `main`, KAAL_DEFAULT `main` and KAAL_ATTESTATION `deferred`, the command tail `"$HEAD" --base "$BASE" --base-ref "$BASE_REF"`, and the verdicts each world already asserts (`expected`, 2 for a target without the checker). The three comparisons with the legacy workflow become assertions against those literals; every assertion on the plain source stays. We move the protection, we do not redefine it.
  Found by applying the whole WIRE to the collector and running the 503 Case files of release-management, change-isolation and github: only T1571, T1641 and T1644 fail (plus T1522, which only follows the baseline and history of the WIRE itself). Named here so the change is reviewed, not found in the DO.
- **The ledger.** `evidence/check-1.md` of release/C153 gains the section "Soak after the swap" (the successful revisions with run ids; failures apart) and the section "Coverage of the replaced check" (the points above). Evidence only; it authorizes nothing.
- **Order.** After the check 4 removal WIRE has landed and this Change is on main, a WIRE removes `.github/workflows/change-isolation.yml` alone, under the Owner's go already given. It carries the CTL20 shrink and the CTL36 shrink (`.github/workflows/change-isolation.yml:generic-name`), each with one history line. Its body states both exact shrinks, both history lines and the blob-SHA table.
- **After the WIRE.** Required checks do not change. A collector behind main needs a SYNC (Promoting).

## Cases (executable drafts, RED today)
`T1903`, `T1904`, `T1905` in this folder; the DO renames them to `.test.mjs` unchanged.
- T1903: the source `change-isolation.yml` is absent from the wiring sources, no source on `pull_request_target` carries a job named `Change Isolation`, and the plain source remains. Red: the source is present.
- T1904: T1641 and T1644 no longer name `change-isolation.yml` and still name `lineage-synchronization.yml`; T1866 no longer expects `change-isolation.yml`; T1571 reads no `.github/workflows/change-isolation.yml` and holds the literal facts and the command tail. Red: they name it, expect it, read it.
- T1905: `evidence/check-1.md` holds the post-swap soak with at least five distinct 40-hex revisions with run ids and the failures apart, and the section "Coverage of the replaced check" naming CTL42, CTL23 and `detective`. Red: the ledger holds the pre-swap evidence only.

## DO
Remove the one source, make the four Case edits, add the two sections to the ledger, rename the three Cases. Run the Cases listed above before and after. Nothing else.

## Not in this Change
No WIRE and no removal of the installed file. No baseline or companion change. No ruleset, flag or credential change. No change to CTL23, its mode or its flag. No other retirement; check 2 stays held.

## Design: split and overlap
Split from the check 4 retirement and from release/C223 on purpose. Overlaps release/C168, release/C153 and release/C216 only in the four carried Cases named above.
