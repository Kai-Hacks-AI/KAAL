---
id: INT1
guid: 1e355428-49da-462f-9697-00c6347c02f6
---

# REVIEWS = Running Enhanced Validations Implements Evaluated Work System

- **Running**: the package runs an eval setup; it does not create one.
- **Enhanced Validations**: a review compares a scope with a reference by criteria, the three distinct and never overlapping. An evaluation is a special case of a review, and every target row is observed against the baseline.
- **Implements**: the same frozen tasks are run in arms. P is the package's own Cases (no agent), A is a fresh agent with AGENTS.md only, B is a fresh agent with AGENTS.md and the Skill, each in a scrubbed environment with no credential.
- **Evaluated Work**: the result is a report on the PR, review evidence, with no verdict.
- **System**: selectable arms and one configuration contract. The consumer decides which arms run where (for example all on a PR, arm P only in a merge queue); REVIEWS defines no policy.

An agent can run an eval setup that GUIDES defined, on a PR, and a reviewer sees what the arms did on each of the package's own targets compared with the baseline. The consumer's own selection decides what runs in each place, for example only the deterministic arm P in a merge queue. REVIEWS validates by judgement, an agent's or a human's, and reports reasoned conclusions and recommendations; it assumes no decision authority, which stays with the commissioning party, and it needs no agent orchestration. It does not create eval definitions (GUIDES), observe Case outcomes (TESTS), decide or approve, or wire a PR check or the queue (the consumer composes and wires). Those are stated as needs.

**Verified by:** an agent guided by the Skill runs a review of a fixture package; the run record shows arms A and B with their agent, model, runtime and Skill digest. RH1 records the observed difference, including no difference.
