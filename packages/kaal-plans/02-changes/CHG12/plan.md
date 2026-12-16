---
id: PLN12
guid: b3458c7d-7a56-4498-bae5-af24869f0284
---

# PLAN CHG12 - the PLANS command lives in the Skill

## Intent

rc.0 requires an outside-in Skill: an agent that installs the Skill finds the command beside it and needs nothing else. Today the command is built to `dist/kaal-plans.js` apart from the Skill, and the Skill source is `13-source/skill`. CHANGES and GUIDES keep the Skill, its references and its command in one folder, `13-source/skills/<name>/`, which the build delivers as `skills/<name>/` with `bin` pointing into it. PLANS adopts the same shape, so the Skill is the unit that is delivered and the unit that a self-check (a later Change) can run on.

CHG12 (`change.md`) and PLN12 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: the command is built apart from the Skill and `bin` points outside it. Target REQ19, target Case TC45, change Case TC46.

## Scope

PLAN only. It adds REQ19 and Case TC45, amends REQ5 (the path of the planning reference), and amends the Cases that name the old paths: P4, P5, P6, P8, TC3, TC4, TC5, TC25, TC37, TC41, TC42 and `conformance.ts` (only the paths they read). They are RED until the DO. The DO moves the Skill source to `13-source/skills/kaal-plans/` with the command at `scripts/kaal-plans.ts` and the reference at `references/plan.md`, points `kaalBuild.skill.source`, `bin`, `files` and `tsconfig.json` at it, and updates the Skill text and the development `AGENTS.md` for the new place. It changes no behaviour of the command. Not in scope: `verify self` and `verify standard` (their own Change, which needs the Cases to ship inside this Skill), and whether Pick and Pack deliver it, which is PACKAGES' to report.

## Because

An installed Skill with its command beside it is the outside-in shape every KAAL capability is moving to. Doing it before `verify self` means the self-check Cases ship in the same folder as the command they test.
