# PLAN - Every capability's Skill tells an agent how to reproduce and fix its own CI failures

## Intent

Kai (2026-12-10): "a failing CI is a pointer to use the agent WITH the correct skill to run it", valid for all KAAL capabilities and the workflows. A red check should not need a human to explain it: it names the capability, and the capability's Skill tells an agent how to reproduce the failure locally and fix it. GUIDES owns the Skill standard, so this Change adds the principle to the standard and to GUIDES' own Skill. Per the Workflow Standard the Skill a row points to need not belong to the row's owner (RELEASES Pick may point to the PACKAGES Skill), so REQ12 speaks of the Skill a failing row points to. Engineering adds the workflow side separately: the failure line of a row names the Skill.

## What GUIDES decides and what it does not

GUIDES decides what a Skill must teach about its own failures (REQ12). It does not decide the wording of any other capability's Skill, and it does not edit one: each capability's Skill is its owner's, and each owner adopts the standard when it next touches its Skill. No sweep. GUIDES does not decide how a workflow prints its failure line or which Skill it names; that is Engineering's, stated as a need below.

## Current and target

| Gap | Current | Target |
| --- | --- | --- |
| [GAP1](gaps/GAP1-no-failure-repair-standard.md) | The Skill standard says how to make a Skill valid and when it is done (REQ5), but says nothing about failures of the capability's own CI rows. An agent sent by a red check to a Skill finds no instruction to reproduce or fix it. GUIDES' own Skill has none either. | New requirement [REQ12](../../11-requirements/req12.md): the standard states the four things a capability's Skill teaches about its failures (the command its row runs, what must be in place, how to read PASS/FAIL/UNKNOWN/ERROR, the fix loop). GUIDES' Skill links a reference `references/failing-ci.md` that carries the standard and applies it to GUIDES' own rows. |

## What the DO does

- Adds `13-source/skills/kaal-guides/references/failing-ci.md`: the standard (what a capability Skill teaches, with a short template an owner can copy) and GUIDES' own application of it for `kaal-guides verify skill` (local reproduction after `npm ci`, reading the exit codes, fix the Skill rather than the check).
- Links it from `SKILL.md` in one sentence.
- No change to the rules, to `verify skill`, to the place table or to any other package.

## Needs on others (stated, not placed; every WIRE or ruleset step needs the Owner's own go)

- Engineering: a failing row's message names the capability and its Skill, so the agent knows which Skill to load. How the line is printed is Engineering's.
- Each capability owner: when it next touches its Skill, adopts REQ12. GUIDES does not edit their Skills and does not wait for them.

## Case

TC52 (GAP1) builds the Skill and reads it as an agent does: `SKILL.md` links `references/failing-ci.md`, that file exists in the built Skill and names the four things (the row's command, setup first, the SHARES outcomes including UNKNOWN and ERROR, the fix loop that edits the source and never the check or its evidence). It checks only the structural presence of the teaching. That is not functional evidence: the teaching is claimed effective only after an agent rehearsal (an agent given the failure line and the Skill reproduces and fixes a seeded failure). The rehearsal is a separate step that needs the Owner's go and is not run here; until then the Change states presence, not effect. RED today: the reference does not exist.

## Not decided here (parked)

Whether `verify skill` should judge other Skills for this teaching. Doing so would turn every existing Skill red at once and is a separate Change with its own PLAN, if the Owner wants it.

## No block

Nothing here waits on another delivery. It adds one reference and one link. Status: not blocked.

## Scope

GUIDES only. No workflow, WIRE, ruleset, publication or eval run, and no other capability's Skill.
