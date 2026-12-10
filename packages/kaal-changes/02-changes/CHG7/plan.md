---
id: CHG7
guid: d511c7ee-7949-4caf-b0b4-5f1c29761fce
---

# PLAN CHG7 - kaal-changes: a minimum base a consumer can run

## Why

Kai (12-10): kaal-changes is oldish and needs a minimum starting base, compliance with the package structure and alignment with the GitHub UI concept. Today the container, K1 to K7 and `check(pkg)` exist, but a consumer cannot run any of it: there is no bin, no `help`, no `verify self` and no SHARES contract (the Antigravity eval found the same). The Skill also still tells an agent to create `02-changes/C<n>/`, which contradicts the reference. Kai's rules: every KAAL package has `kaal-<name> verify self` (12-08), and an executable lives in the Skill's `scripts/` (12-07), never in a dist-only CLI.

## The move

Current truth: no command; the Skill sits at `skills/kaal-changes/` at the package root; `check.ts` sits in `11-requirements/`. Intended truth: [REQ10](../../11-requirements/REQ10.md) to [REQ13](../../11-requirements/REQ13.md) and [the command component](../../12-architecture/components/command.md): the command `kaal-changes` with `help`, `check [pkg]` and `verify self`, in a self-contained Skill built from `13-source/skills/kaal-changes/`, following GUIDES (`bin` at `skills/kaal-changes/scripts/`, `kaalBuild.skill`).

- [GAP1](gaps/GAP1-no-command.md) targets REQ10 and REQ11, [GAP2](gaps/GAP2-no-verify-self.md) targets REQ12, [GAP3](gaps/GAP3-skill-not-self-contained.md) targets REQ13. The target Cases TC10 to TC13 sit beside their requirements and are RED at this PLAN, the planned RED. The change Cases TC14 to TC16 verify each gap's own delta directly and die with the Change.
- No blocks: SHARES is on main and is consumed as GUARDS and GUIDES consume it.

## What is part of this base, and what is not

The Skill and `check` move into `13-source/skills/kaal-changes/` because the command is a script inside the Skill and a Skill carries its own libraries: that part of the structure ask cannot be left out. Cases TC1, TC3 and K1 to K7 keep verifying what they verify and change only their import path to the moved library, which this PLAN names so the DO needs no amendment. The rest of the structure (the built `dist/AGENTS.md`, the release record on main, old Change ids) is a separate small PLAN. `check` stays facts only: no verdict, no status.

## Out of scope

Listing open or active Changes (CHG6 and a later Change), cross planning, any WIRE, ruleset or publication. No CLI beyond `help`, `check` and `verify self`.

## Status: READY for DO once this PLAN merges
