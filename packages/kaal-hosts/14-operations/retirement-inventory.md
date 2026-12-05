# HOSTS migration: retirement inventory

A living record, prepared and not run. Nothing here is authorized: each step needs Kai's separate go, and nothing retires before the evidence that replaces it is GREEN on Linux, Windows and macOS. It follows the Owner's path (2026-12-05): promote Engineering CHG4, WIRE the three-OS HOSTS workflow, establish GREEN HOSTS evidence on all three, retire what that supersedes, promote HOSTS. HOSTS owns what must be verified, TESTS provides the evidence, Engineering wires and governs it. Kai's aim for the retirement is to save the compute of the old three-OS runs.

## What replaces the old setup

- The workflow `kaal-tests-hosts.yml` (Engineering, WIRE 3): one named check per OS that runs HOSTS' own Cases and keeps each Observer report. It is the evidence of need N3 of CHG5 and of need N1 of CHG2.
- HOSTS' own Cases, run on every OS: TC14 (`runCommand` and `kaal-hosts run`), TC17 (host facts), TC11 (the SHARES contract), TC7 and TC8 (authentication and tag creation, against a fake GitHub), TC2, TC3 and TC6.

HOSTS replaces only what is about the operating system boundary. It does not replace the rest of legacy Hosting, which is not about an OS.

## A. CI jobs in `.github/workflows/ci.yml` (Engineering; each a WIRE)

| Legacy job and checks | Runs | What it verifies | Replacement | Retires when |
| --- | --- | --- | --- | --- |
| `hosting`: Hosting (Linux), Hosting (Windows), Hosting (macOS) | 3 runners, `kaal-guard run --check Hosting` | the whole legacy `kaal-hosting` package on each OS | HOSTS' three-OS workflow for the OS boundary (group B1). The rest of the package is OS-neutral and needs one Linux run, not three (group B2) | the three-OS HOSTS evidence is GREEN, and B2 has its single Linux run |
| `acceptance`: Acceptance (Windows), Acceptance (macOS) | 2 runners | Guard's acceptance on two OSes | not HOSTS to decide. GUARDS' own per-OS evidence (same pattern as N3) | GUARDS, or Kai, decides |
| `guard-hosts`: Guard (Windows), Guard (macOS) | 2 runners | Guard's tests; they build the legacy Hosting workspace | the same: GUARDS' own per-OS evidence | GUARDS, or Kai, decides |

The seven OS runs per pull request are where the compute goes. `hosting` is the one HOSTS' evidence supersedes. `acceptance` and `guard-hosts` are named because they ride the same OS lane, but HOSTS' evidence says nothing about Guard, so they are not retired on HOSTS' say-so.

Not OS-specific, so not part of this: the `lane` matrix (Workspaces, Acceptance, Engineering, on ubuntu) and the `guard` job.

## B. Legacy Hosting Cases, `packages/kaal-hosting/04-test/`

Each Case file carries an `os-need` header with a classification. The classification is the basis here, and each file still needs a reviewer's look before it moves.

| Group | Files (count) | OS-specific? | Replacement |
| --- | --- | --- | --- |
| **B1. host-boundary** | 10: `boundary`, `boundary-check`, `portability`, `process-facility`, `directory-listing` (plan), `attribution-branches`, `defects`, `directory-listing` (publisher), `package-check/hosting`, `package-check/requirements` | yes: they test platform coupling, host facts, processes without a shell, directory entries | REQ8 and TC17 for the host facts, TC14 for running a command line. `portability`, `boundary` and `boundary-check` are the audit of "no other capability names an OS": they move only with a HOSTS Case of their own, or are dropped by an explicit decision. They are not replaced by TC14 or TC17 alone. |
| **B2. in-memory** | 25 (App facts, pull-request reads and raises, tokens, reviews, checks, manifests, call counter, list options) | no | none yet. They test the legacy GitHub App and pull-request adapter that AID and PUSH still use. They stay, on one Linux run, until that functionality is migrated into HOSTS. |
| **B3. text-scan** | 12 | no | none yet. Source and documentation checks of the legacy package, one run. |
| **B4. fresh-install** | 3 (`release`, `dependency-successors`, `prepared-release`) | to check: they install a package | to check which OS they need, then PACKAGES' Pick, Pack and Confirm. |

The consequence for retirement: only the OS **runners** of `hosting` retire first. The legacy Cases themselves stay, once, on Linux, until their functionality moves. Dropping the `hosting` job without a Linux run for B2 to B4 would drop their coverage silently, which is not acceptable.

## C. What pins the old checks (retired in the same step, or the step is blocked)

1. **Rulesets 24952357 (old integration) and 24951062 (old promotion)** require `Hosting (Linux)`, `Hosting (Windows)`, `Hosting (macOS)`, `Acceptance` and, in the first, `Guard (macOS)` and `Guard (Windows)`. The ruleset must drop a context before the job goes, or the required check can never report (Engineering's `ruleset-retire/RETIRE.md`). Ruleset changes need Kai's go.
2. **`engineering/guard/acceptance/fixtures/check-identities.json`** pins the `Hosting (...)` check names and the three-OS matrix lines of `ci.yml` ("each line must still be present after migration"), and the `Guard Acceptance Boundary` workflow keeps that boundary fixed. Removing the job means a Change of Guard's acceptance boundary, in its own Change. This is not HOSTS' to edit: it is a need on GUARDS/Engineering, and it may block step 2 below.
3. `engineering/release-management/00-changes/C34-ruleset-set-1/baseline-old.json` is history. It stays as a record.

## D. Scripts and lanes

| Item | Replacement | Retires when |
| --- | --- | --- |
| `test:hosting`, `test:hosting:evidence` in the root `package.json`, and `engineering/lanes/hosting.mjs` | the HOSTS workflow, plus one Linux run for B2 to B4 | the `hosting` job has gone |
| the Hosting lane in `engineering/lanes/evidence.mjs` and `plan.json` | the same | the same |

## E. What does not retire on this path

- **The package `packages/kaal-hosting` itself.** Nine packages still depend on it (`kaal-change`, `kaal-core`, `kaal-engineer-skill`, `kaal-defect`, `kaal-guard`, `kaal-graph`, `kaal-release`, `kaal-review`, `kaal-testing`), and `controls-act.yml` and `codeql.yml` build it. It goes only after the AID and PUSH migration, which is a later Change.
- **The AID and PUSH functionality** of legacy Hosting (GitHub Apps, pull requests): deferred.
- **`packages/kaal-hosts/00-changes/C1-node-runtime`**, the compatibility entry for the old lane, retires with it.

## Order, each step with Kai's separate go

1. Engineering CHG4 is promoted (#4106), then WIRE 3 installs the three-OS workflow (Engineering).
2. GREEN HOSTS evidence on Linux, Windows and macOS, kept with the pull request. Check TC17's missing-`mkfifo` assumption against the real Windows run first (CPO).
3. A Linux-only run for B2 to B4 exists, so no coverage is lost.
4. Ruleset edit: drop the required `Hosting (...)` contexts (Kai's agent, `RETIRE.md`). The Guard and Acceptance contexts wait for GUARDS.
5. `.github` WIRE: remove the `hosting` job. This needs the `check-identities.json` Change of step C2 first or alongside.
6. Remove `test:hosting*` and the Hosting lane.
7. Promote HOSTS, which unblocks GUARDS.

Open for GUARDS and Engineering: whether `acceptance` and `guard-hosts` retire too, and on what evidence.
