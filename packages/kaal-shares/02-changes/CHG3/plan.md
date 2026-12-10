# PLAN - kaal-shares CHG3: an external eval of SHARES and of its consumers

## Why

CHG2 gives SHARES a Skill and one internal rehearsal (Skill-only arm, run by the thread that builds the package). That cannot show whether the Skill makes agents more reliable than no Skill, and it cannot show how the other packages use SHARES. The Owner wants both answered by another agent, pointed at the exact packed tarballs, with findings only.

## What

Two new requirements, both without new runtime capability or dependency. REQ1 to REQ9 and NFR1 are unchanged.

- [REQ10](../../11-requirements/REQ10.md): the Skill's `evals/` carries the external eval definition. **Arms:** the four existing evals (PASS, FAIL, UNKNOWN, ERROR) run as P (Cases only), A (agent without the Skill) and B (agent with the Skill), scored on SHARES' own targets, against the exact packed tarball. **Conformance check:** an agent with the Skill judges one subject package at a time on five checks (every command prints one `kaal-shares/result@1` that passes `kaal-shares check`; exit code matches the outcome; help comes through SHARES; the package references SHARES and restates neither vocabulary nor mappings; the bundled SHARES dependency is the verified tarball). One finding per subject, UNKNOWN where not observable. Findings are a signal, not a gate: no threshold, nothing blocks.
- [REQ11](../../11-requirements/REQ11.md): a run spec in `20-learnings/rehearsals/RH<n>/run-spec.json` commissions a run with an explicit allow-list of packed tarballs (npm name, exact version, SHA-256 digest): BOOTS, SHARES, HOSTS, PACKAGES, TESTS, CONTROLS, GUARDS, REVIEWS, PLANS, CHANGES, LEARNS, GUIDES, public and private alike. The agent installs only those into a fresh consumer and never scans the repository, so legacy packages (kaal-hosting, kaal-testing, kaal-guard, legacy kaal-controls and kaal-controls.old, core, foundation and the rest) are never run. Anything outside the list is reported, never run; inside it commands are discovered through each package's `bin` and help. A package not packed or not pinned is UNKNOWN. Results are never shipped; each run records the definition digest, the Skill digest and the tarball digests under `runs/<YYMMDD-NN>/run.json`.

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP11](gaps/GAP11-external-eval-definition.md) | No arms comparison and no consumer conformance check. | The Skill ships the external eval definition (REQ10). | TC411 (change), TC311 (target) |
| [GAP12](gaps/GAP12-run-spec.md) | No record of which tarballs an external run may touch. | A run spec with allow-list and scope rules (REQ11). | TC412 (change), TC312 (target) |

| Block | Need | Case |
|---|---|---|
| [BLK1](blocks/BLK1-skill-and-eval-on-main.md) | The built package carries the Skill and `evals/` (CHG2 on main). | TC413 |

All Cases are RED today. They read the built Skill's `evals/` and the repository's run spec only (observation, never wording) and reach no other package. SHARES verifies nothing of its consumers: the conformance check is the eval's job, run externally.

## Running it (for the external agent)

The DO PR carries everything an external agent needs: the definition (`evals/` of the Skill), the run spec with written `instructions`, and the allow-list. The agent works only from the PR: (1) fetch each allow-listed tarball and verify its SHA-256 against the spec, UNKNOWN if absent or mismatched; (2) install only those into a fresh empty consumer, no repository scan; (3) run the arms P, A, B on the four evals against the SHARES tarball; (4) for each other allow-listed package, discover commands through `bin` and help, apply the five checks with the Skill, and write one finding per package; (5) record `runs/<YYMMDD-NN>/run.json` with the digests; list anything seen outside the allow-list as reported, not run. Findings are for Kai to work afterwards.

## Where

`packages/kaal-shares`. The DO adds the definition file to `13-source/skills/kaal-shares/evals/` (marked `external`, beside `evals.json`) and the run spec and `RH<n>.md` under `20-learnings/rehearsals/`, and updates `14-operations/release-readiness.md`. It does not run the eval: runs are commissioned externally, by another agent pointed at the DO PR, and their results come back as `run.json` records.

## Dependencies and risks

- BLK1: CHG2 must be on main first. The collector is `kaal/engineering/kaal-shares-chg2`; its promotion is pending. The DO waits for BLK1 GREEN.
- Digests: tarballs are pinned in the run spec when they exist. Until then an entry carries `digest: null` and runs as UNKNOWN (not pinned). Packages not yet packable (for example LEARNS, REVIEWS, GUARDS) stay UNKNOWN. Names of packages not yet on main are confirmed from their own `package.json` when pinned.
- `@kaihacksai/kaal-controls` is also the name of the legacy private package on main. Only the pinned version and digest identify the CONTROLS tarball; the legacy one is never in scope.
- Adding files to the Skill changes its content digest, so the CHG2 rehearsal run (TC310 binds the run to the shipped Skill and definition digests) would stop matching. The DO must re-record RH1 against the revised Skill, or CPO decides TC310's binding by a narrow amendment; this PLAN does not change TC310.

## Out of scope

Running the eval, acting on findings (Kai decides afterwards), any change to other packages' folders, the eval standard (GUIDES), BOOTS registration, WIRE and npm publication. No WIRE is authorized by this PLAN.
