---
id: CHG1
guid: 97ee439c-44c0-4114-a9c6-e877505f773f
---

# PLAN - kaal-learns rc0: one place, four kinds, one standard

## Why

Learnings are produced by several capabilities and have no owner. Layout line 11 of kaal-engineering's `package-layout.md` names four kinds (`retros` RT, `research` RS, `rehearsals` RH, `reviews` RV), but no file defines them, and the spelling has drifted: `20-learning/rehearsal/` in kaal-packages and kaal-guides, `20-learnings/rehearsals/` in kaal-plans, `02-learnings/` in the legacy packages. kaal-learns owns the four kinds and their ids; the folder structure is owned by the package layout (PACKAGES) and LEARNS sits inside it. Producers stay with their owners: CHANGES writes the retro in its ACT, REVIEWS produces review findings (review to finding, not rehearsal), GUIDES defines the evals a rehearsal points at. Research has no producer yet.

## The move

Current truth: nothing (kaal-learns does not exist on main). Intended truth: [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with Cases TC1 to TC4 beside them, [12-architecture](../../12-architecture/architecture.md), and in DO `13-source/skill` (SKILL.md, `references/learnings.md`, `scripts/kaal-learns.ts`). This folder holds only the delta:

- [gaps/GAP1](gaps/GAP1-no-learnings-standard.md): no learnings standard and no check; targets REQ1 to REQ4. Its change Case (TC5) tests the delta itself on its own fixture: the check reports a fact for a learning that breaks the standard and for no learnings; it runs no other Case and is RED while the check does not exist.
- [blocks/](blocks/): BLK1 repo-only learnings never ship (the tarball holds only what a package declares, so `20-learnings` stays out without a filename list; PACKAGES C7 #3937 drops its blacklist), BLK2 a Builder to dist. There is no block on an Evaluator: LEARNS fixes the structure and the pointer independently of how an eval is implemented, and GUIDES owns the identity of the evaluated Skill, so GUIDES and LEARNS do not depend on each other. Each is a dumb need with its change Case beside it, met only when the Observer's report (`KAAL_OBSERVER_REPORT`, `kaal-tests/observer@1`) is complete and holds the supplier's confirmed Case guid as GREEN, executed successfully. Following TESTS' UNKNOWN convention (a skipped Case), anything short of that is UNKNOWN, never RED: no report, an unreadable, malformed or foreign report, an invalid outcome, an incomplete report, a missing Case, a failed execution, a supplier UNKNOWN or an unconfirmed guid. Only a complete, successful observation of RED is RED. A block Case never runs a supplier's Case. BLK1 has no confirmed guid yet, so its evidence is missing: UNKNOWN. The same convention is needed in the block Cases of BOOTS, GUIDES and PACKAGES; their Cases are not changed here.

TC1 to TC4 are RED at this PLAN: the check does not exist. The check reports facts only (REQ4); judging them, with the Observer's evidence, is for CONTROLS.

## Status: BLOCKED

The Change waits as a whole on BLK1 and BLK2 being met. kaal-learns names no solution and no owner for them.

## Decisions (Kai, 12-05)

- **Ids** stay two letters, a family like T: RT, RS, RH, RV.
- **Mnemonic** (decided): Learnings Every Agent Retrieves Next Session, the headline of [10-intent](../../10-intent/intent.md).
- **Rehearsals:** `RH<n>/` holds runs only; each `run.json` points at the retained definition it ran, and at another definition if a later reason to rehearse appears. No digest: GUIDES owns the identity of the evaluated Skill (CPO, 12-05).
- **Research** is kept, as a bare agent for now, in case something should be persisted.
- **Legacy folders** (`02-learnings`, `20-learning`) are reported by the check and never moved; each package migrates in its own later Change.
- **Layout ownership:** PACKAGES owns the layout including `20-learnings`; LEARNS owns only the kinds and ids and sits inside it.

## Out of scope

Migrating any other package's folders; the producers' own standards (CHANGES retro, REVIEWS findings, GUIDES eval definition); packing and building; rulesets; npmjs.
