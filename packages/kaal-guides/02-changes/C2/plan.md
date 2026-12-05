# PLAN - LASER: how a KAAL Skill is organized

## Intent

State LASER (Let Agent Skills Execute Reliably), the Owner's convention for organizing a portable Agent Skill across KAAL, on top of the Agent Skills specification and not as a competitor to it. GUIDES owns the convention and its alignment with the official evaluation conventions. PACKAGES owns the distribution layout, BOOTS installs and places a Skill without restructuring it, and TESTS verifies capability requirements through Cases, which are distinct from Skill evaluations.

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

New requirement [REQ2](../../11-requirements/req2.md) carries the convention. The enduring Case [TC2](../../11-requirements/TC2-skill-carries-evals-not-results.test.mjs) verifies REQ2, and the change Case [TC3](gaps/G1-evals-not-shipped.case.test.mjs) verifies G1. Both are executable and RED now, because the tarball lacks `evals/`.

## Alignment with the official evaluation conventions

Already conforming: `evals/evals.json` with `skill_name` and `evals[]` (`id`, `prompt`, `expected_output`, `files`, `assertions`), files under `evals/files/` named relative to the Skill root, paired `with_skill` and `without_skill` runs in fresh sessions, per-arm `outputs/` and `grading.json`, and an aggregate `benchmark.json`. KAAL extends this with `definition.json` and a per-arm `run.json` (agent, model, runtime, Skill digest), kept in the rehearsal folder under `YYMMDD-RR` rather than `iteration-N`. The extension only adds evidence and does not rename any official file.

Differences to settle in the DO, none of them gaps today: the official guide records `timing.json` per arm, and the current rehearsal records timing only in the benchmark when it was measured. The GUIDES guide should say which of the two KAAL uses.

## Alignment with the other Changes

- **PACKAGES C7 ([#3925](https://github.com/Kai-Hacks-AI/KAAL/pull/3925)).** `dist/skills/<name>/` as the tarball root path matches the contract. C7 compiles "the folder's TypeScript scripts". LASER puts TypeScript in `libs/` too, so the wording should read "TypeScript in the folder". C7's Cases check the receipt, but none runs a built Skill after placement. A C7 amendment should add that Case, because PACKAGES owns the build.
- **BOOTS C5 ([#3926](https://github.com/Kai-Hacks-AI/KAAL/pull/3926)).** It already installs and places the whole folder and never inspects the layout. Its TC6 runs the placed Skill with its `libs/` and `assets/`. No change is needed. It stays outside the rc.0 promotion.

GUIDES does not duplicate those Cases. It owns the criterion in REQ2, TC2 and TC3.

## Test Case

Both Cases run `npm pack`, unpack the real tarball and inspect the unpacked files. Neither installs the package or reads the other.

- TC2 (REQ2) passes when every Skill in the artifact whose source defines evals ships `evals/evals.json` and every file it names, and when the artifact holds nothing from the recorded rehearsal evidence. That evidence is the actual files under `20-learning/rehearsal`, compared by path and by content. A run's own copy of the evaluated Skill is not counted as evidence, because it may legitimately equal a shipped file. No file name is blacklisted, so a legitimate fixture that happens to be called `run.json` is not refused.
- TC3 (G1) passes when the unpacked GUIDES Skill holds `evals/evals.json` and every file it names, byte for byte equal to the source. It fails now because the tarball has no `evals/`.

If the DO adds a layout check, a further Case then shows that a Skill with only `SKILL.md` and a Skill with an unlisted folder both pass. Until then nothing in KAAL rejects a layout, so there is nothing to show red.

## Scope

PLAN only. It adds no layout check, no mandatory folder and no empty folder, and it changes no package, version or publication. rc.0 promotion scope stays as it is, and LASER belongs to later Changes. The DO ships `evals/` in the GUIDES package, updates the guide and its evaluation reference, and turns TC2 and TC3 GREEN.
