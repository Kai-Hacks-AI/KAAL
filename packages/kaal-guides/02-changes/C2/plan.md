# PLAN - LASER: how a KAAL Skill is organized

## Intent

State LASER (Let Agent Skills Execute Reliably), the Owner's convention for organizing a portable Agent Skill across KAAL, on top of the Agent Skills specification and not as a competitor to it. GUIDES owns the convention and its alignment with the official evaluation conventions. PACKAGES owns the distribution layout, BOOTS installs and places a Skill without restructuring it, and TESTS verifies capability requirements through Cases, which are distinct from Skill evaluations.

## Why evals ship

A consumer receives the evals so that it can prove the Skill's value in its own context, for its own client. The definition therefore has to run outside KAAL, in the consumer's own setup: it names its files relative to the Skill root, every named file lies inside the Skill, and it needs nothing from the KAAL repository. Results are the consumer's own and stay where it keeps them. KAAL keeps its own results in the repository and does not ship them.

## Identity of what was evaluated

PACKAGES owns package version identity, which is SemVer plus a content digest, and the Skill inherits it from its package. GUIDES consumes that identity and sets up no version authority and no independent Skill versioning. A run therefore records two distinct things: the package identity as PACKAGES supplies it, which GUIDES never derives or checks, and the digest of the exact evaluated Skill, which it binds to the Skill the run retains. The same SemVer can identify several builds, so the definition reference resolves against that retained Skill, not against whatever the current package ships. A digest detects change but cannot recover content, so the evaluated Skill is retained or retrievable. The retained Skill is the only authority for its definition. How the version is derived and how digests are calculated, represented and retained are CTO decisions.

