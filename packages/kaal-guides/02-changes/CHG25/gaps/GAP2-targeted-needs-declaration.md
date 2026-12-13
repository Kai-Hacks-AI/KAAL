---
id: GAP2
guid: cbbede42-58a8-41b2-96af-a95e38d999bb
targets: [3d4bd823-7cfc-4c11-8978-37edcd6afd68]
---

# GAP2 - The eval standard cannot say that a rehearsal is deliberately narrower

[REQ10](../../../11-requirements/req10.md) fails an authoring eval with fewer than three repeats (`REPEATS_TOO_FEW`). A targeted re-evaluation runs each cell once on purpose, and there is no way to say so: it would either be rejected or have to hide the narrowing. The standard gains a declaration, `kaal.targeted`, that names what is narrowed and why.

The CPO's HOLD on the first draft: the declaration must not be a bypass of the three-repeat minimum by two non-empty strings. It must identify the earlier evaluation, justify the scope with evidence, carry an approval before execution, and never be reported as equivalent to a full evaluation. Which of these the gate can check and which stay a review and approval control is for the CTO to confirm; this PLAN proposes the split below.
