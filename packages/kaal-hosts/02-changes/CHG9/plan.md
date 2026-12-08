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

## Amendment 4 - `verify hosts` runs the package test without the release blocks, and says which it left out

**Change:** two package scripts, `test:source` and `test:excluded`, and BLK1's evidence. Agreed with Kai (2026-12-08: the package declares the exclusion, and it is verbose) and with Engineering (CHG26 amendment #4420, which runs both). A temporary bridge, not a standard.
**From:** the row `verify hosts` (Engineering CHG25) runs `npm test` and fails on any skipped test. The release blocks of this Change (BLK1, BLK4 to BLK15) are UNKNOWN by design until their evidence exists, so they are skipped: 13 skips, and `verify hosts` is red on every head. TC23 requires that row, so BLK1 can never be GREEN. `test` stays plain `node --test` (TC50).
**To:** `package.json` gains two scripts, both implemented in this Change (`02-changes/CHG9/blocks/`) and not shipped:
- `test:source` is the package test with the release-block tests skipped by name (`--test-skip-pattern='^BLK[0-9]+:'`). Its TAP summary is the strict evidence the workflow reads: any skip, todo or cancel outside the release blocks is still a failure.
- `test:excluded` prints, as one JSON array on standard output, every Case that `test:source` leaves out: `[{"id":"BLK1","title":"...","reason":"release block, judged at promotion through TC23"}]`, and the Case's own outcome as a further field. Anything else it prints goes to standard error. It exits 0 when every excluded Case ran and was skipped (UNKNOWN) or passed, 1 when an excluded Case FAILED (so a failing release block cannot hide behind the exclusion), and 2 when it cannot tell (no result, unreadable output).
- The workflow runs both and lists every excluded Case and the count in its summary. If `test:excluded` is missing or unreadable, the row is UNKNOWN. HOSTS names no row and no workflow.
**Because:** `verify hosts` must be able to be green while the release blocks are honestly UNKNOWN, and the exclusion must never be silent or able to hide a failure. Release blocks as a concept belong to PLANS (kaal-plans); until it defines them this is a bridge. Backlog for PLANS: define release blocks (UNKNOWN until evidence, judged at promotion) so no package needs its own exclusion; this script and its Case die with CHG9.
**Need (not a solution):** Engineering's workflow runs `test:source` and `test:excluded` (CHG26 amendment, then a WIRE with Kai's go).
**Case:** a new change Case (TC58) pins: the two script names; `test` stays plain; that every Case skipped by the full `npm test` run appears in the `test:excluded` list (nothing is skipped and unlisted); that the list holds only `BLK<n>:` Cases, each with id, title and the reason; that an excluded Case that fails makes `test:excluded` exit 1; and the JSON shape. RED first in the DO. TC50 and TC23 are unchanged.

## Amendment 5 - the Cases of the Changes run in their own row, by folder, and `test:excluded` goes

**Change:** the scripts of Amendment 4. Kai (2026-12-08): replace the list of excluded Cases by a split of the package test by folder. Engineering raises its matching CHG26 amendment.
**From:** Amendment 4 has `test:source` skip the `BLK<n>:` tests by name, and `test:excluded` list them. It leaves the change Cases of the gaps of finished Changes in the strict row, and it names the release blocks by a Case-name pattern.
**To:** two scripts, both implemented in this Change (`02-changes/CHG9/blocks/`) and not shipped; `test:excluded`, `release-blocks.ts` and its pattern are removed:
- `test:source` runs every test file of the package except those under a `gaps` or a `blocks` folder (the Cases of the Changes). It passes the node runner's arguments on, so its TAP summary is the strict evidence: any skip, todo or cancel in what it runs is still a failure. It is never silent: it prints on standard error the count and the path of each file it left out and says that `test:changes` runs them.
- `test:changes` runs exactly the test files under a `gaps` or a `blocks` folder, with the same runner and arguments, and exits with the runner's status. It is run in its own, non-required row, so a planned-RED gap Case or a release block that is UNKNOWN shows there and not in the strict row. Its output says which folders it ran.
- Together they are the whole package test: every test file runs in exactly one of the two. `test` stays plain `node --test` (TC50).
**Because:** the release blocks, and the Cases of Changes that are still open, are not the evidence that HOSTS works; they are the Changes' own evidence and are judged at promotion (TC23 for BLK1). A split by folder names no Case and no Case name, it hides nothing, and nothing falls outside both. The row that holds the Changes' Cases is visible but not required. Release blocks as a concept belong to PLANS (kaal-plans); this is a bridge, and these scripts and their Case die with CHG9. Backlog for PLANS: define release blocks.
**Need (not a solution):** Engineering's workflow runs `test:source` in the strict `verify hosts` row and `test:changes` in a `verify hosts changes` row that is not required (CHG26 amendment 3, then a WIRE with Kai's go). HOSTS names no row.
**Case:** TC58 changes (RED first in the DO): it pins the two script names and that `test` stays plain; that `test:source` leaves out exactly the files under `gaps` and `blocks` and says so; that `test:changes` runs exactly those; that the two together cover every test file once (a fixture package); that a plain skip in `test:source` still counts; and that a failing Case under `blocks` fails `test:changes` and not `test:source`. The Case-name assertions of Amendment 4 go.

