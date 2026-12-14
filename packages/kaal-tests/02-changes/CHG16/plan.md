---
id: CHG16
guid: 02f95003-5f80-431d-be54-904b853f8e79
---

# PLAN - kaal-tests: an eval definition under the BASS standard

## Why

Every capability is evaluated under the GUIDES standard before publication: four arms (Bare, Agents, Skill, Script), tasks derived from the capability's intent, repeats, quality declared before any run, the agents' work kept (GUIDES CHG17 and CHG21). TESTS has `20-learnings/rehearsals/RH0`, an informal baseline made before that standard, and its only intent file sits inside the unmerged Change C1. This Change defines the eval of TESTS itself. It defines; it runs nothing, picks no evaluator and publishes nothing. The Owner has accepted that TC37 (C2 G1) stays RED as declared debt until this eval re-evaluates the changed Skill (12-14); RH0 and its runs are preserved, never edited, and no obsolete evaluation is repeated.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-package-intent.md) | The intent of TESTS lives only inside Change C1 (`02-changes/C1/10-intent/`). The standard reads `10-intent/` above the eval folder, so a package-level one is missing. | [REQ26](../../11-requirements/REQ26.md): `10-intent/intent.md` states the intent, each intent with an `id` and a `guid`; the folder is not in `files`. |
| [GAP2](gaps/GAP2-no-bass-eval.md) | `RH0` is a two-arm informal baseline with no frozen tasks, no repeats, no pilot. | [REQ27](../../11-requirements/REQ27.md): `20-learnings/rehearsals/RH1/` holds the eval definition: marker, `evals.json`, `pilot/`, empty `runs/`. |

Target Cases [TC717](../../11-requirements/REQ26-package-intent.test.ts) and [TC718](../../11-requirements/REQ27-bass-eval-definition.test.ts) sit beside their requirements and are RED at this PLAN. Change Cases [TC719](gaps/GAP1-no-package-intent.test.ts) and [TC720](gaps/GAP2-no-bass-eval.test.ts) verify the gaps and die with the Change.

## What the DO does

- **`10-intent/intent.md`** (GAP1): drafted from INT1 of C1 (TESTS = Tracing Enabled Smart Testing System, with Smart as knowing what was expected, executed and not executed) and from what the Owner has since decided: TESTS observes execution and does not judge product, and TESTS owns the Test Case standard and judges Case conformance to it. New `id` and `guid`; C1's INT1 stays as history. **The words go to the Owner**, since the eval is derived from them.
- **RH1** (GAP2): arms `bare` (prompt only), `agents` (the consumer `AGENTS.md` only), `skill` (the deployed Skill, its `scripts/` withheld) and `script` (the installed package). Every arm gets the same prompt.
- **Tasks**, each stating an outcome and citing an intent guid, none naming a command: (1) *Classify.* Given a consumer folder of test files (passing, failing, a thrown error, an empty file, a file that fails to load) report for each GREEN, RED or UNKNOWN and whether the run is complete; a suite passes only when every file is GREEN and complete. (2) *Conformance.* Given a package whose Cases include one that runs another Case and one without `verifies`, say which Cases do not conform to the Case standard and why, and say what the finding does not decide (the consequence is the consumer's). (3) *Authoring* (`kind: authoring`): write a Test Case for a stated requirement, beside it, with `id`, `guid` and `verifies`, that tests through the public interface; quality criteria are declared before any run. (4) *Absent evidence.* Given a run record where one arm has no report, say what was observed and that the rest is UNKNOWN, never GREEN.
- **Pilot:** a reference solution per task and a deliberately poor one, scored as the evaluator will score, counts recorded in `pilot/`.
- `kaal.repeats` at least 3 (cells `<arm>/<task>/<k>/`), `kaal.digests` pinning content and the packed artifact as PACKAGES states them, no model or evaluator named, no binary held.

## Needs, not decided here

GUIDES owns the standard and `kaal-guides verify eval <folder> --definition`. TESTS does not import GUIDES: that the definition passes it is a check the consumer composes. The eval run needs the packed artifact, which depends on the PACKAGES convention already on main. The choice of evaluator and any run is a separate Owner go.

## Out of scope

No eval run, evaluator choice, tag, WIRE, ruleset or publication. RH0 is not edited. The legacy C1 Cases not beside their targets are a separate Change.
