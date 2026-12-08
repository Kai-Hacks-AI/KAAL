---
id: CHG9
guid: 70296370-c11f-4ef8-bcc0-e7cd2205abca
# INTERIM marker (Kai, 2026-12-07: a stopgap, not a standard): non-GREEN Cases this PLAN declares as debt.
debt:
  - guid: 3cf57a2d-34ce-4f59-92da-8e6d20a37f84
    kind: planned
    reason: BLK1 - HOSTS Cases pass on all three operating systems; UNKNOWN until the CI runs bound to the promotion commit exist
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

- HOSTS is a library and depends on no KAAL package (Kai, 2026-12-07; [CHG12](../CHG12/plan.md)). It does not wait for SHARES on npmjs. The earlier blocks BLK2 (SHARES contract) and BLK3 (SHARES rc.0 published) are withdrawn, and their numbers are not reused.
- HOSTS **is** the operating system boundary: its product evidence is the plain `node --test` run of its own Cases on each operating system, for the promotion commit (BLK1).
- The first publication stays **manual**, by Kai: tag and publish by hand. The Publisher is parked (CHG8).

## Blocks

Product blocks (the source, before any Pick): BLK1 HOSTS Cases GREEN on three operating systems (TC23), BLK4 Pick and Pack (TC26), BLK5 Ship and Confirm (TC27), BLK6 release tags immutable (TC28), BLK7 the HOSTS package is complete (TC29, CHG10, CHG11 and CHG12; rc.0 is not released before CHG12 is complete and TC45 is GREEN).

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

UNKNOWN is open. BLK1 reads no Observer report: an executed Case that fails is RED; missing, invalid or wrong-commit evidence (no run, a run of another commit, a missing operating system) is UNKNOWN, never GREEN. For the other blocks, evidence is bound to this release: a report counts only if it states the source revision (`HOSTS_CHG9_SOURCE_REVISION`) and, from Pack on, the digest of the exact tarball (`HOSTS_CHG9_ARTIFACT_DIGEST`). Product blocks never wait on release blocks. The ACT closes this PLAN only when all thirteen remaining blocks are GREEN (BLK2 and BLK3 are withdrawn).

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. BLK1 is the exception to the report rule: it reads the CI run of each operating system for the promotion commit and no Observer report. For every other block, the consumer, Engineering, runs `kaal-tests observe` and passes the reports in through `HOSTS_CHG9_BLK<n>_REPORT`. The other block Cases are UNKNOWN on every checkout without reports.

## Amendment 1 - BLK1 means the HOSTS Cases pass on three operating systems with nothing but HOSTS