## Amendment 6 - the Cases of the Changes split in two: gaps and release blocks

**Change:** the scripts of Amendment 5. Kai (2026-12-08) refined the split; Engineering's CHG26 amendment 4 (#4431) runs the three scripts in three rows.
**From:** Amendment 5 has `test:changes` run the files under `gaps` and `blocks` together, so a planned-RED gap Case and a release block that is UNKNOWN share one row and one report.
**To:** three scripts, all in this Change (`02-changes/CHG9/blocks/`) and not shipped: `test:source` is unchanged (every test file except those under `gaps` or `blocks`); `test:changes` runs only the files under a `gaps` folder (the gap Cases); and `test:releases` runs only the files under a `blocks` folder (the release blocks). All three pass runner arguments on (for example `--test-reporter=junit`, whose report names each Case with its file path), exit with the runner's status, exit 2 when discovery is incomplete (and `test:source` also when it has nothing to run), and say how many files they ran. Every test file the runner discovers is in exactly one of the three; together they run what plain `node --test` runs. A package with no gap, or no release block, says so and exits 0. Folder names are the bridge: later layouts (`03-changes/CHGnn`, `02-releases/<semver>`) change only the folder test, in one place.
**Because:** a gap Case that is RED by plan and a release block that is UNKNOWN by design are different evidence, read by different people at different times, and each should show in its own row. The split still names no Case, hides nothing and leaves nothing outside the three. A bridge, until PLANS defines changes and releases.
**Need (not a solution):** Engineering's rows `planned hosts changes` and `planned hosts releases`, both non-required (CHG26 amendment 4, then a WIRE with Kai's go). HOSTS names no row.
**Case:** TC58 changes (RED first in the DO): `test:changes` runs only the gap files and `test:releases` only the block files; the three together run exactly what plain discovery runs, each test once; a RED gap Case fails only `test:changes`, and a failing or skipped release block shows only in `test:releases`; and runner arguments reach each.

## Amendment 7 - the three scopes are whole folders

**Change:** the folder test of the three scripts of Amendment 6. Kai (2026-12-08): whole folders, not `gaps` and `blocks`; Engineering's CHG26 amendment 5 (#4436) counts the files by the same folders.
**From:** `test:changes` runs the files under a folder named `gaps`, `test:releases` those under a folder named `blocks`, `test:source` the rest. A solution Case in a folder of that name would be taken for a Change's.
**To:** `test:changes` runs every test file under the changes folder of the package, `02-changes/` (and `03-changes/` when the layout moves there); `test:releases` every test file under `02-releases/`; `test:source` every test file outside those folders. The folder is the first path segment relative to the package root. Everything else of Amendment 6 stays: runner arguments pass through, exit with the runner's status, exit 2 when discovery did not finish, an empty scope says so and exits 0, every discovered test file is of exactly one kind. Change Cases and solution Cases are distinct, so no solution Case lives inside a Change folder; today none does, and all 33 test files under `02-changes/` are Cases of Changes. `02-releases/` does not exist yet, so `test:releases` has an empty scope and the 13 release blocks (`02-changes/CHG9/blocks/`) run in `test:changes` until they move; the scripts' output says so.
**Because:** the folder says what a Case is for, so no Case needs to be named, and a solution Case cannot be mistaken for a Change's by the name of a subfolder. A bridge until PLANS defines changes and releases.
**Need (not a solution):** none new; Engineering's workflow counts the same folders.
**Case:** TC58 changes (RED first in the DO): the fixture moves its gap and block files under `02-changes/` and puts a Case in a folder named `gaps` outside it (it stays in `test:source`); `test:releases` has an empty scope today; and a `02-releases/` file runs only in `test:releases`. In this package every discovered file is of exactly one kind, and no solution Case sits under `02-changes/`.

## Scope

PLAN only. Not here: CHG8 (the parked Publisher), any WIRE, tag, ruleset or publication. The Owner's go for the first publication stays his own.
