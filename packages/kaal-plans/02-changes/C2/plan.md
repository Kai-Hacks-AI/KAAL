---
id: C2
guid: 8aa17372-a8f0-4c2c-bf48-a7bd7dba1896
---

# PLAN - kaal-plans C2: findings of the eval baseline

## Why

The pre-DO eval baseline (4 Dec, Sonnet 5.5, frozen revisions) ran P1 to P5 against what a bare agent writes and against the packages as they stand. It found three things in kaal-plans, which this small Change takes as gaps. Nothing in C1 changes and C1 stays BLOCKED.

- **G4** (finding F2): the container reference measurably changed where agents put a Change, but nothing tells them what a gap or a block states. The bare agent failed P1 (a gap with no `targets`) and P3 (a block with no Need or From). Fix: a short planning reference in the same form, whose frontmatter lists `gap: [targets]` and `block: [Need, From]` (REQ6, P6).
- **G5** (finding F3): P3 reads only the bold body labels, so `status: not-started` in a block's frontmatter passes. REQ3 forbids it. Fix: P3 also rejects it. The sub-test and a `status` fixture are in P3.
- **G6** (finding F4): P1 to P3 assert that kaal-plans' own reference exists, so they cannot score a consumer's package or an agent-written one. Fix: they score the target; only P5 and P6 check the own reference (REQ7, P7).

- **G7** (cross-package eval, X1): a package with no gaps and no blocks is UNKNOWN, never GREEN. BOOTS, GUIDES and HOSTS passed P1 to P3 only because they have none. New REQ8 and Case P8.
- **B1** (cross-package eval, X3): a supplier's blocks use `Met when` and no From, which P3 forbids and requires. One shape must be agreed with that supplier. This is stated as a need, not a solution; kaal-plans does not pick it.

## The move

Target Cases in the solution: REQ6 with P6, REQ7 with P7, REQ8 with P8, and the added P3 sub-test. Each gap in [gaps/](gaps/) declares its targets and has its own change Case, the uniform form: RED while a target has no Case or a target Case is RED. One block, B1, states the shape need on the supplier; its Case checks the supplier's own Case and stays open until that guid is confirmed.

## Status

BLOCKED on B1 for the block shape; G4 to G7 are kaal-plans' own. No DO is authorized by this PLAN. All Cases are RED today: the reference does not exist (P5, P6), P3 does not flag `status`, and P1 to P3 assert the own reference (P7). Findings for other capabilities (CHANGES, TESTS, PACKAGES, BOOTS, GUIDES, HOSTS) are theirs; the reports are in the project evals folder.

## Out of scope

The package.json and the Skill (a separate later Change), the readiness script, the C1 blocks, any change to kaal-changes or kaal-tests, and re-running the eval (done after the DO, with the same tasks and keys).
