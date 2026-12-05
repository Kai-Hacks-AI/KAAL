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

Each finding is for the owner of the step to resolve with its own small Change; this PLAN only makes the gap visible.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer, Engineering, runs `kaal-tests observe` and passes the report in through `BOOTS_CHG9_BLK<n>_REPORT`; several reports are merged by the consumer. The BLK Cases are never GREEN by themselves: they are UNKNOWN on every checkout without reports, and the planned-RED check covers any that report RED.

## Scope

PLAN only, small, on its own collector. Not here: CHG8, CHG10, C5, CHG6, any WIRE or publication. No release gate is introduced: the PLAN makes the expectation visible, and the Owner's go for the first publication stays his own. The first publication stays manual and is not made dependent on the registry (C5).

## Status

Every block is open. The ACT closes this PLAN once BLK13, Confirm of the published release, is GREEN.
