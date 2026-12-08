---
id: GAP16
guid: 4769591b-0285-4bed-a538-7ddac5a8e489
targets: [9a1e2524-a649-496a-a751-2720f6926745]
---

# GAP16 - the external eval definition sits in `evals/`

**Targets:** REQ15

**Current (main):** the Skill ships `evals/external.json` next to `evals.json`. `kaal-guides verify skill` (GUIDES CHG4) rejects it: `evals/` may hold only `evals.json` and `files/` (EVALS_LAYOUT). The file is a definition, not a result, so it must ship, but not there.

**Target:** the definition ships as `references/external-eval.json`, `evals/` holds only `evals.json` and `files/`, and the run spec points at the new path, as REQ15 states.
