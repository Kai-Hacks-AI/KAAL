---
id: C1
guid: 16f55428-ac1e-43b1-9f9d-eddce1fab071
---

# PLAN - kaal-plans rc0: declare the planning standard

## Why

A Change moves a package from current truth (`main`) to intended truth (the solution folders). The planning content of that move is what a reader needs to see what the plan closes and what it waits on: the gaps, the prerequisites and the verification proposed for each. Today each author writes it their own way. kaal-plans declares what planning content says. The Change container itself (its folder, structure and lifecycle across plan, do, check and act) belongs to kaal-changes, a separate capability with its own [PLAN](https://github.com/Kai-Hacks-AI/KAAL/pull/3815). kaal-plans contributes a PLAN within a Change and does not preempt it. It does not observe (TESTS) or import any other capability. It judges one thing, whether a plan is ready to go, from the results an Observer reports; enforcing that verdict is for CONTROLS and GUARDS. It supplies the standard, executable conformance Cases and the readiness script, and a consumer runs the Cases through its own Observer.

## What is learned, not built for its own sake

rc0 is the smallest content that can challenge whether kaal-tests (and the others) plan correctly. Every Case comes from a finding in the specimens [#3807](https://github.com/Kai-Hacks-AI/KAAL/pull/3807) and [#3808](https://github.com/Kai-Hacks-AI/KAAL/pull/3808):

| Case | Checks | Finding |
| --- | --- | --- |
| P1 | every gap declares `targets` that exist and has its own change Case | #3808: gaps point at prose, not at a Case |
| P2 | the change Case of every gap is RED on the current state (GREEN means the gap is stale) | #3808: a gap whose Case was already GREEN |
| P3 | every prerequisite declares a need and its role, no status, solution or owner, and a Case verifies it | #3807, #3808: blocks mixed need and solution |

Readiness contract (CPO review of the DO): the verdict says whether a DO may start, not whether it is done. A plan is not ready when its structure is not ok: a gap without a change Case that verifies it, or a gap target no Case verifies, counts as missing coverage. Only existence is judged: target and gap Cases are RED before the DO and their outcome is never consulted. Readiness also needs the Observer's execution and completeness facts (CPO review): a GREEN or RED counts only with execution `succeeded` and `complete: true`; a failed or missing fact is UNKNOWN, with no minimal-shape fallback. TC4 holds the negative Cases; the positive Case is P4 ready. TC5 covers RED needing the same facts and the three Case formats (`.test.ts`, `.test.mjs`, `.test.js`).

TC3 holds the negative Cases for missing coverage and the positive Case: a fully covered gap-only plan with no blocks is ready although its target and gap Cases are RED.

P4 (REQ4) is the Case of the readiness verdict: it runs the script on four fixture plans (ready, a RED block, an UNKNOWN block, a malformed plan) with fixture results and checks the verdict, the exit code and the reasons line by line. PLANS does planning work, and that includes judging whether a plan is ready to go; CONTROLS and GUARDS may later enforce the verdict, for example by refusing a DO in CI. PLANS owns its input (the Observer results shape in 12-architecture), so no new block is needed.

The Cases are RED at this PLAN: the standard they check does not exist (G1). They run against `KAAL_PLANS_TARGET`, a package directory, by default kaal-plans itself. Structural findings (placement of Change content, Case lifetime, element identity) are not checked here; they are stated as a need, B2.

## The move

Current truth: nothing (kaal-plans does not exist on main). Intended truth: the package folders [10-intent](../../10-intent/intent.md), [11-requirements](../../11-requirements/requirements.md) with its [test-cases](../../11-requirements/), [12-architecture](../../12-architecture/architecture.md), and in DO `13-source/skill` (SKILL.md and `references/plan.md`, no scripts). This folder holds only the delta:

- [gaps/](gaps/): G1 no planning standard, G2 not shippable, G3 Skill not deployed or evaluated, G7 nothing to check reads as GREEN (moved from C2: the empty-plan verdict needs the readiness script; REQ8 and P8 stay in the solution). Each only declares; it names its `targets` and has its own change Case beside it. Three kinds of testing stay apart: current (regression, Cases already on main), target (solution Cases, RED until delivered, then current) and change (this folder, the delta, dies with the Change).
- [blocks/](blocks/): B1 build to dist, B2 change container, B3 installer, B4 eval method, BLK5 Skill built into dist, BLK6 registry places the installed Skill, each a dumb declaration of a need and its role, with its change-only Case beside it. A block Case checks the need on the supplier's own fixture: it runs the supplier's own Case, found by its confirmed guid, and is GREEN only when that Case is present, GREEN and not skipped. A supplier that has not confirmed a Case guid leaves the need open (RED). B1 is checked against kaal-packages, B2 against kaal-changes (K4), B3 against kaal-boots, B4 against kaal-guides, BLK5 against kaal-packages (C7, its Case TC11 for REQ10, already on main) and BLK6 against kaal-boots (no supplier Case yet, so it stays open).

The Cases of BLK5 and BLK6 (TC6, TC7) follow the TESTS evidence contract instead of running the supplier's Case: they read an externally supplied Observer report (`KAAL_OBSERVER_REPORT`, schema `kaal-tests/observer@1`) and execute no Case. GREEN and RED count only from a whole report, execution `succeeded` and `complete: true`. A missing, malformed, invalid, incomplete or failed report, or a supplier Case guid not yet confirmed, is UNKNOWN: the Case is marked todo and never fails as an assertion. The helper executing supplier Cases stays for B1 to B4 as transitional evidence and is not extended. No block Case inspects kaal-plans' own build, deployment or rehearsal output, and none requires a change to a kaal-plans fixture. The Case provides the evidence; whether a block is open is derived from its outcome (same form as kaal-tests).

## Known coverage gap (tracked)

The targets of G2 and G3 are NFR1 and the intent. No Case verifies them, so under the readiness contract C1 itself would read not ready (missing target Case coverage). C1 is not claimed ready. G2 and G3 are acknowledged open work; closing them needs a Case for each target, added in a later PLAN amendment, before they are removed. There is no implicit review-only exception.

## Status: BLOCKED on BLK5 and BLK6

The DO delivered the readiness script, the Skill source in `13-source/skill` and the package entry with its declared build; G1 and G7 are closed and removed with their change Cases. The Skill and the data the Cases read are not TypeScript, so the declared build does not carry them into the shipped output (BLK5), and nothing yet places an installed Skill at the agent location through the registry (BLK6), so the Skill cannot be installed or evaluated. G2 and G3 stay open until BLK5 and BLK6 are met. B1 to B4 are GREEN on main.

## Rehearsal

[RH1](../../20-learnings/rehearsals/RH1/evals.json) (definition only): with and without the Skill, an agent writes the planning content for a given gap, checked against P1 to P5. The result is the observed difference, including no difference. The unguided agent is not required to fail. B4 must be met before it runs.

## How kaal-plans and the others meet

By data, never by import. TESTS runs P1 to P5 and reports what it saw (GREEN, RED or UNKNOWN per Case, with the trace of which Case verifies which element). The plans script reads the same results and judges whether the plan is ready; whether a Change is done or authorized is for others. kaal-changes declares the container that P1 to P5 read through. A consumer with only one of them still works.

## How P1 to P3 read against the specimens today

Run as a dry probe (the checks without the standard-exists step), against #3807 and #3808 and against kaal-plans itself:

| Package | P1 | P2 | P3 |
| --- | --- | --- | --- |
| kaal-plans (this PLAN) | 0 | 0 | 0 |
| kaal-tests (#3807) | 13 gaps declare no `targets` and have no change Case | 13 gaps have no change Case | 10: the 5 prerequisites lack a role and carry "met when" |
| kaal-packages (#3808) | 4 gaps declare no `targets` and have no change Case | 4 gaps have no change Case | 12: 4 prerequisites lack a role, carry "met when" and have no Case |

Read it as findings, not verdicts: both specimens predate the standard. P2 flags every specimen gap only because the gaps declare no targets, so it has not yet been seen to tell a stale gap from an open one; treat it as unproven (UNKNOWN is not GREEN).

## Out of scope

The Change container, its structure, lifecycle and identity (kaal-changes); publishing to npmjs; rulesets; the Skill and build themselves (DO); a verdict of any kind; migrating other capabilities' Changes.
