---
id: C2-G1
guid: 04969b16-f5ba-4edc-ab4b-278ea6425d1e
targets: [c91bdff3-ce1b-4f52-8f6e-0f1cd4f23776]
---

# G1 - The GUIDES Skill does not ship its evaluation definition

**Current:** The package ships `SKILL.md`, `references/` and `scripts/` only. `evals/evals.json` and `evals/files/` stay in source, and the evaluation guide says eval cases and fixtures stay in the source repository. A consumer who installs the Skill cannot see or rerun its evaluation.

**Target:** The shipped Skill carries `evals/evals.json` and the files it names. Run evidence stays outside the Skill, in the consumer's rehearsal folder.

A declaration only: no status and no Case pointer.
