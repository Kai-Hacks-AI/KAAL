---
id: GAP2
guid: e9ce82b3-a826-4457-8ed5-de458f1638dc
targets: [0583d686-2779-4b55-a15e-59aaf907d071]
---

# GAP2 - verify workflow

**Targets:** REQ2

**Current (main):** The package does not exist. Engineering holds the workflow standard only as its own CHG26 text and two Cases (TC46, TC47) inside `engineering/.kaal`; no shipped command or Skill carries it.

**Target:** `kaal-engineers verify workflow FILE` judges a workflow file against the standard and returns a SHARES result: `PASS` when every rule holds, `FAIL` when a rule is broken (a required-capable row named from a matrix without a fixed-name aggregate row, no `identify` row stating a `decision` output, a verify row not waiting for `prepare`, a verify row without a `result` output), `UNKNOWN` when the file is missing, unreadable or not a workflow, `ERROR` (3) on wrong usage. Every FAIL names the row and the rule.
