---
id: CHG13
guid: 7f173262-a1e2-446f-bfe1-dec7e073a142
---

# PLAN - RH1, the repeatable portfolio rehearsal of the new-generation packages

## Why

A fresh agent's use of the whole portfolio is evidence nothing else gives: whether a package, with or without its Skill, lets an unfamiliar agent do the work it exists for. The dry run 261207-01 (Antigravity, independent) showed that the design is worth repeating and where it is weak: Arm B removed the Skills together with the executables that live inside them (a design artifact, not a finding about the packages), nothing pinned the snapshot, the artifact or the agent tightly enough to compare two runs, and the coverage of packages that are not yet on main was implicit. The Owner agrees provisionally to place portfolio evaluations under `engineering/20-learnings/rehearsals/` (CPO → CTO handover 12-07); Engineering content lives under `engineering/.kaal/`, so the home is `engineering/.kaal/20-learnings/rehearsals/RH1/` unless the Owner wants the shorter path.

## From

No portfolio rehearsal is defined. Only package-level rehearsals exist (`packages/<package>/20-learnings/rehearsals/RH<n>`), each on its own package's targets. The dry run's report, results and raw evidence live on the executing side and are not imported here.

## To

The DO of this Change adds **RH1**, the definition only: `engineering/.kaal/20-learnings/rehearsals/RH1/RH1.md` and `evals.json` in the agentskills.io form of the package rehearsals (LEARNS owns the RH kind, GUIDES the eval-definition standard; Engineering is the consumer and writes into no other capability's folder). It defines:

1. **Tasks.** Six stable tasks T1 to T6, each a prompt, the capability and the REQ guids it exercises, and deterministic grading criteria (checks on the workspace and on the agent's report, with the points per check and the maximum per task): T1 command contract (SHARES), T2 set up an empty consumer (BOOTS), T3 classify Cases (TESTS), T4 lay out a Change (CHANGES), T5 find the licence policy (GUIDES), T6 follow the ship checklist (PACKAGES). A task is changed only by a new definition version; scores of different versions are not compared.
2. **Arms.** A: the plain workspace, no KAAL. B: the packages installed, **every executable at its package path and working**, with the guidance withheld (no `SKILL.md`, no `references/`, no `AGENTS.md` pointer). C: as B with the Skills and the pointing `AGENTS.md`. Arm B withholds guidance, never capability: a run whose arm B cannot execute a package's command is invalid for that cell and is recorded UNKNOWN, not scored against the package.
3. **Snapshot pinning.** One source revision per run: the commit of `main`, recorded in full. Packages that are on a collector and not on main are listed separately with branch and tip commit; they are packed from that tip and scored in their own block, never mixed with main. A package with no manifest on the snapshot is UNKNOWN for the run.
4. **Artifact identity.** For every package: tarball sha256, digest of its shipped Skill, the version, and the digest of the PACKAGES tool and the Node and npm versions that produced it. Tarballs stay outside the repository.
5. **Agent identity.** The model and runtime the executing party reports, the settings, the tools offered, one fresh session per cell, scrubbed environment (empty home, no credential). The definition names no model; a different model is a recorded fact, not a deviation.
6. **Evidence retention.** Per cell: the prompt, the digest of the full transcript, the agent's report, the digest of the workspace after, and the score. The raw transcripts stay with the executing party and are listed by digest. The run record (identities, scores, measurements, UNKNOWNs) is committed under `runs/<runId>/` only after the CPO has assessed the run; no raw evidence is ever committed.
7. **Comparable measurements.** Points per task and arm and the maximum, UNKNOWN count, and the cost the runtime reports (duration, tool calls, tokens where given). N=1 per cell is exploratory and is labelled so; a difference between arms is the result, including none.
8. **Coverage.** All new-generation packages, public and private, from the packages that declare themselves KAAL packages (`kaal-packages list`, PACKAGES CHG17) once it is on main and from the folders with a manifest until then; each is marked main, collector (with tip) or UNKNOWN. Packages without a task of their own are still packed and recorded.
9. **Independence.** The executing party is independent of the authors of the packages and of the definition; the CPO's assessment is separate from the run. Engineering supplies the definition and records, runs nothing, and this Change contains no runner. No run happens before the Owner approves the definition.

## Because

The same definition, snapshot-pinned and identity-recorded, lets two runs be compared and lets a package be blamed only for what it does. Separating guidance from capability in Arm B removes the confound of the dry run. Keeping raw evidence out of the repository keeps the repository to definitions and assessed records.

## Cases

[TC30](gaps/GAP1-no-portfolio-rehearsal-definition.case.test.ts) verifies [GAP1](gaps/GAP1-no-portfolio-rehearsal-definition.md). RED today: the definition does not exist.

## Out of scope

Any run (the first formal execution follows the Owner's approval of the definition), a runner or scrub script, importing anything from run 261207-01, routing its findings to the capabilities, the arms' package-level rehearsals (RH2 of BOOTS and the others), and any WIRE or ruleset change.
