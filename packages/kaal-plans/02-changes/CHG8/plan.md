---
id: PLN8
guid: 5292daad-c685-40b5-980d-c2ec5d959448
---

# PLAN CHG8 - PLANS declares its Skill in the build

## Intent

BASS climbs Bare, Agents, Skill, Script (GUIDES REQ10). The `skill` arm gives an agent the Skill folder without its binaries, and PLANS' build declares no Skill, so the package ships none and the arm has nothing to give. PLANS declares its Skill in `kaalBuild.skill` and lists the built Skill folder in `files`; PACKAGES' Pick assembles it. The declaration is PLANS'. That Pick then assembles the Skill is PACKAGES' to observe and report, and PLANS reads no PACKAGES.

CHG8 (`change.md`) and PLN8 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Repository and delivered AGENTS.md (CPO review of this PLAN)

The root `AGENTS.md` is one file with two readers. In the repository it serves development; in the delivered package it is the consumer's first step, and it ships unchanged beside `skills/`. The convention is PACKAGES' (package standard: a Skill ships as `skills/<name>/`, built from the declared source; `files` lists `AGENTS.md` and `skills/`) and GUIDES follows it: its `AGENTS.md` links the delivered path `skills/kaal-guides/SKILL.md`, which the repository does not hold. PLANS follows the same mapping. CHG7's `AGENTS.md` links the repository source path, which resolves in development only, so the DO of this Change repoints it to `skills/kaal-plans/SKILL.md`.

What PLANS can read is the mapping: the link is `skills/<declared name>/SKILL.md` and the declared source folder holds that `SKILL.md`. That the assembled package holds it at that path, and that the delivered `AGENTS.md` sits as its sibling, is PACKAGES' to observe (BLK1); PLANS claims neither. REQ14 and its Case TC31 are amended for this (new text, RED until the DO); no other Case text changes.

## Gap

GAP1: `kaalBuild` declares no Skill and `files` lists no built Skill folder. Target REQ15, target Case TC33, change Case TC34.

## Scope

PLAN only. The DO repoints `AGENTS.md` to the delivered path and declares the Skill (name `kaal-plans`, source `13-source/skill`) and lists `skills/kaal-plans/` in `files`, and drops the source-folder entry the build now replaces. Nothing else: not the script inside the Skill, not the installed AGENTS.md link, not the eval definition.

## Needs

| Block | Need | Owner |
| --- | --- | --- |
| [BLK1](blocks/BLK1-skill-assembled-by-pick.md) | Pick of the package assembles the declared Skill into the shipped package at `skills/kaal-plans/`. | PACKAGES |

## Because

The PLANS eval definition cannot give the `skill` arm anything until the shipped package holds the Skill, and the installed AGENTS.md link cannot be verified before that.
