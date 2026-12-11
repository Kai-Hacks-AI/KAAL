---
id: BLK3
guid: fcc1252d-a9cc-4346-8ff1-b8da886534c7
need: Engineering's `packages-tool.sh` prints one shape for the Pick and Pack report, whether PACKAGES prints its report bare (before this Change) or inside the common result (after it), so Engineering's workflows keep working when this Change reaches main.
role: Engineering
---

# BLK3 - Engineering CHG48 is delivered

Need only: no solution and no status. The Change may be built and merged on its collector. It must not be promoted to main until the supplier's Case (Engineering TC637, `cf7ce190-70e2-4999-b627-a6cdb20cd92c`, verifying its GAP1) is GREEN in a complete Observer report bound to a commit on main that holds it. PACKAGES neither writes nor launches that Case: the block Case reads a supplied report (`KAAL_OBSERVER_REPORT`, `KAAL_OBSERVED_COMMIT`), and missing, incomplete or unbound evidence is UNKNOWN.
