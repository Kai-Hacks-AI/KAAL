---
id: C3
guid: e50e76da-fa99-47ef-99ea-2485a6f1ff26
---

# PLAN - kaal-plans C3: a Case stays in one context and one package

## Why

Kai ruled (4 Dec): one Case can point at several targets, but it stays in one context. Why (intent), What (requirements) and Where (architecture) are different kinds of testing, and a gap or block (change) is a different context again. C2 allowed a shared Case to verify a requirement and a block together; that is narrowed here. A Case also verifies only targets in its own package.

- **G8:** nothing checks the rule, and the planning reference and REQ3, REQ6 still allowed mixed targets. New REQ9 and target Case P9; REQ3 and REQ6 are amended in this PLAN. The reference text in `13-source/skill/references/plan.md` is corrected in the DO.

- **G9** (Kai: Cases sit beside their targets): the requirement Cases move out of `11-requirements/test-cases/` to sit beside the requirement they verify, with their fixtures. Ids and guids are unchanged. New REQ10 and P10.
- **G10** (Kai: requirement Cases test the What through the public interface only): so they stay stable when the architecture changes. For kaal-plans the public interface is the shipped reference and the `kaal-plans` command. New REQ11, verified by review and Skill guidance in the planning reference, not by a source-path scan (no P11). G10 depends on the package having such an entry; if the DO cannot close it before the package entry exists (C1), it moves to C1 like G7 did.

## The move

Target Cases in the solution: REQ9 with P9, REQ10 with P10 (every verified target in the same folder); REQ9's P9 which feeds fixtures (a requirement with a gap, a requirement with an architecture element, a foreign guid, and a conforming package) to a check `p9` that the DO adds to the conformance fixture. Each gap in [gaps/](gaps/) declares its targets and has its own change Case. A change Case tests the delta itself and does not execute any target Case (the Observer evidence model of TESTS C4); the helper `gapOpen` stays transitional for older Changes.

## Status

DO done: G8 to G10 are closed. `p9` is in the conformance fixture and P9 is GREEN; the requirement Cases and their fixtures moved from `11-requirements/test-cases/` to sit beside the requirements, ids and guids unchanged, and P10 is GREEN; the planning reference states the context, placement and public-interface rules (REQ11, checked in review). The G8 to G10 gaps and their change Cases were removed once GREEN, as P2 requires. G10 did not need to move to C1. P4 and P8 stay RED until the readiness script (C1). The helpers `gapOpen` and `assertSupplierCaseGreen` stay as transitional evidence.

## Out of scope

The readiness script and the C1 blocks, any change to kaal-tests or kaal-changes (the TESTS C4 correction is TESTS' own), and the transitional helpers `gapOpen` and `assertSupplierCaseGreen`.
