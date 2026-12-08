# PLAN - kaal-shares CHG2: an Agent Skill beside the library

## Why

The Owner decided SHARES needs an Agent Skill before rc.0. CHG1 delivered the contract, the library and `kaal-shares`, and left the Skill out of scope ("a Skill follows if consumers need it"). Consumers (CONTROLS, GUARDS, TESTS, REVIEWS, HOSTS, PACKAGES) now need to make their commands speak the contract, and an agent doing that should be guided by the package itself, by reference, instead of reading source or copying the vocabulary into each consumer.

## What

One new requirement, [REQ8](../../11-requirements/REQ8.md): the built package carries a self-contained LASER Skill `kaal-shares` at `skills/kaal-shares/SKILL.md`. It tells an agent which library functions to call, how to check a command with `kaal-shares check`, and that `kaal-shares help` is the authoritative statement of the vocabulary and exit codes, so consumers reference SHARES and never restate it. Everything the Skill names must exist in the built package (functions exported, subcommands running, links resolving inside the Skill folder). It names no other capability and no OS, Git or GitHub mechanism. [REQ9](../../11-requirements/REQ9.md) (CPO amendment, Owner authorized) adds agent effectiveness: structural validity does not show an agent can use the Skill, so the Skill ships a minimal eval definition (an agent makes a sample command conform, for PASS and the negative outcomes FAIL, UNKNOWN and ERROR, each with a checkable assertion) and one agent rehearsal is run and its observed evidence recorded in `20-learnings/rehearsals/RH<n>/runs/<YYMMDD-NN>/run.json`, naming the definition and the exact Skill (version and digest). Narrow CPO amendment: TC310 establishes effectiveness, not just a record. For each of PASS, FAIL, UNKNOWN and ERROR an eval has all assertions observed PASS, and the run's Skill digest and definition digest must equal the actual shipped Skill and `evals/evals.json`, so failed, unobserved or unbound evidence never satisfies readiness. No new runtime capability or dependency. REQ1 to REQ7 and NFR1 are unchanged.

## Current and target

| Gap | Current (main) | Target | Case |
|---|---|---|---|
| [GAP9](gaps/GAP9-agent-skill.md) | No Skill ships; only the library, the command and `AGENTS.md`. | `dist/skills/kaal-shares/SKILL.md` exists, valid and consistent with the library and command (REQ8). | TC409 (change Case), TC309 (target Case) |
| [GAP10](gaps/GAP10-agent-effectiveness.md) | No eval and no evidence that an agent can use the guidance. | Eval definition ships in the Skill; a recorded rehearsal shows observed positive and negative outcomes (REQ9). | TC410 (change Case), TC310 (target Case) |

TC310 reads the shipped definition and the recorded run (observation, never wording). TC309 is the enduring Case beside REQ8 and reaches SHARES only through the built output. TC409 is the change Case beside the gap and dies with CHG2. Both are RED today because no Skill is built. They test what the Skill promises (frontmatter validity, named functions and subcommands exist, links resolve, self-contained, no foreign capability), never its wording.

## Where

`packages/kaal-shares`. The DO adds the Skill source at `13-source/skills/kaal-shares/` (`SKILL.md`, optionally `references/`) and declares it in `package.json` as `kaalBuild.skill` (`name` and `source`, the shape PACKAGES REQ10 defines and C7 delivered). Pick carries it into `dist/skills/kaal-shares/`, Pack packs `dist` unchanged, so the tarball holds `skills/kaal-shares/`. The DO also points `AGENTS.md` and the README at the Skill and updates `14-operations/release-readiness.md`. No runtime dependency is added and no code in the library changes.

## Dependencies

PACKAGES C7 (a declared build carries a Skill into `dist/skills/<name>/`) is on main, so there is no open block. BOOTS installation of the Skill is BOOTS' own concern and not part of this Change.

## Out of scope

The eval standard (GUIDES owns eval creation; this Change only uses it for one minimal definition), BOOTS registration, consumer adoption, any change to the contract, WIRE and npm publication. No WIRE is authorized by this PLAN.
