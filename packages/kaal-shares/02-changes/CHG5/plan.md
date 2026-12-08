# PLAN CHG5 - KAAL SHARES release 0.0.1-rc.0

## Intent

SHARES is a foundation: HOSTS, BOOTS and the other capabilities depend on it as a normal npm dependency, so it goes to npmjs first, even as a weak rc.0. This is a **release PLAN** in the form BOOTS CHG9 set: it states on main what SHARES expects before its release and where it stands. It lands with every block still RED or UNKNOWN and holds no implementation. CHG4 and PACKAGES CHG18 stay their own Changes; this PLAN only waits on them and points at their Cases.

## Current and target

Today the answer lives in a prose readiness record, which is not evidence. Target: the answer is derived. Each need is a block, each block has a change-only Case (`verifies: [block guid]`) that reads an Observer report (`kaal-tests/observer@1`) and nothing else. `kaal-tests verify <block Case guid>` shows each block GREEN, RED or UNKNOWN. Missing evidence is UNKNOWN, never GREEN, so a step with no observable evidence shows UNKNOWN and is a finding.

## Content of rc.0

rc.0 is cut after CHG4 is on main: the command and library inside the Skill (`skills/kaal-shares/scripts/`, `libs/`), portable on its own, and the library shipping its type declarations. Publishing main as it is today would give consumers a package that fails strict TypeScript with TS7016 and a layout the Owner already decided to change. Kai may choose otherwise; the blocks then change by a narrow amendment.

## Blocks

Product blocks, needs of the SHARES source before any Pick, observed at the source revision:

- BLK1 SHARES Cases GREEN on main (TC417): the twelve target Cases TC301 to TC312.
- BLK2 CHG4 delivered (TC418): TC313 (executables in the Skill), TC314 (type declarations, proven by a strict TypeScript consumer against the installed package), TC315 (no file handling: `check` reads standard input) TC316 (LASER evals layout: the external eval definition ships in `references/`), TC317 (the shared self-check interface and outcome semantics in help) and TC318 (`interpretRun` tells a failed invocation from a reported result). TC319 (`kaal-shares verify self`, in rc.0 by Kai's decision) and TC320 (`check` becomes `verify result`: a command that tests uses `verify`). Needs PACKAGES CHG18.
- BLK3 Pick and Pack work on main (TC419): PACKAGES TC8, TC2, TC20.
- BLK4 Ship and Confirm work on main (TC420): PACKAGES TC4, TC5, TC22, TC23.
- BLK5 Release tags are immutable (TC421): Engineering TC8 `e23d07a0-94f4-4c91-87ab-a164231e3a0f`.

One block per delivery step of this release (Pick, Pack, independent eval, Owner authorization, Tag, Bind, Publish, Confirm):

- BLK6 Pick (TC422), BLK7 Pack (TC423), BLK8 independent evaluation of the exact artifact (TC424), BLK9 Owner authorization of the exact artifact (TC425), BLK10 release tag at the source commit (TC426), BLK11 bind (TC427), BLK12 publication (TC428), BLK13 Confirm (TC429).

The guid lists are in the Case files; a list that is empty is a finding, not an omission.

## Findings: steps with no observable evidence yet

Carried over from BOOTS CHG9, which owns their resolution paths:

- F1 Pick and Pack leave receipts (`pick.json`, `pack.json`) but no Case reads the receipt of one release.
- F2 An independent evaluation is a `run.json`, but nothing ties it to the digest of the release tarball. Direction (Kai, 12-08, supersedes #4335): SHARES raises the evidence PR and its instructions; the independent evaluator (Antigravity) uses that PR, runs the eval and delivers its results, with no zip or other binary. SHARES commits the delivered results unedited as the run record at `20-learnings/rehearsals/RH<n>/runs/<YYMMDD-NN>/run.json`, carrying the source revision, the digest of the exact tarball, the definition digest and the agent identity as the evaluator states it. The evaluator does not commit its own record. Integrity (Owner confirmed 12-08): the evaluator delivers every result and evidence file with an evidence manifest that lists each file with its sha256 and states the source revision, the exact artifact digest, the definition digest and the evaluator's identity; the evaluator posts the sha256 of that manifest as a comment under its own GitHub identity on the evidence PR; SHARES commits the files and the manifest byte for byte, and each committed file is verified against its manifest digest and the manifest against the comment; any mismatch, any file outside the manifest, or a missing comment makes the record UNKNOWN. Independence rests on the unedited content and the stated identity, not on commit authorship; a record whose content SHARES changed, or without the evaluator's stated identity or the exact digest, is UNKNOWN.
- F3 No Case reads the Owner's authorization of this release.
- F4 No Case observes that the release tag exists at the source commit; the observation belongs to the consumer, Engineering.
- F5 Bind and registry Confirm are planned in PACKAGES CHG10 and not on main, so their guids cannot be pinned.
- F6 The manual publication has no Case of its own; Confirm is its evidence.
- F7 The Observer report `kaal-tests/observer@1` has no `subject` (revision and artifact digest); until TESTS adds one, no report binds to a release and every block stays UNKNOWN.

SHARES-specific: TC310 binds the recorded rehearsal (RH1) to the shipped Skill digest, so CHG4's move of the Skill content requires re-recording RH1 in its DO before BLK1 can be GREEN again.

## Semantics

- **UNKNOWN is open.** A block is met only when its Case is GREEN. UNKNOWN and RED leave it open.
- **Evidence is bound to this release.** A report counts only if it states the source revision (`subject.revision`, compared with `SHARES_CHG5_SOURCE_REVISION`) and, for every step from Pack on, the digest of the exact release tarball (`subject.artifact`, compared with `SHARES_CHG5_ARTIFACT_DIGEST`). Pick has no tarball digest and is bound to the revision only.
- **Product blocks and release blocks are different.** BLK1 to BLK5 are product blocks; BLK6 to BLK13 are release blocks. A release block never gates a product block.
- **An independent evaluation having run is not enough for a release gate.** BLK8 is the evaluator's evidence and defines what an acceptable evaluation is (exact digest, complete, every finding classified `release-blocking`, `non-blocking` or `informational`). BLK9 is the Owner's: the authorization for the exact digest and the disposition of every release-blocking finding, resolved in a new artifact or explicitly accepted by the Owner. The two stay distinct: the evaluator never accepts, the Owner never rewrites findings. Missing or unclassified evidence is UNKNOWN.
- **Closing needs every block.** The ACT closes this PLAN only when all thirteen blocks are GREEN.

## Rules

Block Cases run no other Case and import nothing from TESTS, PACKAGES or SHARES. The consumer, Engineering, runs `kaal-tests observe` and passes the report in through `SHARES_CHG5_BLK<n>_REPORT`. The block Cases are UNKNOWN on every checkout without reports.

## Needs from Kai

The exact artifact (name, version and SHA-256 digest) and its authorization, the tag, and the manual publish. The first publication stays manual (rc.0). No authorization is given by this PLAN.

## Scope

PLAN only, small, on its own collector. Not here: CHG4 and its DO, PACKAGES CHG18 and CHG10, any WIRE, any publication. The readiness record `14-operations/release-readiness.md` becomes a pointer to this PLAN.

## Status

Every block is open.
