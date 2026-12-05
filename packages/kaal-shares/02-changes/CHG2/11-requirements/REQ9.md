---
id: REQ9
guid: a9f42b7b-52f1-4647-82a8-a3737c38eebb
---

The Skill is shown to work for an agent, not only to be well formed. The Skill ships an evaluation definition (`evals/evals.json`, agentskills.io form) with a minimal task: an agent, given only the shipped Skill, makes a small sample command conform to the SHARES contract. The definition covers the positive outcome and the negative ones: the sample command reports FAIL, UNKNOWN (inconclusive evidence, never coerced to PASS or FAIL) and ERROR, each with its expected exit code and a checkable assertion (for example `kaal-shares check` on the produced result), not wording. The definition needs no new runtime capability or dependency.

A rehearsal of that definition is run with an agent and its observed evidence is kept in the repository at `20-learnings/rehearsals/RH<n>/runs/<YYMMDD-NN>/run.json`: it names the definition and the exact Skill evaluated (SemVer and content digest), and records per eval and per assertion what was observed, and what was not observed as UNKNOWN. Effectiveness is established only when, for each of PASS, FAIL, UNKNOWN and ERROR, at least one eval has all its assertions observed PASS; a failed, UNKNOWN or missing assertion never satisfies readiness. The evidence is bound to what was evaluated: the run's Skill digest equals the digest of the actual shipped Skill folder (SHA-256 over its sorted relative paths and contents, until a PACKAGES digest contract supersedes it) and its definition digest equals the SHA-256 of the shipped `evals/evals.json`, so evidence for another Skill or definition does not count. Run results are never shipped.

**Verified by:** the built Skill's definition and the recorded run (`test-cases/REQ9-rehearsal.test.ts`). Which agent runs the rehearsal is not fixed by this requirement.
