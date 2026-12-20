---
type: Guard/Check
command: bash legacy/engineering-github/branching-audit.sh legacy/engineering-github/lineage.ts
runs: [ci]
facts: [base]
trusted: legacy/engineering-github/lineage.ts
outcomes: {"4": held}
---

The audit of every open lineage against the branching policy, judged by the base revision's legacy/engineering-github/lineage.ts. Held (4) means the Owner holds a finding (legacy/engineering-github/holds.json); the check's own output names it.
