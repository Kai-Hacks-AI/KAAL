---
id: GAP2
guid: a8f1d437-6b76-4a1b-90e9-9f5dc7953e81
---

# GAP2 - a dependency install that fails is UNKNOWN, never a bin that cannot run

**Current (main):** nothing installs, so a missing dependency surfaces only when the bin runs, as exit 3.

**Target:** when the install of the declared dependencies fails, `tests-bin.sh` exits 2 with `UNKNOWN (the dependencies of the Pick could not be installed)` and prints no bin path. It never falls back to a source path.

A declaration only: no status and no Test Case pointer.
