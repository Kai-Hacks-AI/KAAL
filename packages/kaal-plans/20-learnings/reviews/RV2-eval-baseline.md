---
id: RV2
guid: cce901a3-a9ed-439e-8d57-d5f7c569d9bb
status: observed
---

# RV2 - what the eval baseline showed about PLANS

**What happened:** Before any DO, a bare agent wrote a Change for a sort task and P1 to P5 were run on it, and on the packages as they stand. P1 failed (a gap with no `targets`), P3 failed (a block with no Need or From), and a `status` in the block frontmatter slipped through P3. P1 to P5 were RED on any package because they check the own reference.

**Learning:** A reference for the container is not enough for gap and block content, and a check that reads only body labels misses what the requirement forbids in the frontmatter. A conformance Case should score what it is pointed at. This is a single run per cell, exploratory, not evidence that a Skill works.

**Cross-package addition:** Run against the other packages, P1 to P3 passed BOOTS, GUIDES and HOSTS only because they have no gaps or blocks, and a supplier's blocks use `Met when` with no From, a specimen for the prerequisite standard that PLANS resolves (findings X1, X3).

**Evidence:** the eval matrix report in the project evals folder (`eval-matrix-report.md`, findings F2, F3, F4; `cross-matrix-report.md`, X1 and X3) and the PLANS run record `plans/RH1/runs/261204-01`.

An observed learning, not a standard. The findings are taken by C2.
