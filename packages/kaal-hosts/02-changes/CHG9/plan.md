---
id: CHG9
guid: 70296370-c11f-4ef8-bcc0-e7cd2205abca
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 3cf57a2d-34ce-4f59-92da-8e6d20a37f84
    kind: planned
    reason: BLK1 - HOSTS Cases GREEN on all three operating systems; UNKNOWN until its Observer report exists
  - guid: b15c006c-9e48-42ea-af8c-a09ef266920f
    kind: planned
    reason: BLK2 - SHARES command contract delivered; UNKNOWN until its Observer report exists
  - guid: 40f4231b-9806-433d-9d7f-1f58e8097051
    kind: planned
    reason: BLK3 - SHARES 0.0.1-rc.0 is published on npmjs; UNKNOWN until its Observer report exists
  - guid: da02134c-c1a2-4bd4-978f-f825f1ad7f84
    kind: planned
    reason: BLK4 - Pick and Pack work on main; UNKNOWN until its Observer report exists
  - guid: 83e26427-fea2-4d36-a797-78f31ecb5f4b
    kind: planned
    reason: BLK5 - Ship and Confirm work on main; UNKNOWN until its Observer report exists
  - guid: 73ae4721-5540-454b-8764-83053591f30b
    kind: planned
    reason: BLK6 - Release tags are immutable; UNKNOWN until its Observer report exists
  - guid: e115bffe-3d7e-411e-b33d-00767e34fe45
    kind: planned
    reason: BLK7 - The HOSTS package is complete for rc.0; UNKNOWN until its Observer report exists
  - guid: 40c13e9d-fcd4-4b73-9811-2e4f31d680f1
    kind: planned
    reason: BLK8 - Pick of this release is observable; UNKNOWN until its Observer report exists
  - guid: f0346a2a-a592-4744-ad39-d538546b4dd0
    kind: planned
    reason: BLK9 - Pack of this release is observable; UNKNOWN until its Observer report exists
  - guid: e83086d5-f607-4af7-a66d-0586d4d6470a
    kind: planned
    reason: BLK10 - Independent evaluation of the exact artifact; UNKNOWN until its Observer report exists
  - guid: 4a529632-78e1-4e41-a291-baacc67501e2
    kind: planned
    reason: BLK11 - Owner authorization of the exact artifact; UNKNOWN until its Observer report exists
  - guid: 77d2c36c-fa21-4480-90b5-022a1917d91a
    kind: planned
    reason: BLK12 - Release tag at the source commit; UNKNOWN until its Observer report exists
  - guid: 6092096f-dd23-4972-897b-6420da357cd8
    kind: planned
    reason: BLK13 - Bind of the tarball to the tag; UNKNOWN until its Observer report exists
  - guid: fba7a48a-ff97-4ddd-be84-64242b8acb31
    kind: planned
    reason: BLK14 - Publication on npmjs; UNKNOWN until its Observer report exists
  - guid: d828bf3d-20f2-40a7-80b3-fc3551f12fb0
    kind: planned
    reason: BLK15 - Confirm of the published release; UNKNOWN until its Observer report exists
---

# PLAN CHG9 - KAAL HOSTS release 0.0.1-rc.0

## Intent

HOSTS, with SHARES, is a foundation (Kai, 2026-12-07: both should reach npmjs before BOOTS, even as a weak rc.0). This is a **release PLAN** in the form of BOOTS CHG9: it lands with every block RED or UNKNOWN, so the collector itself answers "what does HOSTS expect for rc.0, and where do we stand?". It holds no implementation. The gaps HOSTS owns are in [CHG10](../CHG10/plan.md).

## Differences from BOOTS CHG9

- HOSTS depends on SHARES as a **normal npm dependency**, not bundled (BLK3 waits for SHARES rc.0 to be published; CHG10 GAP3 removes the interim bundling). Kai (2026-12-07): HOSTS depends on no KAAL package; [CHG12](../CHG12/plan.md) removes this dependency and, when it lands, BLK2 and BLK3 are withdrawn by amendment.
- HOSTS **is** the operating system boundary: its product evidence is three Observer reports, one per operating system (BLK1).
- The first publication stays **manual**, by Kai: tag and publish by hand. The Publisher is parked (CHG8).

## Blocks

Product blocks (the source, before any Pick): BLK1 HOSTS Cases GREEN on three operating systems (TC23), BLK2 SHARES contract (TC24), BLK3 SHARES rc.0 published (TC25), BLK4 Pick and Pack (TC26), BLK5 Ship and Confirm (TC27), BLK6 release tags immutable (TC28), BLK7 the HOSTS package is complete (TC29, CHG10).

Release blocks (this release's own run): BLK8 Pick (TC30), BLK9 Pack (TC31), BLK10 independent evaluation (TC32), BLK11 Owner authorization (TC33), BLK12 release tag at the source commit (TC34), BLK13 bind (TC35), BLK14 publication (TC36), BLK15 Confirm through `destination read` (TC37).

## Findings: steps with no observable evidence yet

- F1 SHARES' publication is not observable by any Case.
- F2 Pick and Pack of one release leave receipts that no Case reads.
- F3 An independent evaluation is not tied to the digest of the tarball.
- F4 The Owner's authorization of this release is not read by a Case.
- F5 No Case observes that the release tag exists at the source commit.
- F6 Bind is planned in PACKAGES CHG10 but is not on main.
- F7 No Case reads this release's Confirm.

## Semantics (as in BOOTS CHG9)

UNKNOWN is open. Evidence is bound to this release: a report counts only if it states the source revision (`HOSTS_CHG9_SOURCE_REVISION`) and, from Pack on, the digest of the exact tarball (`HOSTS_CHG9_ARTIFACT_DIGEST`). Product blocks never wait on release blocks. The ACT closes this PLAN only when all fifteen blocks are GREEN.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer, Engineering, runs `kaal-tests observe` and passes the reports in through `HOSTS_CHG9_BLK<n>_REPORT`. The Cases are UNKNOWN on every checkout without reports.

## Scope

PLAN only. Not here: CHG8 (the parked Publisher), any WIRE, tag, ruleset or publication. The Owner's go for the first publication stays his own.
