# HOSTS migration: retirement inventory

A living record, prepared and not run. Nothing here is authorized: each step needs Kai's separate go, and the direction is not blanket authorization for a ruleset change, a WIRE or a publication.

**Principle (Owner and CPO, 2026-12-05): preserve the learning, retire the machinery.** The new capabilities set their own requirements, Cases and governance. Legacy checks are prior art, not binding requirements. So the legacy three-OS CI is unwired early, without waiting for a one-to-one replacement, and its required contexts are removed from the rulesets before the jobs are removed. Retirement is part of the HOSTS migration, and HOSTS keeps driving toward promotion and npmjs. HOSTS owns what must be verified, TESTS provides the evidence, and Engineering wires and governs its use.

Sequence for HOSTS: promote Engineering CHG4, verify TESTS' runtime readiness, install WIRE 3, establish three-OS HOSTS evidence, then promote HOSTS. The unwiring of the legacy CI does not wait for that evidence.

## What HOSTS verifies instead

- The workflow `kaal-tests-hosts.yml` (Engineering, WIRE 3): one named check per OS that runs HOSTS' own Cases and keeps each Observer report. It is the evidence of need N3 of CHG5 and of need N1 of CHG2.
- HOSTS' own Cases, derived from its own purpose: TC14 (`runCommand` and `kaal-hosts run`), TC17 (host facts), TC11 (the SHARES contract), TC7 and TC8 (authentication and tag creation against a fake GitHub), TC2, TC3 and TC6.

No legacy Case is a requirement of HOSTS. Where a legacy Case teaches something HOSTS needs, a new requirement and Case is derived from HOSTS' purpose (section B).

## A. CI jobs in `.github/workflows/ci.yml` (Engineering; each a WIRE)

| Legacy job and checks | Runs | What it verifies | Unwired early? |
| --- | --- | --- | --- |
| `hosting`: Hosting (Linux), Hosting (Windows), Hosting (macOS) | 3 runners, `kaal-guard run --check Hosting` | the whole legacy `kaal-hosting` package on each OS | yes, with no replacement awaited. HOSTS' own three-OS workflow is the evidence for HOSTS from here on |
| `acceptance`: Acceptance (Windows), Acceptance (macOS) | 2 runners | Guard's acceptance on two OSes | yes, the same. GUARDS sets its own evidence when it needs one |
| `guard-hosts`: Guard (Windows), Guard (macOS) | 2 runners | Guard's tests; they build the legacy Hosting workspace | yes, the same |

These seven OS runs per pull request are where the compute goes. Not OS-specific, so not part of this: the `lane` matrix (Workspaces, Acceptance, Engineering, on ubuntu) and the `guard` job.

## B. Legacy Hosting Cases, `packages/kaal-hosting/04-test/`: what they teach

Each Case file carries an `os-need` header with a classification. The learning is kept, and the machinery goes with the job: no Case is carried over because it exists, and no Linux run is kept for them. The coverage they gave is a decision of the Owner, recorded here, not an accident.

| Group | Files | What it teaches | Derived for HOSTS, from its own purpose (candidates, not requirements) |
| --- | --- | --- | --- |
| **B1. host-boundary** (10): `boundary`, `boundary-check`, `portability`, `process-facility`, `directory-listing` (plan and publisher), `attribution-branches`, `defects`, `package-check/hosting`, `package-check/requirements` | an OS boundary needs an audit that no other capability names an OS, host facts established by trial, processes started without a shell, directory entries that differ by OS | already derived: REQ7 and TC14 (command line without a shell), REQ8 and TC17 (host facts by trial). Open: an audit of "no other capability names an OS". It belongs to whoever governs boundaries, and may become a requirement of HOSTS or a Control. |
| **B2. in-memory** (25): App facts, authority, tokens, reviews, checks, manifests, pull-request reads and raises, list options, the call counter, platform failure | how a GitHub App is judged and used: typed platform failures, attribution of what an App did, narrowed tokens, calls counted so cost is asserted by what can be counted | already derived: REQ4 and REQ5 (token narrowed, typed outcomes, one write). Open candidates for the AID and PUSH migration, each from HOSTS' purpose then: attribution of an App's actions, a counted cost of GitHub calls, pull-request reads and raises. |
| **B3. text-scan** (12): allocation, architecture, fixture-ownership, intent, revision, ownership, usage-skill, templates | keeping documents, intent and fixtures consistent with the code | not carried over. The new layout and the capabilities that own checks (TESTS, CONTROLS) cover this in their own way. |
| **B4. fresh-install** (3): `release`, `dependency-successors`, `prepared-release` | installing a package and its dependencies in a clean place | PACKAGES' Pick, Pack and Confirm and the independent trial cover this for HOSTS. |

## C. What pins the old checks (retired in the same step, or the step is blocked)

1. **Rulesets 24952357 (old integration) and 24951062 (old promotion)** require `Hosting (Linux)`, `Hosting (Windows)`, `Hosting (macOS)`, `Acceptance` and, in the first, `Guard (macOS)` and `Guard (Windows)`. The contexts come out of the rulesets first, or a removed job leaves a required check that can never report (Engineering's `ruleset-retire/RETIRE.md`). A ruleset change needs Kai's explicit go.
2. **`engineering/guard/acceptance/fixtures/check-identities.json`** pins the `Hosting (...)` check names and the three-OS matrix lines of `ci.yml` ("each line must still be present after migration"). It is prior art of the old guard, not a requirement of the new setup. If it stands in the way, it retires with the jobs. It is not HOSTS' to edit, so this is a need on GUARDS and Engineering (the `Guard Acceptance Boundary` workflow keeps that boundary fixed, so its change is its own Change into `kaal/guard`).
3. `engineering/release-management/00-changes/C34-ruleset-set-1/baseline-old.json` is history. It stays as a record.

## D. Scripts and lanes

| Item | Retires when |
| --- | --- |
| `test:hosting`, `test:hosting:evidence` in the root `package.json`, and `engineering/lanes/hosting.mjs` | the `hosting` job has gone |
| the Hosting lane in `engineering/lanes/evidence.mjs` and `plan.json` | the same |

## E. What does not retire on this path

- **The package `packages/kaal-hosting` itself.** Nine packages still depend on it (`kaal-change`, `kaal-core`, `kaal-engineer-skill`, `kaal-defect`, `kaal-guard`, `kaal-graph`, `kaal-release`, `kaal-review`, `kaal-testing`), and `controls-act.yml` and `codeql.yml` build it. Its tests may go with the jobs, but the package goes only after the AID and PUSH migration, a later Change.
- **`packages/kaal-hosts/00-changes/C1-node-runtime`**, the compatibility entry for the old lane, retires with the old lane.

## Order, each step with Kai's separate go

1. Ruleset edit: drop the required contexts `Hosting (...)`, `Acceptance` and `Guard (...)` from rulesets 24952357 and 24951062 (Engineering prepares it, Kai's agent applies it).
2. `.github` WIRE: remove the `hosting`, `acceptance` and `guard-hosts` jobs. If `check-identities.json` and its boundary workflow block this, they are retired in the same step as prior art.
3. Remove `test:hosting*`, the Hosting lane and the legacy Hosting tests that no one runs.
4. In parallel, for HOSTS: Engineering CHG4 promotion (#4106), the TESTS runtime check, WIRE 3, GREEN three-OS evidence (check TC17's missing-`mkfifo` assumption against the real Windows run first), then promote HOSTS, which unblocks GUARDS.