Results stay in the repository and do not ship. Their place is the one LEARNS ([#3938](https://github.com/Kai-Hacks-AI/KAAL/pull/3938)) names, `20-learnings/rehearsals/RH<n>/runs/<run>/run.json`. The legacy `20-learning/rehearsal` is migrated by this package's DO, not by LEARNS. A consumer organizes its own results as it likes.

## The convention

LASER stands for Let Agent Skills Execute Reliably, one letter per folder below. `SKILL.md` stays the one mandatory entry point. LASER names the optional folders a Skill creates by need:

| | Folder | Holds |
| --- | --- | --- |
| L | `libs/` | Libraries and reusable implementation |
| A | `assets/` | Resources, templates and data |
| S | `scripts/` | Executable entry points |
| E | `evals/` | Evaluation definition (`evals/evals.json`) and the files it names (`evals/files/`) |
| R | `references/` | Knowledge and documentation |

The specification names `scripts/`, `references/` and `assets/`, and allows any other files or directories beside `SKILL.md`. `libs/` is therefore a KAAL convention the specification permits. `evals/` is the folder the official evaluation guide already uses. The Owner chose `libs/` over `lib/` on 5 December.

No folder is mandatory and no empty folder is required. KAAL keeps no whitelist, so any other folder the specification allows stays allowed. LASER adds no frontmatter field and no competing specification. The Skill is the unit of portability and carries its own scripts, libraries, resources and evaluation definition. Evaluation results (run records, grading, timing, benchmark) stay outside the Skill. The official guide keeps them in a sibling workspace, and KAAL keeps them in the consumer's rehearsal folder.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [G1](gaps/G1-evals-not-shipped.md) | The GUIDES Skill keeps `evals/evals.json` and `evals/files/` in source only. Its package `files` list omits them and its evaluation guide says eval cases and fixtures stay in source. | The shipped Skill carries `evals/evals.json` and the files it names. Run evidence stays outside it. The guide states LASER and the evaluation conventions below. |
| [G2](gaps/G2-runs-hold-own-definition.md) | The rehearsals sit in the legacy `20-learning/rehearsal`, keep their own `definition.json` copy of an eval, and a run records only the Skill digest. | The rehearsals sit in `20-learnings/rehearsals/RH<n>/runs/<run>/`. A run records the inherited package identity, the separate digest of the exact evaluated Skill, the eval id and its definition, which resolves against that retained Skill. No independent copy. |
New requirement [REQ2](../../11-requirements/req2.md) carries the convention. The enduring Case [TC2](../../11-requirements/TC2-skill-carries-evals-not-results.test.mjs) verifies REQ2, the change Case [TC3](gaps/G1-evals-not-shipped.case.test.mjs) verifies G1, and the change Case [TC4](gaps/G2-runs-hold-own-definition.case.test.mjs) verifies G2. All are executable and RED now, because the tarball lacks `evals/` (TC2, TC3) and the run records point at a copy of the definition (TC4).

## Alignment with the official evaluation conventions

Already conforming: `evals/evals.json` with `skill_name` and `evals[]` (`id`, `prompt`, `expected_output`, `files`, `assertions`), files under `evals/files/` named relative to the Skill root, paired `with_skill` and `without_skill` runs in fresh sessions, per-arm `outputs/` and `grading.json`, and an aggregate `benchmark.json`. KAAL extends this with `definition.json` and a per-arm `run.json` (agent, model, runtime, Skill digest), kept in the rehearsal folder under `YYMMDD-RR` rather than `iteration-N`. The extension only adds evidence and does not rename any official file.

Differences to settle in the DO, none of them gaps today: the official guide records `timing.json` per arm, and the current rehearsal records timing only in the benchmark when it was measured. The GUIDES guide should say which of the two KAAL uses.

## Alignment with the other Changes

- **PACKAGES C7.** The PLAN ([#3925](https://github.com/Kai-Hacks-AI/KAAL/pull/3925)) and its DO ([#3937](https://github.com/Kai-Hacks-AI/KAAL/pull/3937)) are merged on the C7 collector. The DO copies the whole Skill folder into `dist/skills/<name>/`, compiles TypeScript in the folder (scripts and libs), and ships `evals/`, so the contract this PLAN states is the one PACKAGES builds. Package version identity belongs to PACKAGES and is amended in [#3932](https://github.com/Kai-Hacks-AI/KAAL/pull/3932). I did not check whether C7 has a Case that runs a built Skill after independent placement, and whether it needs one is for PACKAGES.
- **BOOTS C5 ([#3926](https://github.com/Kai-Hacks-AI/KAAL/pull/3926)).** It installs and places the whole folder and never inspects the layout. Its TC6 runs the placed Skill with its `libs/` and `assets/`. It preserves package identity at installation, and nothing changes here.
- **LEARNS ([#3938](https://github.com/Kai-Hacks-AI/KAAL/pull/3938)).** It owns the kinds and ids of learnings and the `20-learnings/rehearsals/RH<n>/runs/<run>/run.json` place, and its Packer need keeps the whole of `20-learnings` out of the tarball without a filename list. GUIDES keeps the eval definition and what a run records. LEARNS checks only that the pointer resolves. If LEARNS settles a different run layout, G2's target path follows it.

GUIDES does not duplicate those Cases. It owns the criterion in REQ2 and its Cases.

## Test Case

Both Cases run `npm pack`, unpack the real tarball and inspect the unpacked files. Neither installs the package or reads the other.

- TC2 (REQ2) passes when every Skill in the artifact whose source defines evals ships `evals/evals.json` and every file it names, with each named path relative and inside the Skill, and when the artifact holds nothing from the recorded rehearsal evidence. That evidence is the actual files under `20-learnings` and the legacy `20-learning`, compared by path and by content. A run's own copy of the evaluated Skill is not counted as evidence, because it may legitimately equal a shipped file. No file name is blacklisted, so a legitimate fixture that happens to be called `run.json` is not refused.
- TC3 (G1) passes when the unpacked GUIDES Skill holds `evals/evals.json` and every file it names, byte for byte equal to the source. It fails now because the tarball has no `evals/`.
- TC4 (G2) passes when the rehearsals sit in `20-learnings/rehearsals` and no legacy `20-learning` is left, and when every `run.json` there carries a package version in SemVer form and a package digest (recorded as given, never derived or checked), a separate Skill digest, the eval id as `eval` and `definition`. The definition must resolve inside the exact Skill the run retains at `skill.input`, which holds that eval. Runs that retain the same content record the same Skill digest, and runs that retain different content record different ones. No other JSON file in the rehearsals equals an eval entry. It never compares the version with the current package, because two builds can share a SemVer, and it pins no derivation, digest algorithm or retention mechanism. It fails now because the rehearsals are in the legacy place and the runs lack these fields. The field names are the PLAN's proposal.

If the DO adds a layout check, a further Case then shows that a Skill with only `SKILL.md` and a Skill with an unlisted folder both pass. Until then nothing in KAAL rejects a layout, so there is nothing to show red.

## Status: BLOCKED

The DO waits on two needs on suppliers, declared as blocks. The Change is blocked until both are GREEN.

## Blocks

Each block has a change Case beside it. The Case consumes the Observer report that the Runner and the Observer supply from outside, as the file named by `KAAL_OBSERVER_REPORT`. It never launches the Observer or runs a supplier Case. The need is met only when the report says the supplier Case is GREEN, its execution succeeded and the observation is complete. Execution and completeness are checked first, for RED as well as GREEN, so an incomplete RED is UNKNOWN. A complete, successful RED makes the block's Case fail, so the Observer reports RED. Evidence that is not there is marked todo. TESTS owns that meaning: its Observer contract (REQ14) reads a Case that is skipped or todo as UNKNOWN, and the block Cases follow it and define no reading of their own. The cases are: no confirmed guid, no report, a foreign report, a Case the report does not hold, a supplier UNKNOWN or an incomplete observation. UNKNOWN never meets the need.

- [BLK1](blocks/BLK1-package-identity-delivered.md), checked by [TC5](blocks/BLK1-package-identity-delivered.case.test.mjs): PACKAGES delivers the package version identity (SemVer plus digest) that a build carries. PACKAGES #3932 establishes ownership only, not a delivered identity, and PACKAGES has confirmed no Case for it, so the guid is null and the Observer reads TC5 as UNKNOWN.
- [BLK2](blocks/BLK2-learns-layout-delivered.md), checked by [TC6](blocks/BLK2-learns-layout-delivered.case.test.mjs): LEARNS delivers the rehearsal layout `20-learnings/rehearsals/RH<n>/runs/<run>/run.json` and the `definition` pointer. LEARNS #3938 is a PLAN and delivers no layout yet. TC6 consumes the report for its Cases TC1 (places) and TC3 (pointer), using the guids #3938 declares. The need stays open until LEARNS is on main and both are observed GREEN. If LEARNS settles a different layout, G2's target path and TC4 follow it in a narrow amendment.

Both Cases read UNKNOWN now: TC5 for want of a confirmed guid, and TC6 because no report holds the LEARNS Cases. The DO starts when both are GREEN on main, so it waits on those Cases, not on prose.

TC4 today checks that the Skill digest is consistent with the retained Skill content: equal content, equal digest, and different content, different digest. It does not recompute the digest, because how digests are calculated and represented is a CTO decision. Once the CTO settles that contract, a narrow amendment strengthens TC4 to verify the recorded digest against the retained Skill content, and the DO waits for it.

## Scope

PLAN only. It adds no layout check, no mandatory folder and no empty folder, and it changes no package, version or publication. rc.0 promotion scope stays as it is, and LASER belongs to later Changes. The DO ships `evals/` in the GUIDES package, updates the guide and its evaluation reference, and moves the existing rehearsal to `20-learnings/rehearsals` and amends REQ1 and T1, which today assert the rehearsal's own `definition.json` in the legacy place, then turns TC2, TC3 and TC4 GREEN.
