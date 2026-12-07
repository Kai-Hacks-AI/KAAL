---
id: CHG5
guid: 14d188df-015b-480f-9b03-c65f06354df6
---

# PLAN CHG5 - Establish the CHANGES release PLAN for 0.0.1-rc.0

## Intent

The **Release PLAN** for CHANGES 0.0.1-rc.0 is consumer-owned: Engineering owns release content, RELEASES owns release mechanics (Pick, Pack, evaluation, authorization, tag, bind, publish, Confirm), PLANS owns planning mechanics. It does not live in this package. **This Change (CHG5)** only establishes what CHANGES itself supplies to that Release PLAN: its own product blocks and the parameters the consumer needs. CHG5 closes when those are GREEN and Engineering's Release PLAN references them. It holds no implementation and no release step.

## Current and target

Today the readiness answer is prose, which is not evidence. Target: CHANGES offers three product blocks, each with a change-only Case (`verifies: [block guid]`) that reads an Observer report (`kaal-tests/observer@1`) and nothing else. Missing evidence is UNKNOWN, never GREEN.

## Blocks (product, observed at the source revision)

- BLK1 CHANGES Cases GREEN on main (TC4): K1 to K7, TC1 and TC3.
- BLK2 The shipped Cases run in a consumer (TC5): the container-standard gap Case for shipped Cases.
- BLK3 The Skill is evaluated with graded observed evidence (TC6): the container-standard gap Case for the Skill evaluation.

BLK2 and BLK3 require exact artifact evidence: their Cases enforce the digest (`CHANGES_CHG5_ARTIFACT_DIGEST`) as well as the revision, and TC7 verifies that a wrong, missing or unsupplied digest, a wrong revision or no subject cannot pass.

## Parameters CHANGES supplies to the consumer-owned Release PLAN

Package `@kaihacksai/kaal-changes`, version 0.0.1-rc.0, dist-tag `next`; the block guids above; the supplier Case guids each block reads. Nothing else is stated here.

## Findings and dependencies (not built here)

- F1 No consumer run of the shipped `dist` Cases is recorded against an exact artifact, so BLK2 is UNKNOWN.
- F2 No graded RH1 rehearsal of the exact artifact is recorded, so BLK3 is UNKNOWN.
- F3 The delivery steps (Pick, Pack, independent evaluation of the exact artifact, Owner authorization of the exact artifact, tag, bind, publish, Confirm) and exact-artifact evidence binding (revision and digest in the report subject) are common machinery owned by RELEASES, PACKAGES, TESTS and Engineering. CHANGES neither reproduces nor restates them; Engineering's Release PLAN carries them for every package, with Owner authorization preserved.
- F4 No common reader of a supplier report bound to a release subject exists. `blocks/observer-report.ts` is a thin local adapter (read the passed-in report, check subject, never default UNKNOWN) to be removed once the shared reader exists. Finding against TESTS.

## Evidence lifecycle and handover

BLK1 to BLK3 and their Cases are change-only: they die with CHG5, so Engineering's Release PLAN must not reference them as enduring evidence. Before the ACT, CHG5 hands over explicitly:

- The enduring evidence is the Cases the blocks read, which stay on main: K1 to K7, TC1 and TC3 (BLK1), the shipped-Cases consumer evidence (BLK2) and the Skill rehearsal evidence (BLK3), each by guid. The handover is a list of these guids and their parameters, delivered to Engineering as the content of its Release PLAN blocks; CHANGES owns the guids, Engineering owns the release blocks that read them.
- Exact subject binding is preserved: the Release PLAN reads these Cases through reports whose subject states this release's source revision and, from Pack on, the digest of the exact tarball. Anything else is UNKNOWN.
- The ACT closes CHG5 only when Engineering's Release PLAN, merged on main, names these guids. Until then CHG5 stays open and the blocks remain the working evidence.
- Shared reader: dependency on TESTS (F4) for a common release-subject report reader. When it lands, `blocks/observer-report.ts` is removed in a small CHANGES Change and the Release PLAN reads the shared reader; both are tracked here until done, and the ACT records which of the two holds.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer passes reports in through `CHANGES_CHG5_BLK<n>_REPORT`, `CHANGES_CHG5_SOURCE_REVISION` and `CHANGES_CHG5_ARTIFACT_DIGEST`. Block Cases are UNKNOWN on every checkout without reports.

## Scope

PLAN only, on its own collector. Not here: the Release PLAN itself, any release step, container-standard gaps, any command surface, any WIRE or publication. The first publication stays manual and the Owner's go stays his own.

## Status

BLK1 to BLK3 open. The ACT closes CHG5 when all three are GREEN and the handover above is merged on main in Engineering's Release PLAN.
