---
id: BLK2
guid: 3a9a16e0-d37c-4c94-ac69-391fadd5662d
from: Engineering
---

# BLK2 - Engineering runs the packaged TESTS

**Need:** Engineering's workflows and gate that verify packages (`kaal-tests.yml`, `kaal-guides.yml`, `tests-gate.mjs` and their Cases) run TESTS through the built script its `bin` declares, and no longer through the repository source path `packages/kaal-tests/skills/kaal-tests/scripts/kaal-tests.mjs`, so that moving the sources under `13-source/` does not turn those rows red on main.

A block only declares the need. It carries no status and no evidence: a Case that `verifies` this guid provides the evidence, and whether the need is open is derived from that Case's outcome. kaal-tests names no solution, no owner and no temporary forwarder at the old path.
