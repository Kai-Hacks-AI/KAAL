---
id: PLN14
guid: 740c537a-3d1c-48db-be80-4b56b10b6b00
---

# PLAN CHG14 - kaal-changes: an eval definition under the BASS standard

## Why

Kai (12-11): every eval climbs four arms, Bare, Agents, Skill, Script, and every new publication is evaluated against that standard (GUIDES CHG17, on main as #4888). kaal-changes has only `20-learnings/rehearsals/RH1/evals.json`, a pre-standard stub with two arms, no tasks and no pilot. This Change defines the eval of CHANGES itself. It defines; it runs nothing and picks no evaluator.

## The move

Current truth: RH1 is a stub. Intended truth: [REQ26](../../11-requirements/REQ26.md), `20-learnings/rehearsals/RH2/`.

- [GAP1](gaps/GAP1-no-eval-of-changes.md) targets REQ26. Target Test Case [TC40](../../11-requirements/TC40.test.ts) sits beside the requirement and is RED at this PLAN. Change Test Case [TC41](gaps/TC41.test.ts) verifies the Gap's delta and dies with the Change.
- No Block belongs to this Change.

## What the DO does

- **RH2** (`evals.json`, `RH2.md`, `pilot/`, empty `runs/`): arms `bare` (prompt only), `agents` (the package's `AGENTS.md` only), `skill` (`skills/kaal-changes` placed, its `scripts/` and `dist` withheld) and `script` (the installed package). RH1 is not edited or moved.
- **Three outcome tasks**, none naming a command: (1) given a stated move, leave a Change folder (`change.md`, `plan.md`, a Gap with its `kind` and target) that the scorer's own trusted installation finds with no conformance fact; (2) given a Change whose Gap Case verifies a Change guid, repair the Case so it verifies the Gap and say why (REQ19); (3) given a package with Changes and a partial Observer report, say which Changes are open and which are not delivered, naming absent evidence as UNKNOWN, never delivered.
- **Pilot.** A reference solution per task, written only from the prompt, scored in a fresh copy; the counts are recorded in `pilot/`.
- **Skill.** If the `skill` arm cannot stand without a binary, the DO reports it as a finding; a Skill change would be its own amendment first.
- `kaal.digests` pins the content; the evaluator re-pins at the run.

## Needs, not decided here

GUIDES owns the standard and `kaal-guides verify eval <folder> --definition`; the consumer (Engineering) composes that check, since CHANGES does not import GUIDES. Kai chooses the evaluator and raises the run in an eval PR; that is a separate go.

## No block

The standard is on main (#4888). Not blocked.

## Scope

`packages/kaal-changes` only. No eval run, evaluator choice, WIRE, ruleset or publication.
