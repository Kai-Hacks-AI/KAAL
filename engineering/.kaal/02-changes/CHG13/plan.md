---
id: CHG13
guid: 7f173262-a1e2-446f-bfe1-dec7e073a142
---

# PLAN - RH1, the repeatable portfolio rehearsal of the new-generation packages

## Why

A fresh agent's use of the whole portfolio is evidence nothing else gives: whether a package, with or without its Skill, lets an unfamiliar agent do the work it exists for. The dry run 261207-01 (Antigravity, independent) showed that the design is worth repeating and where it is weak: Arm B removed the Skills together with the executables that live inside them (a design artifact, not a finding about the packages), nothing pinned the snapshot, the artifact or the agent tightly enough to compare two runs, and the coverage of packages that are not yet on main was implicit. The Owner agrees provisionally to place portfolio evaluations under `engineering/20-learnings/rehearsals/` (CPO → CTO handover 12-07); the Owner keeps that placement (CPO handover 12-07), so the home is `engineering/20-learnings/rehearsals/RH1/`.

## From

No portfolio rehearsal is defined. Only package-level rehearsals exist (`packages/<package>/20-learnings/rehearsals/RH<n>`), each on its own package's targets. The dry run's report, results and raw evidence live on the executing side and are not imported here.

## To

The DO of this Change adds **RH1**, the definition only: `engineering/20-learnings/rehearsals/RH1/RH1.md` and `evals.json` (the scenario, arms, identities, retention, measurements) and the shared `engineering/20-learnings/rehearsals/coverage.json` in the agentskills.io form of the package rehearsals (LEARNS owns the RH kind, GUIDES the eval-definition standard; Engineering is the consumer and writes into no other capability's folder). It defines:

0. **Purpose and shape.** A portfolio rehearsal evaluates packages against each other: each one involves at least two packages, in realistic agent work. A single package's own evaluation belongs to that package (`packages/<package>/20-learnings/rehearsals/`). Every independently repeatable scenario is its own `RH<n>` folder under `engineering/20-learnings/rehearsals/`, with its own definition, versioned and compared only with itself. **RH1 is the flagship Full KAAL scenario: all packages in play.** It is not the framework. Further rehearsals (RH2, RH3, ...) exercise meaningful subsets and are added by their own Changes; this Change defines RH1 and the standing coverage matrix they all feed. The objective across rehearsals is portfolio-wide interaction coverage: every package against every other package, standalone value inside a combination and the interactions between them. No run needs to cover everything, and no rehearsal is the whole benchmark.
1. **Scenario.** RH1 is one versioned scenario: an id and version, the packages in play (all new-generation packages), the interactions it exercises (pairs of packages and what passes between them), the stages of the work, each with a realistic prompt, the REQ guids it targets and deterministic grading criteria (checks on the workspace and the report, points per check, maximum). The six tasks of the dry run (SHARES command contract, BOOTS setup, TESTS classification, CHANGES layout, GUIDES licence policy, PACKAGES ship checklist) seed its first stages and do not constrain it. A scenario is changed only by a new version, and scores are compared only within one scenario version.
1b. **Coverage matrix.** `engineering/20-learnings/rehearsals/coverage.json`, shared by all rehearsals, lists the packages and every pair of packages and gives each package and pair one of three states: `untested` (no rehearsal or no run has exercised it), `not-applicable` (a rationale is mandatory) or `observed` (the rehearsal, scenario version and run that observed it). Each new rehearsal updates which cells it exercises, and a run adds observations only once the CPO has assessed it. RH1 exercises every package and every pair, so each starts `untested` here and becomes `observed` through assessed runs.
2. **Arms.** A: the plain workspace, no KAAL. B: the packages installed, **every executable at its package path and working**, with the guidance withheld (no `SKILL.md`, no `references/`, no `AGENTS.md` pointer). C: as B with the Skills and the pointing `AGENTS.md`. Arm B withholds guidance, never capability: a run whose arm B cannot execute a package's command is invalid for that cell and is recorded UNKNOWN, not scored against the package.
3. **Snapshot pinning.** One source revision per run: the commit of `main`, recorded in full. Packages that are on a collector and not on main are listed separately with branch and tip commit; they are packed from that tip and scored in their own block, never mixed with main. A package with no manifest on the snapshot is UNKNOWN for the run.
4. **Artifact identity.** For every package: tarball sha256, digest of its shipped Skill, the version, and the digest of the PACKAGES tool and the Node and npm versions that produced it. Tarballs stay outside the repository.
5. **Agent identity.** The model and runtime the executing party reports, the settings, the tools offered, one fresh session per cell, scrubbed environment (empty home, no credential). The definition names no model; a different model is a recorded fact, not a deviation.
6. **Evidence retention.** Per cell (scenario version and arm): the prompt, the digest of the full transcript, the agent's report, the digest of the workspace after, and the score. The raw transcripts stay with the executing party and are listed by digest. The run record (identities, scores, measurements, UNKNOWNs) is committed under `runs/<runId>/` only after the CPO has assessed the run; no raw evidence is ever committed.
7. **Comparable measurements.** Points per scenario version and arm and the maximum, UNKNOWN count, and the cost the runtime reports (duration, tool calls, tokens where given). N=1 per cell is exploratory and is labelled so; a difference between arms is the result, including none.
8. **Portfolio.** The matrix covers all new-generation packages, public and private, from the packages that declare themselves KAAL packages (`kaal-packages list`, PACKAGES CHG17) once it is on main and from the folders with a manifest until then; each is marked main, collector (with tip) or UNKNOWN. 
9. **Independence.** The executing party is independent of the authors of the packages and of the definition; the CPO's assessment is separate from the run. Engineering supplies the definition and records, runs nothing, and this Change contains no runner. No run happens before the Owner approves the definition.

## Because

The same scenario version, snapshot-pinned and identity-recorded, lets two runs be compared and lets a package be blamed only for what it does. Separating guidance from capability in Arm B removes the confound of the dry run. Keeping raw evidence out of the repository keeps the repository to definitions and assessed records.

## Cases

[TC30](gaps/GAP1-no-portfolio-rehearsal-definition.case.test.ts) verifies [GAP1](gaps/GAP1-no-portfolio-rehearsal-definition.md). RED today: the definition does not exist. It asserts the shape: RH1 is one versioned scenario with all packages in play and its interactions, the shared coverage matrix has its three states and a cell for every package and pair, and the arms, identities and retention are defined.

## Out of scope

Any run (the first formal execution follows the Owner's approval of the definition), a runner or scrub script, importing anything from run 261207-01, routing its findings to the capabilities, further portfolio rehearsals RH2 and later (their own Changes), the package-level rehearsals (each package's own), and any WIRE or ruleset change.
