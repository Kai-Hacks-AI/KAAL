---
id: C2-G2
guid: d7bb007c-4b15-4abd-9e30-ec9f837702a1
targets: [c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776]
---

# G2 - A run holds its own copy of the definition

**Current:** A rehearsal keeps its own `definition.json`, a copy of an eval from `evals/evals.json`, and its runs point to that copy. The copy can drift from the definition that ships with the Skill.

**Target:** Each run record points back at its eval in the Skill's `evals/evals.json` by file and id, and the rehearsal holds no copy of the definition. Results do not ship. They stay in the repository under `20-learning`.

A declaration only: no status and no Case pointer.
