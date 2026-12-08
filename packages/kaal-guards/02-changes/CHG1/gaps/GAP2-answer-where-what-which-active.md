---
id: GAP2
guid: 2f37c0a6-9c03-4c66-8cca-be3d2ec54d56
targets: [08dc6eee-32f5-4c47-aa7d-1dae65c43cbc]
---

# GAP2 - answer where what which active

**Targets:** REQ2

**Current (main):** No `kaal-guards` package exists. The legacy `kaal-guard` enforces through its own configuration and cannot answer these questions from files.

**Target:** `kaal-guards register [--subject <s>] [--at <where>]` answers, for each protection point, where it applies, what it protects, which checks it uses and whether it is declared active, as facts in the SHARES result's `detail`, in a stable order. It never judges and carries no classification of controls.
