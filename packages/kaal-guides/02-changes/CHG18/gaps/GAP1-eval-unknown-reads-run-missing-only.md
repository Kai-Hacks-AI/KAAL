---
id: GAP1
guid: 92f48a05-e43f-4e59-9c16-4d48f94a70f8
targets: [fff9eb17-727a-45d6-bf94-4ed2ba48e8fd]
---

# GAP1 - RH1's UNKNOWN is specified as "only the run is missing"

[REQ15](../../../11-requirements/req15.md) and its Test Cases say that a definition without a run reads UNKNOWN with only `RUN_MISSING`. Main now holds run 261210-01 under RH1, made before the standard (no snapshot, no digest). Under the amended [REQ10](../../../11-requirements/req10.md) the same definition reads UNKNOWN `RUN_DEFINITION_CHANGED`: the current definition has not been run. TC63 (CHG16 GAP1) and TC64 (REQ15) accept only `RUN_MISSING`, so both are RED on the collector and on every PR that carries main. The expectation is obsolete, not the product.
