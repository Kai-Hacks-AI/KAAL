---
id: GAP6
guid: aa832bb7-6b63-4ae2-93ba-6a8121ece2f5
targets: [0b37b317-992e-4d67-830a-408059dfaa31]
---

# GAP6 - dependent

**Targets:** REQ6

**Current (main):** The register exists but the Cases it names are still in the tree; there is no snapshot.json yet on the PLAN branch.

**Target:** The Cases that fail only because the machinery is retired are retired with it: every Case named in `dependent-cases.json` (a PLAN-named register, each a Case that passes on the original tree and fails once the legacy scripts, checker, red-list and gate judges are gone) is deleted, listed in the snapshot inventory, and so recoverable. Nothing is migrated or kept GREEN.
