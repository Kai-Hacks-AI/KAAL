---
id: C3
guid: e50e76da-fa99-47ef-99ea-2485a6f1ff26
---

# PLAN - kaal-plans C3: a Case stays in one context and one package

## Why

Kai ruled (4 Dec): one Case can point at several targets, but it stays in one context. Why (intent), What (requirements) and Where (architecture) are different kinds of testing, and a gap or block (change) is a different context again. C2 allowed a shared Case to verify a requirement and a block together; that is narrowed here. A Case also verifies only targets in its own package.

- **G8:** nothing checks the rule, and the planning reference and REQ3, REQ6 still allowed mixed targets. New REQ9 and target Case P9; REQ3 and REQ6 are amended in this PLAN. The reference text in `13-source/skill/references/plan.md` is corrected in the DO.

## The move

Target Case in the solution: REQ9 with P9, which feeds fixtures (a requirement with a gap, a requirement with an architecture element, a foreign guid, and a conforming package) to a check `p9` that the DO adds to the conformance fixture. The gap in [gaps/](gaps/) declares its target and has its own change Case, the uniform form.

## Status

Open. No DO is authorized by this PLAN. All Cases are RED today: `p9` does not exist. C1 and the existing helpers are untouched.

## Out of scope

The readiness script and the C1 blocks, any change to kaal-tests or kaal-changes (the TESTS C4 correction is TESTS' own), and the transitional helpers `gapOpen` and `assertSupplierCaseGreen`.
