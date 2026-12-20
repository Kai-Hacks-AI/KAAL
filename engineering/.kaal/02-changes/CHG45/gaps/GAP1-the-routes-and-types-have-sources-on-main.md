---
id: GAP1
guid: 10a3b099-0707-41a6-9edc-e99ec087469f
---

# GAP1 - the routes and the types have no source on main

**Current (main):** the release conf in `.github/` has no source; no changes conf exists; a SYNC is neither typed nor routed.

**Target:** `release.github.conf` and `changes.github.conf` exist under `engineering/.kaal/wiring/config/`, holding the wire and sync routes and the three change types, so a WIRE can copy them byte for byte.

A declaration only: no status and no Test Case pointer.
