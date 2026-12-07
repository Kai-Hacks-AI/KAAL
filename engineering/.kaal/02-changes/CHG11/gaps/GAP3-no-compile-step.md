---
id: GAP3
guid: a129ae0b-5a6c-4baa-a4df-6cfa5c6345e2
---

# GAP3 - no compile step; a missing dist reads as UNKNOWN without cause

**Current (main):** the job observes a package without compiling it; Cases that need dist are UNKNOWN.

**Target:** each package is compiled with its own locked compiler before observing; a failed compile is UNKNOWN, CI never packs.

A declaration only: no status and no Case pointer.
