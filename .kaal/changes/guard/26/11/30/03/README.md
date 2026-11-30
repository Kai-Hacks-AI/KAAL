# Guard: STRATEGY.md (PLAN)

Capability: Guard. `guard/C230`, Cases `guard/T1921` and `guard/T1922` (ids from Core).
Collector: kaal/guard/strategy. Destination: main through a separate promotion, queued behind the 2 Dec delivery.

## Request

The masterplan (D6) asks each package for a STRATEGY.md: proposed and open. This PLAN asks it for Guard, so the CPO can decide the shape on one package before the other five follow.

## Change

PLAN of the boundary, travelling alone: guard/T1921 and guard/T1922 in engineering/guard/testing.md, the Change row in engineering/guard/change.md and the RED file engineering/guard/acceptance/strategy.red.mjs. The DO writes `packages/kaal-guard/STRATEGY.md`, ships it with the package (`files`) and writes nothing else.

The strategy has these parts, in this order, each a heading: **Promise** (Guard runs the checks a repository declares, where it declares them, and answers the same everywhere: pre-push hook, CI, agent), **Who it serves** (a repository with declared checks, and the agents and people working in it), **What it does not do** (judge a check, hold an allowance, act, or name a consumer; Controls judges, Testing proves, Core is optional), **How it grows** (one declared form, nested declarations stack, a missing piece is cannot judge), and **Alignment** (the declared interfaces with Controls and Testing, by id).

## Verification

- guard/T1921: the package carries STRATEGY.md at its root, it is in `files`, and it has the five headings in order.
- guard/T1922: STRATEGY.md names no particular consumer and says Guard does not judge, does not hold an allowance and does not act.

## Scope

Narrow, documentation only. No code, no declaration, no WIRE, ruleset or retirement.

## Boundary

No WIRE, no ruleset edit, no retirement.
