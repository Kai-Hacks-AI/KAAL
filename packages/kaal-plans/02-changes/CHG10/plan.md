---
id: PLN10
guid: 837fbc75-68e1-40be-8f10-641d707fd806
---

# PLAN CHG10 - PLANS declares its consumer AGENTS.md

## Intent

A package has two different `AGENTS.md`: the development one at the root of the source guides the agents that work on PLANS, and the consumer one guides the agents that use the delivered package (PACKAGES REQ30 and its package standard, "The consumer AGENTS.md"). PLANS has only the development file, which says the Skill is not part of the built package, and is listed in `files`, so the package delivers a development file as consumer guidance. PLANS declares a consumer file in `kaalBuild.agents`; PACKAGES' Pick delivers it as `AGENTS.md` beside `skills/`. The declaration and the file are PLANS'; that Pick delivers it is PACKAGES' to report, and PLANS reads no PACKAGES.

CHG10 (`change.md`) and PLN10 (`plan.md`) are two distinct artifacts with different semantics; PLANS reads no Change.

## Gap

GAP1: `kaalBuild` declares no consumer `AGENTS.md`; the delivered `AGENTS.md` would be the development file. Target REQ17, target Case TC39, change Case TC40.

## Scope

PLAN only. The DO adds `13-source/agents/AGENTS.md` and declares `kaalBuild.agents {source: "13-source/agents/AGENTS.md"}`. The consumer file links the installed Skill (`skills/kaal-plans/SKILL.md`), says the readiness command and its result follow the common command contract of `@kaihacksai/kaal-shares` and that UNKNOWN stays UNKNOWN, and restates neither the Skill nor the contract. The development `AGENTS.md` (REQ14) is unchanged. Nothing else: not the eval definition, not the command, not the misuse exit codes.

## Because

The `agents` arm of a PLANS eval gives an agent the consumer `AGENTS.md` of the delivered package. Until PLANS declares one, that arm would hand over the development file.
