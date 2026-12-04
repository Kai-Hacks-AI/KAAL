---
id: C2
guid: 11809b0b-4af1-4878-a259-1d7ac34ebe09
---

# PLAN - kaal-changes: deliver the minimal change-container reference

## Why

PLANS needs a published Change-container reference (its B2) and kaal-changes needs a published planning-content reference (its B2, C1). Neither needs the other to define its own reference: each capability owns its contract. Read literally, "no DO until all blocks clear" would then deadlock both. Kai authorised one narrow foundational delivery to break the cycle: the container reference first, by kaal-changes alone. This is an ordering of delivery, not a transfer of ownership.

## The move

Current truth: no `change.md` exists. Intended truth: `13-source/skill/references/change.md` exists and its frontmatter declares `change-container` and `case-placement`, saying where a Change lives, how it is identified and where change Cases and target Cases live (REQ5). K4 verifies both declarations structurally, from the `declares` field. Nothing more.

- [gaps/G4](gaps/G4-no-container-reference.md) is the one gap; the gap declares `targets` (the new, narrow [REQ5](../../11-requirements/REQ5.md), alone) and no status. REQ5 is not shared with C1, so C2 closes independently, without exceptions. It is open while the target Case [K4](../../11-requirements/test-cases/K4.test.ts), which lives in the solution's `test-cases`, verifies only REQ5 and outlives this Change, is RED.
- No blocks: the delivery needs nothing from any other capability.

## Status: READY for DO once this PLAN merges

Not blocked. It is not the C1 DO: C1 stays BLOCKED on B1 to B4.

## Out of scope

The `element-identity` declaration, the Skill (SKILL.md), the build, any planning content, K1 to K3 turning GREEN, and anything else from rc0 (C1).
