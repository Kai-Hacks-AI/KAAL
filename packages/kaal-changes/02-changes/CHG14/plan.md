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
- `kaal.digests` pins the content. The evaluator never re-pins the definition or the artifact: on a digest mismatch it stops and reports to CHANGES, which reconciles separately (as in GUIDES RH1).

## Needs, not decided here

GUIDES owns the standard and `kaal-guides verify eval <folder> --definition`; the consumer (Engineering) composes that check, since CHANGES does not import GUIDES. Kai chooses the evaluator and raises the run in an eval PR; that is a separate go.

## No block

The standard is on main (#4888). Not blocked.

## Scope of this Change

This Change makes no run: `runs/` stays empty until it merges, and TC41 (which dies with the Change) holds that. It is a condition of this definition-only Change, not of the product: REQ26 and TC40 permit later runs.

## Scope

`packages/kaal-changes` only. No eval run, evaluator choice, WIRE, ruleset or publication.

## Amendment 1 (CPO review of #4896, before the DO)

The evaluator never re-pins and on a digest mismatch stops and reports to CHANGES (REQ26, above). REQ26 and TC40 permit later evaluation runs; the empty `runs/` moves from TC40 to TC41, the Change Case.

## Amendment 2 (the DO found a defect in TC40, narrow, before the DO continues)

The marker check of TC40 requires a newline before `id:`, which the first line of the frontmatter lacks, so TC40 could not pass for a correct marker. The check now reads the frontmatter itself (the lines between the first `---` and the next `---`) and looks for `id: RH2` and a `guid:` there only, so an identifier in the body of the marker is not accepted (CPO review of the amendment). TC40 gains one scenario that shows a valid first-line marker accepted and identifiers found only outside the frontmatter rejected, as REQ26 says. Nothing else in TC40, TC41 or REQ26 changes; TC40 stays RED until RH2 exists.

## Amendment 3 (CPO hold on the DO #4934: align with CHG21 and supply the packed digest, narrow, before the DO continues)

CHG21 of GUIDES (eval standard: tasks derive from the capability's intent) is not on main yet, and CHANGES keeps its intent in `10-intent/intent.md` (INT1). So that RH2 does not fail the standard the day it lands, REQ26 gains what that standard asks of every eval: each task cites an intent guid that resolves in `10-intent/` and nothing below intent, the eval repeats at least 3 times with a `<arm>/<task>/<k>/` layout, an authoring task declares quality criteria before any run and the evaluator keeps each cell's `work/`, and `kaal.digests` pins the content and the tarball integrity of the packed artifact as PACKAGES' Pack states them (I ran Pick and Pack of kaal-changes at main for the values; the evaluator never re-pins). TC40 gains two scenarios for this; both are RED until RH2 is amended in the DO. TC41 is unchanged. That `kaal-guides verify eval --definition` passes stays a check the consumer composes: the current command (before CHG21) gives PASS for RH2, and the CHG21 rules (`TASK_INTENT_MISSING` and the rest) are read when that Change is on main.
