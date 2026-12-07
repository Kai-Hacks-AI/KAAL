# PLAN CHG9 - KAAL BOOTS release 0.0.1-rc.0

## Intent

BOOTS states, on main, what it expects before its next release. This is a **release PLAN**: it lands with every block still RED or UNKNOWN, so main itself answers "what does BOOTS expect for rc.0, and where do we stand?". It holds no implementation. CHG8 (SHARES contract), CHG10 of PACKAGES (governed Ship and bind) and similar stay their own Changes; this PLAN only waits on them and points at their Cases.

## Current and target

Today the answer lives in a prose readiness record, which is not evidence. Target: the answer is derived. Each need is a block, each block has a change-only Case (`verifies: [block guid]`) that reads an Observer report (`kaal-tests/observer@1`) and nothing else. `kaal-tests verify <block Case guid>` on main shows each block GREEN, RED or UNKNOWN. Missing evidence is UNKNOWN, never GREEN, so a step that has no observable evidence shows UNKNOWN and is a finding.

## Blocks

Needs from suppliers and mechanisms, each pointing at existing Cases instead of copying them:

- BLK1 BOOTS Cases GREEN on main (TC24): TC1 to TC4, TC15, and TC17 to TC20 and TC23 of CHG8 once on main.
- BLK2 SHARES contract delivered (TC25): SHARES TC301, TC302, TC308.
- BLK3 Pick and Pack work on main (TC26): PACKAGES TC8, TC2, TC20.
- BLK4 Ship and Confirm work on main (TC27): PACKAGES TC4, TC5, TC22, TC23.
- BLK5 Release tags are immutable (TC28): Engineering TC8 `e23d07a0-94f4-4c91-87ab-a164231e3a0f`.
- BLK14 SHARES rc.0 is on npmjs (TC39): BOOTS depends on the published `@kaihacksai/kaal-shares@0.0.1-rc.0` as an ordinary dependency, not on a bundle. No supplier Case exists yet.
- BLK15 HOSTS rc.0 is on npmjs with the operating-system functions BOOTS needs (TC40): BOOTS keeps no operating-system handling of its own and consumes `@kaihacksai/kaal-hosts@0.0.1-rc.0` as an ordinary dependency, like SHARES. The ten functions are named in the block. No supplier Case exists yet.

One block per delivery step of this release (Pick, Pack, independent eval, Owner authorization, Tag, Bind, Publish, Confirm):

- BLK6 Pick (TC29), BLK7 Pack (TC30), BLK8 independent evaluation of the exact artifact (TC31), BLK9 Owner authorization of the exact artifact (TC32), BLK10 release tag at the source commit (TC33), BLK11 bind (TC34), BLK12 publication (TC35), BLK13 Confirm (TC36).

The guid lists are in the Case files; a list that is empty is a finding, not an omission.

## Findings: steps with no observable evidence yet

- F1 Pick and Pack of a given release leave receipts (`pick.json`, `pack.json`) but no Case reads the receipt of one release.
- F2 An independent evaluation is recorded as a `run.json` but nothing ties it to the digest of the release tarball.
- F3 The Owner's authorization is consumed by Ship but no Case reads the authorization of this release.
- F4 No Case observes that the release tag exists at the source commit. BOOTS needs no Git; the observation belongs to the consumer, Engineering.
- F5 Bind and registry Confirm are planned in PACKAGES CHG10 (TC28, TC29) but are not on main, so their guids cannot be pinned.
- F6 The manual publication has no Case of its own; Confirm is its evidence.

- F8 BOOTS rc.0 depends on SHARES and HOSTS as ordinary npm dependencies, and keeps no operating-system handling of its own (Owner, 7 Dec). Today SHARES is bundled from a vendored tarball (CHG8) and BOOTS has no HOSTS dependency, although `13-source/kaal.ts` handles files, paths, symbolic links, staging, rename and locks itself. Both need their rc.0 published first (BLK14, BLK15). HOSTS has no package or file-handling API on main yet, so HOSTS must plan the ten functions that BLK15 names. Moving BOOTS onto them is a separate BOOTS Change that needs the Owner's go.
- F7 The Observer report schema `kaal-tests/observer@1` has no `subject` (revision and artifact digest). Until TESTS adds one, no report can be bound to a release and every block stays UNKNOWN; this is the first thing the TESTS thread should settle.

Each finding is for the owner of the step to resolve with its own small Change; this PLAN only makes the gap visible.

## Semantics (settled here before other capabilities copy the form)

- **UNKNOWN is open.** A block is met only when its Case is GREEN. UNKNOWN and RED both leave it open. A block already GREEN on main, such as a delivered supplier Case, is legitimate: it is a met need, and must not be confused with the planned-RED development Cases of a Change (RED by design until its DO). The planned-RED check belongs to development Cases, not to release blocks.
- **Evidence is bound to this release.** A report counts only if it states the source revision the release is cut from (`subject.revision`, compared with `BOOTS_CHG9_SOURCE_REVISION`) and, for every step from Pack on, the digest of the exact release tarball (`subject.artifact`, compared with `BOOTS_CHG9_ARTIFACT_DIGEST`). Pick precedes the tarball and so has no tarball digest to state: its report is bound to the source revision only, and the Pick receipt it produces is what Pack then consumes. The tarball digest first exists with Pack (BLK7). A GREEN report of another revision or another artifact, or one that states no subject, is UNKNOWN, so an arbitrary historical GREEN cannot satisfy a block.
- **Product blocks and release blocks are different.** BLK1 to BLK5, BLK14 and BLK15 are `product` blocks: needs of the BOOTS source before any Pick, observed at the source revision. BLK6 to BLK13 are `release` blocks: observations of this release's own run, from Pick to Confirm. The dependency runs one way: product blocks, then Pick, Pack, evaluation, authorization, tag, bind, publication, Confirm. A release block never gates a product block, so the plan cannot wait on itself.
- **Closing needs every block.** The ACT closes this PLAN only when all fifteen blocks are GREEN, not BLK13 alone.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer, Engineering, runs `kaal-tests observe` and passes the report in through `BOOTS_CHG9_BLK<n>_REPORT`; several reports are merged by the consumer. The BLK Cases are never GREEN by themselves: they are UNKNOWN on every checkout without reports, and a Case that reports RED is an observed failure that leaves its block open.

## Scope

PLAN only, small, on its own collector. Not here: CHG8, CHG10, C5, CHG6, any WIRE or publication. No release gate is introduced: the PLAN makes the expectation visible, and the Owner's go for the first publication stays his own. The first publication stays manual and is not made dependent on the registry (C5).

## Status

Every block is open. The ACT closes this PLAN only when all fifteen blocks are GREEN, bound to this release's source revision and exact artifact.
