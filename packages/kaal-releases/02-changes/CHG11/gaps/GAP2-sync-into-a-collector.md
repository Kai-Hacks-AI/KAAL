---
id: GAP2
guid: 34560e1d-07ce-4d2d-a042-f208fb5c93b3
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP2 - a SYNC into a collector is refused by the collector's reserved step

**Current:** with `--sync`, the target collector still matches the reserved shipping step of a package route, so the paths of another capability that main brings are refused as foreign.

**Target:** REQ3 amended: an explicit SYNC is judged against the SYNC routes only and the reservation of shipping steps does not apply to its target; every other delivery keeps every reservation.

A declaration only: no status and no Case pointer.