**Change:** BLK1 (TC23).
**From:** BLK1 names nine supplier Cases by guid and reads a `kaal-tests` Observer report. TC11 no longer exists (CHG12 removed it when HOSTS dropped SHARES), so the block can never be GREEN. The newer Cases are not read at all, and the evidence depends on TESTS and its report format.
**To:** BLK1 is met when every HOSTS Case, except the release blocks of this Change (BLK1 and BLK4 to BLK15, which are about this release's own steps and are read by their own Cases), passes under plain `node --test` on Linux, Windows and macOS, for the promotion commit. The evidence is the CI run on each operating system bound to that commit SHA. No Observer report, no revision field, and no dependency on TESTS or its CHG9. A Case that ran and failed is RED. Missing, invalid or wrong-commit evidence (no run, a run for another commit, a missing operating system, a run that did not execute the Cases) is UNKNOWN, never GREEN.
**Because:** HOSTS owns the operating system boundary, so its own evidence must work with nothing but HOSTS itself. The 77a48f7f runs show 25 GREEN, 13 UNKNOWN (exactly the release blocks) and 0 RED on each OS.
**Need (not a solution):** Engineering plans the workflow that runs the HOSTS Cases per operating system and binds each run to the commit.
**Case:** none changes until it is RED. TC23 stays UNKNOWN until its DO.

## Amendment 2 - BLK4 and BLK15 no longer point at HOSTS

**Change:** the texts of BLK4 and BLK15. No Case, guid or debt entry changes.
**From:** BLK15 says the registry is read "through `kaal-hosts destination read`", with the role "PACKAGES with HOSTS (destination read, CHG6)". CHG17 removed destination reading from HOSTS, so the block names a command that does not exist. BLK4 says HOSTS "has never been through Pick or Pack", which is no longer true.
**To:** BLK15 needs the registry to hold the version, the integrity and the dist-tag that the receipt of Pack states, as observed by Confirm (PACKAGES), with the role PACKAGES alone and no command named. BLK4's evidence today states that HOSTS has been through a real Pick and Pack on Node 24: the installed `kaal-hosts verify self` passes (CHG16 DO #4400), which is local evidence and not an Observer report, so the block stays UNKNOWN.
**Because:** a block is a need, not a solution, and it must not name something HOSTS no longer offers. HOSTS does not read destinations (CHG17); the need belongs to PACKAGES' Confirm. The CPO asked for these references to be resolved before rc.0.
**Case:** none changes. TC26 and TC37 read supplier Case guids from an Observer report and stay UNKNOWN until a report exists.

## Amendment 3 - BLK1 reads the rows of the final KAAL hosts workflow

**Change:** BLK1 (TC23) and the text of BLK1. Agreed with Engineering (CHG25, #4401, #4409) and Kai.
**From:** BLK1 means the HOSTS Cases pass under plain `node --test` on Linux, Windows and macOS, read from one check per operating system named `verify OS (Linux|Windows|macOS)` (CHG21). In the final workflow those names mean something else: `verify OS (<host>)` installs the one prepared tarball, whose digest the workflow compares with the one `prepare hosts` made, and runs its self test for the abstraction `os` on that host. The full package test on source is the separate row `verify hosts` (Linux only), and the GitHub logic against the local fake is `verify GitHub (fake)` (Linux only, installed). TC23 reads only the three OS rows, so it would pass without the full test and without the GitHub row.
**To:** BLK1 is met when, for the promotion commit, the latest run of each of these five rows completed and succeeded: `verify hosts`, `verify GitHub (fake)`, `verify OS (Linux)`, `verify OS (Windows)` and `verify OS (macOS)`. A missing row, a row of another commit, a row that did not finish or an entry that is malformed is UNKNOWN. The rows prove positive evidence (the workflow requires the TAP summary and every test passing, and for the installed rows the digest of the tarball). TC23 reads the rows; the digest comparison stays in the workflow.
**Because:** HOSTS keeps its three-operating-system evidence with nothing but HOSTS, and now of the artifact that would be published, not only of the source. What this narrows is stated here and not hidden: the full package test runs on Linux only, and the three operating systems run the SHIPPED Cases labelled `os`: TC14 (running a command), TC17 (host facts) and TC42 (workspace paths and links). T1 (REQ1, Node 24 or later) also carries the label but is not shipped, so it runs only in `verify hosts` on Linux. TC56 enforces that an operating-system Case carries the label; it does not establish that the Case is shipped or executed on each operating system, and this amendment does not claim it. The GitHub Cases, the declarations Cases (TC2, TC3, TC6) and the repository Cases do not touch the operating system and run on Linux. What runs on Windows and macOS for rc.0 is exactly TC14, TC17 and TC42 against the installed artifact; everything else, the Node-version Case T1 included, runs on Linux only until the scheduled full sweep exists. This limitation stays explicit and is not a claim of full cross-platform coverage. The reduced layout is Kai's decision (2026-12-08): the full suite is not run on all three operating systems per pull request; some of it may run on a schedule (the operating station) and a full three-operating-system sweep may be added later. That is not part of this amendment and has no Case now.
**Need (not a solution):** none new. Engineering's CHG25 WIRE installs the workflow.
**Case:** TC23 and `os-runs.ts` change: a required row list of the five names and the same latest-run-per-commit judgement. Written RED first in the DO; no other Case changes. TC23 stays UNKNOWN until the DO and the runs.

## Amendment 4 - `verify hosts` runs the package test without the release blocks, and says so

**Change:** a package script `test:source` and BLK1's evidence. Agreed with Kai (2026-12-08: option 1, verbose) and in principle with Engineering (CHG25 and its follow-up). A temporary bridge, not a standard.
**From:** the row `verify hosts` (Engineering CHG25) runs `npm test` and fails on any skipped test. The release blocks of this Change (BLK1, BLK4 to BLK15) are UNKNOWN by design until their evidence exists, so they are skipped: 13 skips, and `verify hosts` is red on every head. TC23 requires that row, so BLK1 can never be GREEN. `test` stays plain `node --test` (TC50).
**To:** `package.json` gains `test:source`, which runs `02-changes/CHG9/blocks/test-source.ts` and nothing silently hidden:
- It runs the package test with `--test-skip-pattern='^BLK[0-9]+:'` and prints that run's TAP output as it is, so its summary (`# tests`, `# pass`, `# fail`, `# cancelled`, `# skipped`, `# todo`) is the strict evidence the workflow already reads. Any skip, todo or cancel outside the release blocks is still a failure.
- It then runs only the release-block tests (`--test-name-pattern='^BLK[0-9]+:'`) and reports each one by id and title: a skipped one as excluded with the reason "release block, judged at promotion through TC23" (and the Case's own UNKNOWN reason), the count excluded, and a passed one as passed. A release block that FAILS fails the script. A release block can never be hidden by the exclusion.
- Its last output line is one JSON line `HOSTS-TEST-SOURCE {"outcome":"PASS|FAIL|UNKNOWN","tests":n,"pass":n,"fail":n,"cancelled":n,"skipped":n,"todo":n,"excluded":[{"id":"BLK1","title":"...","reason":"..."}]}`, so Engineering's summary and result can show the same list. Exit 0 PASS, 1 FAIL, 2 UNKNOWN (no summary, no tests, or an unknown skip).
The script and its Case live in this Change and die with it. Not shipped.
**Because:** `verify hosts` must be able to be green while the release blocks are honestly UNKNOWN, and the exclusion must never be silent. Release blocks as a concept belong to PLANS (kaal-plans); until it defines them, this is a bridge. Backlog for PLANS: define release blocks (UNKNOWN until evidence, judged at promotion) so no package needs its own exclusion.
**Need (not a solution):** Engineering amends its workflow (CHG26) so `verify hosts` runs `npm run test:source` and shows `excluded` in its summary; that is a WIRE with Kai's go. HOSTS names no row and no workflow.
**Case:** a new change Case (TC58) pins the script name, the skip pattern, that every release block appears in the output with id, title and reason and the count, that a failing release block fails the script, and the JSON line. RED first in the DO. TC50 (`test` stays plain) and TC23 are unchanged.

## Scope

PLAN only. Not here: CHG8 (the parked Publisher), any WIRE, tag, ruleset or publication. The Owner's go for the first publication stays his own.
