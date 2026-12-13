---
name: eval-standard
description: rc.1 backlog: abstract the RH2 lessons into a GUIDES eval standard for all Skills
---
# Backlog: evaluation standard for all Skills (rc.1)

Kai (12-13): rc.0 learns and corrects (RH2 point fixes; the evidence gates rc.0). rc.1 abstracts it so it works as a guide for future evals on all Skills. Backlog item only: no PLAN, no Change yet.

## Lessons to abstract (from RH2 run 261212-01)

1. **Scorers are deterministic and pinned to a reporter format**, and checked across Node versions (defect 1: Node 24 prints the spec reporter, the TAP-only count read 0).
2. **Semantic validity, not keyword matching.** A check must tell compliant from noncompliant behavior across reasonable variations of expression, and each criterion has positive and negative controls aligned to it, including variations that a naive text match gets wrong (defect 2: "by eye" failed Skills that rule it out). Negation handling is one case of this, not the standard; the RH2 specifics are examples.
3. **Every check is proven against its criterion text**, root and nested alike (defect 3: only the root manifest was checked).
4. **A pilot with a reference solution and negatives runs before the PLAN merges**, with a control for each criterion.
5. **Original runs are immutable.** Rescoring rounds and their provenance sit beside them, outside `runs/`. Validator PASS shows only that the layout fits; validating rescoring contents is its own need.
6. **Tasks derive from the capability's intent.** BASS (Bare, Agents, Skill, Script) is the expected escalation for KAAL capability evaluations, and the standard preserves that expectation. General evaluation of GUIDES Skills is a wider scope: there the design follows the Skill's intent and BASS need not be the shape. The evaluator builds the artifact at the pin and verifies both digests.
7. **Roles:** the worker implements, the Owner commissions the independent evaluator, the evaluator validates and rescores without changing evidence, the CPO recommends, the Owner decides.

Source: `20-learnings/rehearsals/RH2/prepared/261212-01/scorer-correction*.md`.

## Carried limitations (Owner acceptance of RH2, 12-13)

The Owner accepted RH2 as bounded experiment evidence with CPO qualifications (functional 39/39/41/42 of 42, correctness 15/15/17/18, blind fitness trade-off retained). Acceptance is not publication authorization. Carried into this item:

8. **The automated quality proxy has limits.** It disagreed with the blind grading in 17 cases. The standard must say how a proxy is validated against blind grading, and what is reported when they differ. No r4 was commissioned.
9. **Rescoring evidence needs its own validation.** The validator checks storage layout only; the contents of rescoring rounds (outside `runs/`) are not validated.
