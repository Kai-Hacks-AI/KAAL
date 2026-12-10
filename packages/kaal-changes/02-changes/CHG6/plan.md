---
id: CHG6
guid: 9720c7c9-fcbf-4acf-b194-23588d3414df
---

# PLAN CHG6 - kaal-changes: list the open Changes of a package

## Why

Kai (12-10): open Changes come from kaal-changes machinery, open Releases from kaal-releases machinery, Engineering may prototype, and the new CI concept reads both as info rows ("open changes", "open releases") before it prepares. Today a consumer can only find a package's open Changes by walking the folder itself, which re-states what a Change is in every consumer. CHANGES owns what a Change is, so it owns what open means and the listing of it.

## The move

Current truth: no public output lists the open Changes of a package. Intended truth: [REQ9](../../11-requirements/REQ9.md) and [the open component](../../12-architecture/components/open.md): `changes(pkg, report?)` returns `{ id, guid, folder, release, gaps, blocks, cases, delivered }` for every Change, with `delivered` derived from an Observer report and never declared, and `openChanges` filters the ones not GREEN. `release` is the release a Change targets, carried as an opaque pointer in its record `change.md` (CHG8), which is the minimum RELEASES reads per Change (RELEASES #4619).

- [gaps/GAP1](gaps/GAP1-open-changes-are-not-listed.md) targets REQ9. The target Case [TC8](../../11-requirements/TC8.test.ts) sits beside REQ9 and is RED at this PLAN (the listing does not exist yet): the expected, planned RED. The change Case [TC9](gaps/TC9.test.ts) verifies the gap's own delta directly and dies with the Change.
- No blocks: this needs nothing from any other capability.

## What open means: derived, never declared. And the release a Change targets

Kai's rule (12-10): status is never declared, always derived from evidence; a thing is delivered when every Case that verifies it is GREEN. A Change is therefore open until every Case that verifies it is GREEN: the change Cases of its gaps and blocks, and the target Cases of its gaps' targets. The folder is not the evidence, and no marker is added to `plan.md`. CHANGES does not observe: the outcomes come from an Observer report that the consumer passes in, as every block Case already reads one. RED is an observed verification failure; missing or inconclusive evidence is UNKNOWN, including no report, an incomplete report and a verifying Case absent from an otherwise complete report, never RED and never GREEN. Both RED and UNKNOWN leave the Change open; a Change that no Case verifies is UNKNOWN and open. A Change states the release it targets as an opaque pointer (`release`), not as a status, and CHANGES neither validates nor resolves it; RELEASES aggregates the release status from `release` and `delivered` and CHANGES never states a release status. Nothing is read from Git or GitHub. Whether a delivered Change's folder is removed is a separate matter and does not decide delivery.

## Consequences, stated not swept

- C1, C2, C3 and CHG4 are judged by their Cases like any Change. Without a report all four are listed UNKNOWN (open), which is true: no evidence has been passed in. With a report, a delivered Change drops out by itself. The Owner ruling (12-04) stands: no blanket migration of historical Changes.
- CHG5 (on its collector) is open until its own Cases are GREEN.

## Not here

Phase (plan or do) and strategy (standard or emergency) per Change: a separate need, not answered by this listing, and no field is added for it. The list of Releases (kaal-releases), impact, `prepare` and `verify`, any CLI (CHANGES has none and none is added), any WIRE or publication. Engineering may prototype the info row first; this PLAN adopts the contract, not its prototype, and a prototype that proves a different shape is a reason for a PLAN amendment, not a conflict.

## Status: READY for DO once this PLAN merges

The DO adds `11-requirements/open.ts` (reading the report as the block Cases do) (shipped as `dist/11-requirements/open.js`) with the Cases passing, and nothing else.

## Amendment 1: where the listing lives (narrow, before the DO)

CHG7 moved the library of the package into the Skill, so the sentence above ("the DO adds `11-requirements/open.ts`") no longer holds, and a Case changed during a DO needs a PLAN amendment first. Nothing else changes.

- The listing is `13-source/skills/kaal-changes/libs/open.ts`, beside `check` and the record reader, and ships in `dist/skills/kaal-changes/libs/open.js` with them. It exposes `changes` and `openChanges` as documented in [the open component](../../12-architecture/components/open.md), and takes `id`, `guid` and `release` from `records` (the reader of [CHG8](../CHG8/plan.md)), so that a Change with a record and a legacy Change are read in one place.
- [TC8](../../11-requirements/TC8.test.ts) imports the listing from there, by path only. What it verifies is unchanged.
- No command is added for the listing: a command surface for it is a later amendment of the command (CHG7).

## Amendment 2: delivery needs every gap and block covered by a Test Case (narrow, before the DO continues)

The CPO found a deficiency in this PLAN: [REQ9](../../11-requirements/REQ9.md) checked only that the set of discovered verifying Test Cases is non-empty and GREEN, so a Change with an uncovered gap or block could be GREEN. Ownership stays as it is: CHANGES owns the Change and the Gap and derives delivery from evidence; PLANS owns the Plan and the Block (the external need) and readiness; TESTS owns the Test Case; RELEASES owns the Release. This amendment adds no validation of plans.

- **Coverage.** `delivered` is GREEN only when every gap and every block of the Change is covered by at least one verifying Test Case, and all verifying Test Cases are GREEN with valid, complete and successful evidence. A gap is covered by a Test Case whose `verifies` names the gap or one of its targets; a block by a Test Case whose `verifies` names the block. An uncovered gap or block is missing evidence: UNKNOWN, never GREEN. A Test Case observed RED is still RED.
- **Executable coverage.** [TC8](../../11-requirements/TC8.test.ts) gains tests: a Change whose block has no Test Case, and one whose gap has none, are UNKNOWN even when every other Test Case is GREEN, and a Test Case that covers a gap through its target counts.
- **Term.** Content touched by this amendment says Test Case, the canonical term, instead of Case. No repository-wide change is made.
- The claim of the existing PLANS intent about gaps is PLANS' to reconcile with its owner; this amendment does not change PLANS content.


### Remaining semantic debt, recorded (CPO review of Amendment 2)

The coverage rule above is an intermediate step, not the final semantics. Three different claims are made by three different Test Cases, and this PLAN does not yet keep them apart:

- A Test Case that verifies a **Block** establishes **Plan readiness** (PLANS).
- A Test Case that verifies a **Gap** establishes **Change delivery** (CHANGES).
- A Test Case that verifies a **Requirement** establishes **product verification** (the capability that owns the requirement).

A Requirement Test Case is not inherently a substitute for a Gap Test Case. Today a gap counts as covered by a Test Case that verifies one of its targets, which lets a requirement Test Case stand in for the Gap's own; and a block is covered by a Test Case that verifies it, which is evidence of readiness read as delivery. Both are accepted for now so that an uncovered gap or block can no longer be GREEN.

This debt is carried forward, not resolved here: it evolves incrementally through later Changes and deterministic CI structure (for example, a Test Case for a Gap that verifies the Gap itself, and a separation of readiness evidence from delivery evidence), and no wholesale restructuring is done. Nothing in this amendment changes PLANS or TESTS content.

## Amendment 3: delivery is derived from the Gaps alone (narrow, before the DO)

Owner rulings of 12-10 (CPO handover): a Change closes one or more Gaps, no Gap means no Change, a Test Case verifies a Gap, a Block or a Plan, and a Change is delivered when all its Gaps are GREEN; no Test Case needs to verify the Change directly; status is never carried. This amendment brings the listing in line. It resolves the semantic debt recorded above in one respect only: readiness evidence of a Block is no longer read as delivery.

- **Gaps only.** `delivered` is GREEN only when the Change has at least one Gap, every Gap is covered by a verifying Test Case and all verifying Test Cases are GREEN with valid, complete and successful evidence. A Change with no Gap is UNKNOWN, never delivered. RED stays an observed failure of a verifying Test Case.
- **Blocks leave the listing.** A Block belongs to a Plan and to PLANS. The listing no longer carries `blocks`, a Block is not covered for delivery, and a Test Case that verifies a Block is not a verifying Test Case of the Change: neither its absence nor a RED outcome affects delivery. Whether a Plan is ready is PLANS' to derive from its own Test Cases.
- **Still accepted, still debt.** A Gap still counts as covered by a Test Case that verifies one of its targets (a Requirement Test Case establishes product verification, not delivery). A Test Case for a Gap that verifies the Gap itself is the intended end state, to come incrementally.
- **Changed elements.** [REQ9](../../11-requirements/REQ9.md), [the open component](../../12-architecture/components/open.md) and [TC8](../../11-requirements/TC8.test.ts) (the shape without `blocks`, Blocks without effect on delivery, no Gap means UNKNOWN). TC8 is RED where it asserts the new semantics until the DO.
- **Consumers.** RELEASES reads `release` and `delivered` only and is unaffected; a consumer that read `blocks` from the listing must stop. The `list` of CHG9 and CHG11 inherits the shape (REQ16 and REQ20 name the fields of the listing, not Blocks).
