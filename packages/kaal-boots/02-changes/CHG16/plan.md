---
id: PLN16
guid: 3bd5c6fb-9e40-4980-a5a3-858c1b8b66e3
---

# PLAN CHG16 - BOOTS defines its eval under the BASS standard

## Intent

Kai (11 Dec): every eval climbs BASS (Bare, Agents, Skill, Script), and every new publication is evaluated against that standard. The eval standard is on main ([REQ10 of GUIDES](../../../kaal-guides/11-requirements/req10.md), GUIDES CHG17 and CHG18, #4888) with `kaal-guides verify eval <folder> --definition`. BOOTS has only RH2, written before it. This Change adds the **definition** of BOOTS' own eval, piloted, and nothing else. It runs nothing, chooses no evaluator and publishes nothing. The run needs the evaluator Kai chooses, on its own eval PR, and is bound to the packed rc.0 artifact by the release.

## What exists on main (checked before proposing anything)

GUIDES owns the standard, its folder layout (`20-learnings/rehearsals/RH<n>/` with `evals.json` and `RH<n>.md`) and the check; GUIDES' own RH1 is the model of a definition (CHG16 of GUIDES). BOOTS invents no format, manifest key or check. RH2 stays as history, unmoved. The CASE tasks of RH2 are reused where they state an outcome.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-eval-under-bass.md) | RH2 has arms P, A, B, tasks that name BOOTS commands, no pilot. | [REQ21](../../11-requirements/req21.md): RH3 holds the definition under BASS, piloted, digests pinned; `verify eval --definition` is PASS. |

## What the DO does

- Adds `20-learnings/rehearsals/RH3/` with `evals.json` and `RH3.md`: arms `bare`, `agents`, `skill`, `script` with `gives` and `couldShow` (the `skill` arm is the BOOTS Skill without `scripts/`; the `script` arm is the installed package), `kaal.binaries` listing `kaal`, tasks as outcomes (help, `init`, `init <package>`, `install`, refusal, misuse, CASE concepts), each with the quote from the prompt for every assertion.
- A pilot for each task: a reference solution written only from its prompt, scored in a fresh copy, counts recorded under `pilot/`.
- Pins the content and tarball digests of the packed artifact; the evaluator never re-pins the artifact or the definition: a digest mismatch means stop and report to BOOTS, which reconciles it in a separate Change before anything is executed.
- Adds REQ21's permanent Test Case, which reads the `--definition` result of RH3 that the consumer passes in (BLK1); no result is UNKNOWN, never GREEN. It imports nothing of GUIDES.

## After the DO (not this Change; each needs the Owner's go)

Kai chooses the evaluator; the package thread raises an open eval PR where the evaluator commits only `runs/<id>/`; the release's gate requires `verify eval` PASS on a run bound to the packed rc.0 artifact.

## Block

[BLK1](blocks/BLK1-guides-checks-an-eval-definition.md): that GUIDES' definition check is available as a supplier capability (it can judge a definition folder alone). That is separate from verifying RH3 itself: RH3 does not exist yet, so the DO that creates it is not blocked on a result for it. Supplier availability is evidenced on its own, through the supplier's Case in an Observer report; until then BLK1 stays UNKNOWN, never GREEN. RH3's own `--definition` PASS is the DO's acceptance, shown with the DO, not a precondition of it.

## Test Cases

TC66 (GAP1) is RED today (no RH3). TC67 (BLK1) is UNKNOWN today.

## Scope

BOOTS only. No eval run, evaluator choice, WIRE, ruleset or publication. No change to RH2 or to the Skill.
