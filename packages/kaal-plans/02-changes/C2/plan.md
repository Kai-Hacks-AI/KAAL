---
id: C2
guid: 8aa17372-a8f0-4c2c-bf48-a7bd7dba1896
---

# PLAN - kaal-plans C2: findings of the eval baseline

## Why

The pre-DO eval baseline (4 Dec, Sonnet 5.5, frozen revisions) ran P1 to P5 against what a bare agent writes and against the packages as they stand. It found three things in kaal-plans, which this small Change takes as gaps. Nothing in C1 changes and C1 stays BLOCKED.

- **G4** (finding F2, one relationship only, a Case verifies a target guid, Block included; a block knows nothing about Cases; mixed targets permitted; TESTS resolves the reverse lookup, the Runner executes and the Observer reports; RED, UNKNOWN or absent evidence leaves the block unresolved): the container reference measurably changed where agents put a Change, but nothing tells them what a gap or a block states. The bare agent failed P1 (a gap with no `targets`) and P3 (a block with no Need or From). Fix: a short planning reference in the same form, whose frontmatter lists `gap: [targets]` and `block: [Need, From]` (REQ6, P6).
- **G5** (finding F3): P3 reads only the bold body labels, so `status: not-started` in a block's frontmatter passes. REQ3 forbids it. Fix: P3 also rejects it. The sub-test and a `status` fixture are in P3.
- **G6** (F4): P1 to P3 score the package they are pointed at and no longer assert the own reference (REQ7, P7). The Case text of P1 to P3 is amended in this PLAN, not in the DO. The gap closes when the DO makes the checks accept the conforming package (P7).

- **G7** (cross-package eval, X1): the readiness verdict of a plan with no gaps and no blocks is UNKNOWN, never ready or GREEN. BOOTS, GUIDES and HOSTS passed P1 to P3 only because they have none. New REQ8 and Case P8, which asks PLANS' own readiness script for the verdict on an empty fixture and expects UNKNOWN. P8 neither runs nor reads another Case: observing results is TESTS' job.
- **Prerequisite shape** (cross-package eval, X3): the agreed shape of a prerequisite is planning content and PLANS owns it. P3 and G4 already state it (Need and From, no status, owner or solution). A supplier's existing `Met when` format is a specimen to consider, not a dependency; the supplier aligns as a consumer afterwards.

## The move

Target Cases in the solution: REQ6 with P6, REQ7 with P7, P3 rejecting a block that lists Cases (`verifiedBy`), REQ8 with P8, and the added P3 sub-test. Each gap in [gaps/](gaps/) declares its targets and has its own change Case, the uniform form: RED while a target has no Case or a target Case is RED. No block is added: nothing is needed from another capability.

## Status

DO done for G4 to G6: the planning reference exists (13-source/skill/references/plan.md), P3 flags `status` and `verifiedBy` in a block's frontmatter, and P1 to P3 score the package they are pointed at (their Case text was amended in the PLAN). Their change Cases were removed with the gaps once GREEN, as P2 requires. P5 to P7 are GREEN. G7 stays open: P8 is RED until the readiness script exists, so the Change has no ACT until G7 is closed or formally transferred to C1. The helpers `gapOpen` and `assertSupplierCaseGreen` stay as transitional evidence.

## Out of scope

The package.json and the Skill (a separate later Change), the readiness script, the C1 blocks, any change to kaal-changes or kaal-tests, and re-running the eval (done after the DO, with the same tasks and keys).
