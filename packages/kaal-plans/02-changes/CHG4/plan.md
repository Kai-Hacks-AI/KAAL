---
id: CHG4
guid: bee9cc09-e457-4ae1-b657-d48293caceec
---

# PLAN CHG4 - KAAL PLANS release 0.0.1-rc.0

## Intent

PLANS states, on main, what it expects before its next release. This is a **release PLAN** in the pattern settled by BOOTS CHG9: it lands with every block RED or UNKNOWN and holds no implementation. It replaces a hand-kept readiness record (PR 4108) with observable blocks. Its semantics (UNKNOWN is open, evidence bound to this release, product and release blocks, closing needs every block) are those of BOOTS CHG9 and are not repeated here.

## Blocks

Product blocks (needs of the PLANS source, observed at the source revision):

- BLK1 PLANS Cases GREEN on main (TC8): P1 to P10, TC3 to TC5. Today the DO (C1) is on its collector, not on main.
- BLK2 SHARES command contract delivered (TC9).
- BLK3 Pick and Pack work on main (TC10).
- BLK4 Ship and Confirm work on main (TC11).
- BLK5 Release tags are immutable (TC12).

Package-specific product blocks, so generic release blocks cannot bypass them: BLK14 Skill built into the shipped result (TC21, observes the C1 Case TC6), BLK15 Skill deployed by the registry (TC22, observes C1 TC7), BLK16 Skill rehearsal recorded (TC23, no Case yet), BLK17 SHARES adoption by `kaal-plans ready` (TC24, no Case yet).

Release blocks (this release's own run, from Pick to Confirm): BLK6 Pick (TC13), BLK7 Pack (TC14), BLK8 independent evaluation (TC15), BLK9 Owner authorization (TC16), BLK10 tag (TC17), BLK11 bind (TC18), BLK12 publication (TC19), BLK13 Confirm (TC20).

## Delivered scope and open Changes

The rc.0 scope is the readiness check `kaal-plans ready` and its Skill. Open on the collector: C1 BLK5 (Skill built into `dist/skills/kaal-plans/`), C1 BLK6 (registry places the Skill), gaps G2 and G3 (shippable Cases, Skill rehearsal RH1). Aligning `kaal-plans ready` with the SHARES contract (exit 2 UNKNOWN, 3 ERROR, one result line) is its own Change, taken in turn, and amends REQ4 first.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer, Engineering, runs `kaal-tests observe` and passes each report in through `PLANS_CHG4_BLK<n>_REPORT`, with `PLANS_CHG4_SOURCE_REVISION` and, from Pack on, `PLANS_CHG4_ARTIFACT_DIGEST`. Every Case is UNKNOWN on a checkout without reports. Readiness is not completeness: deferred requirements do not block rc.0 if the delivered scope is coherent, verified and useful. Shared gates (Ship and Confirm, tag creation, CI evidence, the publish go) are referenced from their owners, not copied.

## Findings

The steps with no observable evidence (BLK6 to BLK13, and the unpinned supplier guids of BLK11 and BLK13) are findings for their owners, as in BOOTS CHG9.

## Status

Every block is open. The ACT closes this PLAN only when all seventeen blocks are GREEN, bound to this release's source revision and exact artifact.
