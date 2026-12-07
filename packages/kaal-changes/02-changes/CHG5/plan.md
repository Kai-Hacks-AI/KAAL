---
id: CHG5
guid: 14d188df-015b-480f-9b03-c65f06354df6
---

# PLAN CHG5 - KAAL CHANGES release 0.0.1-rc.0

## Intent

CHANGES states, on main, what it expects before its next release. This is a **release PLAN**: it lands with every block still RED or UNKNOWN, so main itself answers "what does CHANGES expect for rc.0, and where do we stand?". It holds no implementation. It follows the BOOTS release PLAN (CHG9): the same semantics, the same block form, the same Case form. It replaces the manual readiness record, which shrinks to a pointer.

## Current and target

Today the answer lives in a prose record, which is not evidence. Target: the answer is derived. Each need is a block, each block has a change-only Case (`verifies: [block guid]`) that reads an Observer report (`kaal-tests/observer@1`) and nothing else. `kaal-tests verify <block Case guid>` on main shows each block GREEN, RED or UNKNOWN. Missing evidence is UNKNOWN, never GREEN, so a step with no observable evidence shows UNKNOWN and is a finding.

## Blocks

Needs, each pointing at existing Cases instead of copying them. Product blocks (needs of the CHANGES source before any Pick):

- BLK1 CHANGES Cases GREEN on main (TC4): K1 to K7, TC1 and TC3.
- BLK2 The shipped Cases run in a consumer (TC5): the container-standard gap Case for shipped Cases.
- BLK3 The Skill is evaluated with graded observed evidence (TC6): the container-standard gap Case for the Skill evaluation.
- BLK4 Pick and Pack work on main (TC7), BLK5 Ship and Confirm work on main (TC8), BLK6 Release tags are immutable (TC9): the PACKAGES and Engineering Cases the BOOTS release PLAN also reads.

Release blocks, one per delivery step of this release (Pick, Pack, independent eval, Owner authorization, Tag, Bind, Publish, Confirm):

- BLK7 Pick (TC10), BLK8 Pack (TC11), BLK9 independent evaluation of the exact artifact (TC12), BLK10 Owner authorization of the exact artifact (TC13), BLK11 release tag at the source commit (TC14), BLK12 bind (TC15), BLK13 publication (TC16), BLK14 Confirm (TC17).

The guid lists are in the Case files; a list that is empty is a finding, not an omission.

## Findings: steps with no observable evidence yet

- F1 No consumer run of the shipped `dist` Cases is recorded against an exact artifact, so BLK2 is UNKNOWN.
- F2 No graded RH1 rehearsal of the exact artifact is recorded, so BLK3 is UNKNOWN.
- F3 to F9 are the delivery-step findings the BOOTS release PLAN (CHG9) records for Pick, Pack, evaluation, authorization, tag, bind and registry Confirm, and the Observer report subject. They belong to PACKAGES, TESTS, Engineering and the Owner, and this PLAN only points at them (BLK7 to BLK14).

Each finding is for the owner of the step to resolve with its own small Change; this PLAN only makes the gap visible.

## Semantics (as settled in the BOOTS release PLAN)

- **UNKNOWN is open.** A block is met only when its Case is GREEN. UNKNOWN and RED both leave it open. A block already GREEN on main is a met need.
- **Evidence is bound to this release.** A report counts only if it states the source revision the release is cut from (`subject.revision`, compared with `CHANGES_CHG5_SOURCE_REVISION`) and, for every step from Pack on, the digest of the exact release tarball (`subject.artifact`, compared with `CHANGES_CHG5_ARTIFACT_DIGEST`). Pick is bound to the source revision only. A GREEN report of another revision or artifact, or one that states no subject, is UNKNOWN.
- **Product blocks and release blocks are different.** BLK1 to BLK6 are `product` blocks, observed at the source revision. BLK7 to BLK14 are `release` blocks, observations of this release's own run. A release block never gates a product block.
- **Closing needs every block.** The ACT closes this PLAN only when all fourteen blocks are GREEN.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer runs `kaal-tests verify` and passes the report in through `CHANGES_CHG5_BLK<n>_REPORT`. The block Cases are never GREEN by themselves: they are UNKNOWN on every checkout without reports.

## Scope

PLAN only, small, on its own collector. Not here: the container-standard gaps, any command surface (CHANGES has no `bin`, and none is added to satisfy an evaluation), any WIRE or publication. No release gate is introduced: the PLAN makes the expectation visible, and the Owner's go for the first publication stays his own. The first publication stays manual.

## Status

Every block is open. The ACT closes this PLAN only when all fourteen blocks are GREEN, bound to this release's source revision and exact artifact.
