---
id: CHG5
guid: 14d188df-015b-480f-9b03-c65f06354df6
---

# PLAN CHG5 - Establish the CHANGES release PLAN for 0.0.1-rc.0

## Intent

Two things are kept apart here. The **Release PLAN** is the standing statement on main of what CHANGES expects before its next version (0.0.1-rc.0): its blocks, each RED or UNKNOWN until observed GREEN. **This Change (CHG5)** is only the vehicle that establishes it: when CHG5 closes, the Release PLAN stays on main as the record the next version is measured against, and the prose readiness record is a pointer to it. Placement in the hierarchy: Product Portfolio and Product roadmap decide that CHANGES ships and when; the Release PLAN states what this release needs; Changes (this one, and the supplier Changes that resolve its blocks) are how the needs are met. CHG5 holds no implementation and decides nothing the Portfolio or roadmap decides.

## Current and target

Today the answer lives in a prose record, which is not evidence. Target: the answer is derived. Each need is a block, each block has a change-only Case (`verifies: [block guid]`) that reads an Observer report (`kaal-tests/observer@1`) and nothing else. `kaal-tests verify <block Case guid>` on main shows each block GREEN, RED or UNKNOWN. Missing evidence is UNKNOWN, never GREEN, so a step with no observable evidence shows UNKNOWN and is a finding.

## Blocks

Needs, each pointing at existing Cases instead of copying them. Product blocks (needs of the CHANGES source before any Pick):

- BLK1 CHANGES Cases GREEN on main (TC4): K1 to K7, TC1 and TC3.
- BLK2 The shipped Cases run in a consumer (TC5): the container-standard gap Case for shipped Cases.
- BLK3 The Skill is evaluated with graded observed evidence (TC6): the container-standard gap Case for the Skill evaluation.
- BLK4 Pick and Pack work on main (TC7), BLK5 Ship and Confirm work on main (TC8), BLK6 Release tags are immutable (TC9): the PACKAGES and Engineering Cases that every release PLAN reads.

Release blocks, one per delivery step of this release (Pick, Pack, independent eval, Owner authorization, Tag, Bind, Publish, Confirm):

- BLK7 Pick (TC10), BLK8 Pack (TC11), BLK9 independent evaluation of the exact artifact (TC12), BLK10 Owner authorization of the exact artifact (TC13), BLK11 release tag at the source commit (TC14), BLK12 bind (TC15), BLK13 publication (TC16), BLK14 Confirm (TC17).

The guid lists are in the Case files; a list that is empty is a finding, not an omission.

## Findings: steps with no observable evidence yet

- F1 No consumer run of the shipped `dist` Cases is recorded against an exact artifact, so BLK2 is UNKNOWN.
- F2 No graded RH1 rehearsal of the exact artifact is recorded, so BLK3 is UNKNOWN.
- F3 to F9 are the delivery-step findings the supplier owners record (the BOOTS release PLAN, CHG9, is the first to) for Pick, Pack, evaluation, authorization, tag, bind and registry Confirm, and the Observer report subject. They belong to PACKAGES, TESTS, Engineering and the Owner, and this PLAN only points at them (BLK7 to BLK14).

Each finding is for the owner of the step to resolve with its own small Change; this PLAN only makes the gap visible.

## Common machinery and consumer-owned parameters

This PLAN does not restate how release evidence is handled. The delivery steps (Pick, Pack, independent evaluation, authorization, tag, bind, publish, Confirm) and the Observer report are owned by their suppliers (PACKAGES, TESTS, Engineering, the Owner). What this PLAN keeps is limited to:

| Common machinery (owned by the supplier, referenced here) | Consumer-owned parameters (CHANGES supplies) |
|---|---|
| Observer report `kaal-tests/observer@1`, three outcomes, UNKNOWN never defaulted (TESTS) | the block guids and the supplier Case guids each block reads |
| Subject binding: a report counts only for the source revision and, from Pack on, the digest of the exact tarball; any other or absent subject is UNKNOWN (TESTS report, PACKAGES artifact) | the revision and digest of THIS release, passed in as `CHANGES_CHG5_SOURCE_REVISION` and `CHANGES_CHG5_ARTIFACT_DIGEST` |
| Owner authorization of the exact artifact precedes Ship; destination approval is separate (PACKAGES, Owner) | the package name `@kaihacksai/kaal-changes`, version 0.0.1-rc.0 and dist-tag `next` |
| A block is met only by GREEN; product blocks and release blocks are different kinds; closing needs every block | the block list (BLK1 to BLK14) |

- F10 No common reader of a supplier report bound to a release subject exists. Until the owner supplies one, `blocks/observer-report.ts` is a small local adapter that does exactly what the table says (read the passed-in report, check the subject, never default UNKNOWN) and nothing more. It is a finding against TESTS (a shared report reader) and is to be removed, not extended, once that exists.
- F11 Each of BLK7 to BLK14 has no supplier Case guid yet; the finding is the supplier's (see F3 to F9), and the block stays UNKNOWN.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer runs `kaal-tests verify` and passes the report in through `CHANGES_CHG5_BLK<n>_REPORT`. The block Cases are never GREEN by themselves: they are UNKNOWN on every checkout without reports.

## Scope

PLAN only, small, on its own collector. Not here: the container-standard gaps, any command surface (CHANGES has no `bin`, and none is added to satisfy an evaluation), any WIRE or publication. No release gate is introduced: the PLAN makes the expectation visible, and the Owner's go for the first publication stays his own. The first publication stays manual.

## Status

Every block is open. The ACT closes this PLAN only when all fourteen blocks are GREEN, bound to this release's source revision and exact artifact.
