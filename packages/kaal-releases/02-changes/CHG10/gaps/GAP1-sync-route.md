---
id: GAP1
guid: d07367a5-43dc-4e73-bac3-53e7ac3fc58a
targets: [34c6fd5a-e37b-44d4-92f7-67210b03aec3]
---

# GAP1 - a SYNC route cannot be declared

**Current:** a `release.conf` holds one line and every route ends at `main`; `main -> kaal/**` is a config problem (UNKNOWN).

**Target:** REQ3 amended: a config may hold several routes, shipping routes (ending at `main`) and SYNC routes (starting at `main`); a hop fits when any route of the nearest config has it.

A declaration only: no status and no Case pointer.
