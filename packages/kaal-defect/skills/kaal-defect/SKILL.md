---
name: kaal-defect
description: Derive each Defect's state from the Test Cases that point at it and list the unresolved Defect inventory. Use to read what a context's Defect records and their Test Cases show at a revision.
license: MIT
---

# KAAL Defect

A Defect is a passive description of an undesirable condition. It has no known, fixed or open state of its own: its state is derived from the Test Cases that point at it. Use this Skill to read what Defect records and their Test Cases show at a revision, list unresolved Defects, and check an accept list of known reds.

Always true:

- A Test Case points at a Defect with its first line, `// Case <id> tests: <defect id>`.
- The state (`confirmed`, `answered`, `unknown`) is derived from the run records of the revision, never written on the Defect.
- The Defect record is authoritative. Keep no second list of Defect ids.
- A location that cannot be discovered is incomplete discovery, never an empty inventory.
- A pointer is not acceptance: a red is tolerated on main only if the adopter deliberately lists it.

Read what the task needs:

- `references/edge-and-scope.md`: the pointer, and a Defect's scope.
- `references/state.md`: how the state is derived and what it does not decide.
- `references/inventory.md`: where Defects are recorded.
- `references/accepted.md`: the accept list of known reds.
- `references/use.md`: the script, its inputs, output and exit status.
