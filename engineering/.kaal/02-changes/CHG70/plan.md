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

1. **A defect is a record, a Case verifies it.** `engineering/.kaal/15-defects/D1-live-workflows-violate-the-standard.md` (`id`, `guid` and `affects`, the target it is a defect against, here STD1; it names no Case and no remedy Change) and, beside it, the defect Case `D1-…case.test.ts` whose `verifies` holds D1's guid and which states the correct behaviour, so it is RED while D1 exists. TC725 stays unchanged and keeps verifying STD1. The conf `engineering.conf` names the folder: `defects = engineering/.kaal/15-defects`. A defect is **open** while its record is in the folder; the Change that fixes it removes the record (intended truth has no defect), and git and the ACT keep the history.
2. **The known list is derived, never declared, and TC725 needs no exception.** The row runs the Cases of the standard folder and of the defects folder one file at a time. A Case is *on* an open defect when its `verifies` holds the defect's guid (the defect Case, it must stay RED), and *under* it when its `verifies` holds a target the defect `affects` (TC725 verifies STD1 and D1 affects STD1, so TC725 is known through D1 while it is RED; green it is simply green). TC725 is not changed, not weakened and not named by the row. A red Case that is neither on nor under an open defect stays a mismatch, and when D1 is closed (its record removed) TC725 is an unlisted RED again.
3. **The verdict of the row** (`observe engineering standard`): every red Case known (on or under an open defect) and every Case on an open defect red = PASS, with the known reds reported; a Case on an open defect that is GREEN = FAIL (until the defect is closed); a red Case that is neither on nor under an open defect = FAIL; a missing conf key or folder, or no count = ERROR; UNKNOWN stays distinct from FAIL and is never PASS.
4. **CI helps with one actionable line per mismatch**, in the summary and as an entry in `mismatches` of the result (one value for both): `green-on-open-defect` with `planned: true` (a Gap of a Change targets the defect: remove the record in the same delivery) or `planned: false` (nothing plans it: find out why it is green); `unlisted-red` with `on_base: false` (a regression of this delivery) or `on_base: true` (red on main too: record a defect or fix the Case). The base is the checkout of main the row already has.
5. **`open engineering defects`** is a row of `plan engineering` (information, never required, no `if:`): each open defect with its Case and `planned_by` (Change and Gap that target its guid, or none).
6. **Interim by design.** This is thin consumer logic of Engineering, replaced later by a capability function: observation by TESTS, judgement by CONTROLS. Engineering only composes. The *ceiling* (a ratchet on the number of findings) is a separate decision of Kai and is not in this Change.

## Because

A red that a person has declared is information; a red that nobody has declared is a failure; and a defect that is fixed by accident, or by a Change that forgot to remove its record, must not stay invisible. The derived list cannot drift from the Cases, and the lines tell the reader what to do next.

## The red Cases that exist today (recorded as the CPO asked; no defect is declared here except D1)

| Case | Where | Why red | Proposal (a later decision, not this Change) |
|---|---|---|---|
| TC725 | `engineering/13-source/github/workflows/live.case.test.ts` | the live workflows violate the workflow standard | D1 in this Change |
| CHG39 GAP3 | `02-changes/CHG39/gaps/GAP3-…` | the replacement protection of the CodeQL contexts is not witnessed (ruleset step) | stays a Change Case of CHG39 until CHG68 closes the ruleset step |
| CHG66 GAP1 (3 tests) and GAP2 (2 tests) | `02-changes/CHG66/gaps/` | fixtures of the faked judge predate the extended judge shape of CHG67 | fix the fixtures (the standing Cases TC734 already cover the behaviour) or retire the Change Cases |
| CHG26 GAP1 | `02-changes/CHG26/gaps/GAP1-…` | expects the old check names of `kaal-engineering.yml` | retire: the names are covered by TC45 and CHG69 |
| CHG46 GAP2 (test 10) | `02-changes/CHG46/gaps/GAP2-…` | expects the old script paths byte-identical to the new home | retire or update after the follow-up Change of CHG46 |

A Change Case of a closed Change is not a defect Case: it should die with its Change or be fixed. The proposal column is for Kai's decision.

## Test Cases

Change Cases, each RED now (CHG69 is not yet on main, and none of the below exists), they die with the Change:
- [TC757](gaps/GAP1-a-defect-is-a-record-with-a-case-beside-it.case.test.ts) verifies [GAP1](gaps/GAP1-a-defect-is-a-record-with-a-case-beside-it.md); [TC758](gaps/GAP2-the-known-list-is-derived-and-the-row-judges-against-it.case.test.ts) verifies [GAP2](gaps/GAP2-the-known-list-is-derived-and-the-row-judges-against-it.md); [TC759](gaps/GAP3-open-engineering-defects-lists-the-open-defects.case.test.ts) verifies [GAP3](gaps/GAP3-open-engineering-defects-lists-the-open-defects.md); [TC760](gaps/GAP4-a-mismatch-is-one-actionable-line.case.test.ts) verifies [GAP4](gaps/GAP4-a-mismatch-is-one-actionable-line.md).
- The DO adds the defect Case `D1-…case.test.ts` (the standing Case that verifies D1); it adds nothing else and weakens no Case. TC725, TC46, TC45 stay as they are.

## Order

PLAN, then DO after CHG69 is on main (the Cases read the job `observe-engineering-standard` that CHG69 introduces), then ACT, promotion, and ONE WIRE of `kaal-engineering.yml` (the only wired file) with Kai's own go.

## Out of scope

- The finding-count ceiling (ratchet).
- `observe engineering rulesets` and `observe engineering installation`: CHG71.
- Triaging the Change Cases in the table above (a decision of Kai).
