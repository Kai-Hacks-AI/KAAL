---
id: INT1
guid: 37a33d65-4377-4f97-bf27-494fc48b4683
---

# LEARNS: Learnings Every Agent Retrieves Next Session

What we learned stays where we learn it, in one place, with one standard.

LEARNS owns the learnings concept of a capability: its four kinds and their ids. It sits inside the package layout and does not own it: PACKAGES owns the layout including `20-learnings`. It is the kinds and their identity, not the producer.

- **Retros** (`retros/`): the retrospective of a collector. Produced by the ACT of a Change (CHANGES).
- **Research** (`research/`): what is out there. No producer yet; kept for now as a bare agent, in case something should be persisted.
- **Rehearsals** (`rehearsals/`): our own ideas, run and observed. `RH<n>/` holds runs only; each run points back at the eval definition in the Skill's `evals/` (GUIDES), and at another definition if a later reason to rehearse comes.
- **Reviews** (`reviews/`): targeted reviews worth keeping, review to finding. Produced by REVIEWS.

Learnings are content in context: repo only, never shipped and never deployed. A learning is an observation, not a standard: whether it becomes a requirement, a control or a Change is a separate decision.

LEARNS declares where a learning lives and what identifies it. It does not run a rehearsal (REVIEWS), define an eval (GUIDES), write a retro (CHANGES), judge or enforce, or import another capability.

**Mnemonic (Kai, decided):** Learnings Every Agent Retrieves Next Session.

**Met when:** on fixture packages the check reports no fact for a conforming `20-learnings`, a fact with its file for each kind of drift, and the fact `no-learnings` where there are none. It never reports a verdict.
