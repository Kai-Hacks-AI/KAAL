---
id: PLN7
guid: 4ee06320-2847-45c2-89a5-fa04c50f7978
---

# PLAN CHG7 - PLANS answers the first step of BASS

## Intent

Every eval climbs Bare, Agents, Skill, Script (GUIDES REQ10). PLANS has no `AGENTS.md`, so the `agents` arm of any PLANS eval would give an agent nothing, and the BASS order (AGENTS.md, then the Skill, then the script) stops at its first step. PLANS adds the `AGENTS.md` and ships it. It points to the Skill and restates neither the planning reference nor the command contract.

CHG7 (`change.md`) and PLN7 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: the package has no `AGENTS.md` and the tarball would not ship one. Target REQ14, target Case TC31, change Case TC32.

## Scope

PLAN only. The DO adds `AGENTS.md` at the package root and lists it in `files`. Nothing else: not the Skill's place in the build (a Change of its own), not `CLAUDE.md`, not the eval definition, which follows once the Skill is shipped.

## Because

The eval definition for PLANS cannot pass its definition gate until the `agents` and `skill` arms have something to give. The first step is the smallest.
