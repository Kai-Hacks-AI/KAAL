---
id: C2-G2
guid: d7bb007c-4b15-4abd-9e30-ec9f837702a1
targets: [c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776]
---

# G2 - A run holds its own copy of the definition

**Current:** The rehearsals sit in the legacy `20-learning/rehearsal`. A rehearsal keeps its own `definition.json`, a copy of an eval from `evals/evals.json`, and its runs point to that copy. A run records only the digest of the Skill it evaluated.

**Target:** The rehearsals sit in `20-learnings/rehearsals/RH<n>/runs/<run>/run.json`, the LEARNS place. Each run records the package identity it inherited from PACKAGES (version and digest), the separate digest of the exact evaluated Skill, the eval id and its definition. The definition resolves against the exact evaluated Skill, which is retained or retrievable, even when two builds share a SemVer. The rehearsal holds no independent copy of the definition.

A declaration only: no status and no Case pointer.
