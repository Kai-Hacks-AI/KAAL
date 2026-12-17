---
id: CHG70
guid: 46646c75-923a-41c9-9427-2edf6c6aee92
---

# PLAN - Engineering knows its defects: a red Case that a defect lists is known, anything else is a mismatch

## Why

Kai (2026-12-15): when a defect exists and a Test Case next to it points at it, that Case is expected RED and so it is in a list of known reds; a red Case on that list is green, a green Case on that list is a red row, and the key is how Engineering works when the two go out of sync, with CI helping. Today `verify engineering standard` (`observe engineering standard` after CHG69) is red on every Engineering PR because of TC725, and a person cannot tell the declared red from a regression. The CPO asked that the red Cases that already exist be recorded here.

Read on main: no package or Engineering folder has `15-defects`; TC725 (`live.case.test.ts`) verifies the workflow standard (STD1) and is RED because the live workflows violate it (declared debt in its comments); the row fails on any red Case; the Change contexts (`verify engineering change`) are run only for relevant Changes.

## From

A defect is a comment in a Case. The row has two states: all Cases green, or red. A known red and a regression look the same; nobody is told what to do.

## To

1. **A defect is a record, a Case verifies it.** `engineering/.kaal/15-defects/D1-live-workflows-violate-the-standard.md` (`id`, `guid` and `affects`, the target it is a defect against, here STD1; `affects` only groups the suite and makes nothing known; it names no Case and no remedy Change) and, beside it, the defect Case `D1-…case.test.ts` whose `verifies` holds D1's guid. A defect is **open** while its record is in the folder; the Change that fixes it removes the record (intended truth has no defect), and git and the ACT keep the history. The conf `engineering.conf` names the folder: `defects = engineering/.kaal/15-defects`.
2. **The simple model, no exception machinery** (Owner and CPO, 2026-12-16). The unit is the Case and the link is a guid: a Case is *known* when its `verifies` holds the guid of an open defect; the list is derived, never declared, and nothing works at the level of a single finding. The row runs the Cases of the standard folder and of the defects folder one file at a time.
3. **TC725 is split, not excused.** The one Case over the whole judge result becomes two Cases that read the same judge result and partition its findings by one function (`judge-scope.ts`, see GAP5): TC725 (kept, still verifying STD1) judges *Engineering's own workflows*, expected GREEN; the D1 Case judges *the workflows of the capabilities* (the known, isolated failing obligation: no capability is green today), RED while D1 is open. A finding that cannot be attributed to a capability is in the strict scope. A violation anywhere is in one of the two Cases, so a new violation outside D1 turns TC725 red. Nothing is retired or weakened: the DO shows, with TC761, that the pair fails on exactly what the old TC725 failed on.
4. **One STD1 suite, one qualified aggregate.** The Cases that verify STD1 and the Cases that verify a defect that `affects` STD1 are one suite; the row reports each Case and the suite. Every STD1 Case green and the D1 Case red = **PASS with known defect** (the result carries `outcome: PASS` for the gate and `qualified: ["D1"]`, the summary says the words), never an unqualified green. A STD1 Case red = FAIL; a defect Case green = FAIL until the record is removed; a missing conf key or folder, or no count = ERROR; UNKNOWN stays distinct from FAIL and is never PASS.
5. **CI helps with one actionable line per mismatch**, in the summary and as an entry in `mismatches` of the result (one value for both): `green-on-open-defect` with `planned: true` (a Gap of a Change targets the defect: remove the record in the same delivery) or `planned: false` (nothing plans it: find out why it is green); `unlisted-red` with `on_base: false` (a regression of this delivery) or `on_base: true` (red on main too: record a defect or fix the Case). The base is the checkout of main the row already has.
6. **`open engineering defects`** is a row of `plan engineering` (information, never required, no `if:`): each open defect with its Case and `planned_by` (Change and Gap that target its guid, or none).
7. **Interim by design.** This is thin consumer logic of Engineering, replaced later by a capability function: observation by TESTS, judgement by CONTROLS. Engineering only composes. The *ceiling* (a ratchet on the number of findings) is a separate decision of Kai and is not in this Change.

## Because

A red that a person has declared is information; a red that nobody has declared is a failure; and a defect that is fixed by accident, or by a Change that forgot to remove its record, must not stay invisible. The derived list cannot drift from the Cases, and the lines tell the reader what to do next.

## The red Cases that exist today: product defects and test debt (Owner decision, CPO review of 2026-12-15)

Product defects are registered as defects (D1 only: TC725). **Test debt** is not registered as a known product defect: Change Cases die with their Change, enduring verification survives. For each Case the DO shows the enduring coverage before it retires anything, in a table in the DO description and in the ACT; a Case whose coverage is not demonstrated stays and is reported, and a Case is never retired to make a row green.

