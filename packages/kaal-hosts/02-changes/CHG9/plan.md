---
id: CHG9
guid: 70296370-c11f-4ef8-bcc0-e7cd2205abca
---

# PLAN CHG9 - KAAL HOSTS release 0.0.1-rc.0

## Intent

HOSTS, with SHARES, is a foundation (Kai, 2026-12-07: both should reach npmjs before BOOTS, even as a weak rc.0). This is a **release PLAN** in the form of BOOTS CHG9: it lands with every block RED or UNKNOWN, so the collector itself answers "what does HOSTS expect for rc.0, and where do we stand?". It holds no implementation. The gaps HOSTS owns are in [CHG10](../CHG10/plan.md).

## Differences from BOOTS CHG9

- HOSTS depends on SHARES as a **normal npm dependency**, not bundled (BLK3 waits for SHARES rc.0 to be published; CHG10 GAP3 removes the interim bundling).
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
