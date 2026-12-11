---
id: PLN8
guid: 5292daad-c685-40b5-980d-c2ec5d959448
---

# PLAN CHG8 - PLANS declares its Skill in the build

## Intent

BASS climbs Bare, Agents, Skill, Script (GUIDES REQ10). The `skill` arm gives an agent the Skill folder without its binaries, and PLANS' build declares no Skill, so the package ships none and the arm has nothing to give. PLANS declares its Skill in `kaalBuild.skill` and lists the built Skill folder in `files`; PACKAGES' Pick assembles it. The declaration is PLANS'. That Pick then assembles the Skill is PACKAGES' to observe and report, and PLANS reads no PACKAGES.

CHG8 (`change.md`) and PLN8 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: `kaalBuild` declares no Skill and `files` lists no built Skill folder. Target REQ15, target Case TC33, change Case TC34.

## Scope

PLAN only. The DO declares the Skill (name `kaal-plans`, source `13-source/skill`) and lists `skills/kaal-plans/` in `files`, and drops the source-folder entry the build now replaces. Nothing else: not the script inside the Skill, not the AGENTS.md (CHG7's root file stays the development `AGENTS.md`; the consumer's one waits on BLK2), not the eval definition.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-skill-assembled-by-pick.md) | Pick of the package assembles the declared Skill into the shipped package at `skills/kaal-plans/`. | PACKAGES |
| [BLK2](blocks/BLK2-consumer-agents-md-convention.md) | A package convention for the consumer's `AGENTS.md`: where it originates in source (distinct from the development `AGENTS.md` at the repository root) and how the build places it in the delivered package beside `skills/`. | PACKAGES |

## Because

The PLANS eval definition cannot give the `skill` arm anything until the shipped package holds the Skill, and the installed AGENTS.md link cannot be verified before that.