| Case | Where | Why red | Decision of the Owner, and what the DO shows |
|---|---|---|---|
| TC725 | `engineering/13-source/github/workflows/live.case.test.ts` | the live workflows violate the workflow standard | product defect D1 for the capabilities part (the D1 Case); the Engineering part stays in TC725 (the split above) |
| CHG39 GAP3 | `02-changes/CHG39/gaps/GAP3-…` | the replacement protection of the CodeQL contexts is not witnessed | retained until CHG68 resolves the protection gap |
| CHG66 GAP1 (3 tests), GAP2 (2 tests) | `02-changes/CHG66/gaps/` | fixtures of the faked judge predate the extended judge shape of CHG67 | retired only after the DO demonstrates that the standing TC734 (`judge-row.case.test.ts`) covers each obligation (verdicts and exit status, the one value, the revision and the judge named, standard of main, trigger rules) |
| CHG26 GAP1 | `02-changes/CHG26/gaps/GAP1-…` | expects the old check names of `kaal-engineering.yml` | retired only after the DO demonstrates that TC45 and the CHG69 Cases (TC752 to TC756) preserve its obligations (fixed names, no name from an expression, positive evidence) |
| CHG46 GAP2 (test 10) | `02-changes/CHG46/gaps/GAP2-…` | the old-path copies of the scripts differ from their new home (route-line.sh changed in CHG56) | its obligation (no drift between the kept copy and the home) is read first: if it remains valid the DO updates what it checks (the copy), if not it is retired with the coverage rationale |

The DO names these Cases and changes only them (this PLAN names them, so the DO adds nothing unnamed); nothing is weakened: a Case is either kept as it is, updated to a valid obligation, or retired with its coverage shown.

## Test Cases

Change Cases, each RED now (CHG69 is not yet on main, and none of the below exists), they die with the Change:
- [TC757](gaps/GAP1-a-defect-is-a-record-with-a-case-beside-it.case.test.ts) verifies [GAP1](gaps/GAP1-a-defect-is-a-record-with-a-case-beside-it.md); [TC758](gaps/GAP2-the-known-list-is-derived-and-the-row-judges-against-it.case.test.ts) verifies [GAP2](gaps/GAP2-the-known-list-is-derived-and-the-row-judges-against-it.md); [TC759](gaps/GAP3-open-engineering-defects-lists-the-open-defects.case.test.ts) verifies [GAP3](gaps/GAP3-open-engineering-defects-lists-the-open-defects.md); [TC760](gaps/GAP4-a-mismatch-is-one-actionable-line.case.test.ts) verifies [GAP4](gaps/GAP4-a-mismatch-is-one-actionable-line.md); [TC761](gaps/GAP5-the-split-keeps-all-the-coverage-of-tc725.case.test.ts) verifies [GAP5](gaps/GAP5-the-split-keeps-all-the-coverage-of-tc725.md).
- The DO adds the defect Case `D1-…case.test.ts` (the standing Case that verifies D1) and `judge-scope.ts` (the partition function); TC725 is narrowed to Engineering's own workflows as described (named here); TC46 and TC45 stay as they are. It adds nothing else and weakens no Case; the DO shows that the split keeps the coverage (TC761) and that a new violation outside D1 is detected.

## Constraint the DO meets, and the order

The split is clean, but its GREEN half is **not green today** for three findings that are not D1 and are in Engineering's own scope: `kaal-engineering.yml` differs from its source until the WIRE of CHG69; `kaal-publishing.yml` differs from its source (a drift WIRE of its own); and `kaal-publishing.yml` item 5 is UNKNOWN (an `|| true` the judge cannot classify). So the suite cannot say PASS with known defect until those are cleared; until then it says FAIL, naming them, which is correct. They are not registered as defects here (D1 is the only product defect). Clearing them is a decision and a go of Kai's own (two WIREs and one small Change), and they are the order: WIRE of CHG69, WIRE of the publishing workflow, the item 5 fix, then the suite reads PASS with known defect.

## Order

PLAN, then DO after CHG69 is on main (the Cases read the job `observe-engineering-standard` that CHG69 introduces), then ACT, promotion, and ONE WIRE of `kaal-engineering.yml` (the only wired file) with Kai's own go.

## Out of scope

- The finding-count ceiling (ratchet).
- `observe engineering rulesets` and `observe engineering installation`: CHG71.
- Any retirement or update of the Cases in the table without the coverage shown (the Owner's condition), and CHG39 GAP3 (retained).
